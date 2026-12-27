export interface TrophySettings {
  soundEnabled: boolean
  soundVolume: number // 0 a 1
  durationMs: number
  platinumExtraMs: number
}

export const DEFAULT_SETTINGS: TrophySettings = {
  soundEnabled: true,
  soundVolume: 0.7,
  durationMs: 4500,
  platinumExtraMs: 2000
}

export async function loadTrophySettings(): Promise<TrophySettings> {
  try {
    const raw = await window.trophypulse.getSetting('trophy_settings')
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}