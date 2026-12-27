import type { TrophyTier } from 'src/shared/ipc'

// Imports: 'png' dos trofeus
import trophyBronze from '../img/trophy-bronze.png'
import trophySilver from '../img/trophy-silver.png'
import trophyGold from '../img/trophy-gold.png'
import trophyPlatinumGif from '../img/trophy-platinum.gif'
import trophyRare from '../img/trophy-rare.png'

// Imports: 'm4a' do sons dos trofeus
import soundRegular from '../audio/ps5-regular-trophy.m4a'
import soundPlatinum from '../audio/ps5-platinum-trophy.m4a'

export const trophyIcons: Record<TrophyTier, string> = {
  bronze: trophyBronze,
  silver: trophySilver,
  gold: trophyGold,
  platinum: trophyPlatinumGif,
  rare: trophyRare
}

export function playTrophySound(tier: TrophyTier, volume = 0.7): void {
  const src = tier === 'platinum' ? soundPlatinum : soundRegular
  const audio = new Audio(src)
  audio.volume = volume
  audio.play().catch((err) => {
    console.warn('Não foi possivel reproduzir o som do trofeu:', err)
  })
}
