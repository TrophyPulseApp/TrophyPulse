import chokidar, { type FSWatcher } from 'chokidar'
import { join } from 'path'
import { scanSteam } from '../steam/steamFinder'
import {
  readGameSchema,
  readUnlockedAchievements,
  steamId64ToSteamId3,
  type AchievementSchemaItem
} from '../steam/statsReader'
import { classifyTierByRarity, fetchGlobalRarities } from '../steam/rarityClient'
import {
  ensureGameExists,
  getKnownUnlockedIds,
  markAchievementUnlocked,
  syncAchievementsInitialState
} from '../database/achievementsRepo'
import { detectRunningSteamAppId } from './activeGame'
import { notificationQueue } from './notificationQueue'
import { sendUnlockedAchievementToBot } from '../discord/botClient'
import type { TrophyNotificationPayload } from '../../shared/ipc'

interface TrackedGameContext {
  appId: number
  gameName: string
  schema: Map<string, AchievementSchemaItem>
  rarities: Map<string, number>
  knownUnlocked: Set<string>
  platinumNotified: boolean
}

function countUnlockedInSchema(
  schema: Map<string, AchievementSchemaItem>,
  unlocked: Set<string>
): number {
  let count = 0
  for (const key of schema.keys()) {
    if (unlocked.has(key)) count++
  }
  return count
}

export class AchievementWatcher {
  private watcher: FSWatcher | null = null
  private pollTimer: NodeJS.Timeout | null = null
  private steamPath: string | null = null
  private steamId3: string | null = null
  private gamesById = new Map<number, string>()
  private activeContext: TrackedGameContext | null = null

  start(): void {
    const info = scanSteam()
    if (!info.found || !info.steamPath || !info.user) {
      console.warn('[AchievementWatcher] Steam ou usuário não encontrado.')
      return
    }

    this.steamPath = info.steamPath
    this.steamId3 = steamId64ToSteamId3(info.user.steamId64)
    this.gamesById = new Map(info.games.map((g) => [g.appId, g.name]))

    const statsDir = join(this.steamPath, 'appcache', 'stats')
    this.watcher = chokidar.watch(statsDir, {
      ignoreInitial: true,
      awaitWriteFinish: {
        stabilityThreshold: 250,
        pollInterval: 100
      }
    })

    this.watcher.on('change', (filePath) => {
      this.handleFileEvent(filePath)
    })

    this.watcher.on('add', (filePath) => {
      this.handleFileEvent(filePath)
    })

    // Verifica qual jogo está ativo a cada 5 segundos
    this.syncActiveGame()
    this.pollTimer = setInterval(() => {
      this.syncActiveGame()
    }, 5000)
  }

  stop(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer)
      this.pollTimer = null
    }
    if (this.watcher) {
      this.watcher.close()
      this.watcher = null
    }
    this.activeContext = null
  }

  private async syncActiveGame(): Promise<void> {
    if (!this.steamPath || !this.steamId3) return

    const runningAppId = detectRunningSteamAppId()
    if (!runningAppId) {
      this.activeContext = null
      return
    }

    if (this.activeContext?.appId === runningAppId) {
      return
    }

    const schemaItems = readGameSchema(this.steamPath, runningAppId)
    const schemaMap = new Map<string, AchievementSchemaItem>()
    for (const item of schemaItems) {
      schemaMap.set(`${item.statId}:${item.bit}`, item)
    }

    const rarities = await fetchGlobalRarities(runningAppId)
    const initialUnlocked = readUnlockedAchievements(this.steamPath, this.steamId3, runningAppId)
    const gameName = this.gamesById.get(runningAppId) ?? `App ${runningAppId}`

    // Garante que o jogo exista na tabela games e persiste o estado inicial no SQLite
    ensureGameExists(runningAppId, gameName)
    syncAchievementsInitialState(
      runningAppId,
      schemaItems.map((item) => {
        const key = `${item.statId}:${item.bit}`
        const unlockedState = initialUnlocked.get(key)
        const rarity = rarities.get(item.apiName)
        return {
          id: `${runningAppId}:${key}`,
          apiName: item.apiName,
          displayName: item.displayName,
          description: item.description,
          iconUrl: item.iconUrl,
          rarity,
          tier: classifyTierByRarity(rarity),
          unlocked: Boolean(unlockedState),
          unlockedAt: unlockedState?.unlockedAt ?? null
        }
      })
    )

    const knownIds = getKnownUnlockedIds(runningAppId)
    const knownKeys = new Set<string>(initialUnlocked.keys())
    for (const id of knownIds) {
      knownKeys.add(id.replace(`${runningAppId}:`, ''))
    }

    const initialSchemaUnlocked = countUnlockedInSchema(schemaMap, knownKeys)

    this.activeContext = {
      appId: runningAppId,
      gameName,
      schema: schemaMap,
      rarities,
      knownUnlocked: knownKeys,
      platinumNotified: schemaMap.size > 0 && initialSchemaUnlocked >= schemaMap.size
    }

    console.log(
      `[AchievementWatcher] Monitorando ${this.activeContext.gameName} (${runningAppId}) — ${initialSchemaUnlocked}/${schemaMap.size} conquistas já registradas.`
    )
  }

  private handleFileEvent(filePath: string): void {
    if (!this.steamPath || !this.steamId3 || !this.activeContext) return

    const expectedName = `UserGameStats_${this.steamId3}_${this.activeContext.appId}.bin`
    if (!filePath.endsWith(expectedName)) return

    const currentUnlocked = readUnlockedAchievements(
      this.steamPath,
      this.steamId3,
      this.activeContext.appId
    )

    for (const [key, state] of currentUnlocked) {
      if (this.activeContext.knownUnlocked.has(key)) continue

      // Ignora estatísticas numéricas que não pertencem ao schema de conquistas
      const meta = this.activeContext.schema.get(key)
      if (!meta) continue

      this.activeContext.knownUnlocked.add(key)

      const achievementId = `${this.activeContext.appId}:${key}`
      markAchievementUnlocked(this.activeContext.appId, achievementId, state.unlockedAt, true)

      const rarity = this.activeContext.rarities.get(meta.apiName)
      const tier = classifyTierByRarity(rarity)

      const payload: TrophyNotificationPayload = {
        id: `${achievementId}-${Date.now()}`,
        appId: this.activeContext.appId,
        gameName: this.activeContext.gameName,
        title: meta.displayName,
        description: meta.description || this.activeContext.gameName,
        tier,
        rarity,
        iconUrl: meta.iconUrl,
        durationMs: 4500
      }

      void sendUnlockedAchievementToBot({
        appId: payload.appId,
        apiName: meta.apiName ?? achievementId,
        gameName: payload.gameName,
        title: payload.title,
        description: payload.description,
        tier: payload.tier,
        rarity: payload.rarity,
        iconUrl: payload.iconUrl
      })
      notificationQueue.enqueue(payload)
    }

    // Dispara Platina apenas uma vez, quando 100% das conquistas do schema forem desbloqueadas
    if (
      !this.activeContext.platinumNotified &&
      this.activeContext.schema.size > 0 &&
      countUnlockedInSchema(this.activeContext.schema, this.activeContext.knownUnlocked) >=
        this.activeContext.schema.size
    ) {
      this.activeContext.platinumNotified = true

      const platinumPayload: TrophyNotificationPayload = {
        id: `${this.activeContext.appId}-platinum-${Date.now()}`,
        appId: this.activeContext.appId,
        gameName: this.activeContext.gameName,
        title: 'Platina!',
        description: `100% em ${this.activeContext.gameName}`,
        tier: 'platinum',
        durationMs: 6500
      }

      void sendUnlockedAchievementToBot({
        appId: platinumPayload.appId,
        apiName: `${this.activeContext.appId}_PLATINUM`,
        gameName: platinumPayload.gameName,
        title: platinumPayload.title,
        description: platinumPayload.description,
        tier: platinumPayload.tier
      })
      notificationQueue.enqueue(platinumPayload)
    }
  }
}

export const achievementWatcher = new AchievementWatcher()
