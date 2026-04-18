export const MULTIPLIER_TIERS = [
  { streak: 20, mult: 4,   label: '×4 INSANE' },
  { streak: 10, mult: 2,   label: '×2 COMBO'  },
  { streak:  5, mult: 1.5, label: '×1.5'       },
  { streak:  0, mult: 1,   label: ''            },
]

export function getMultiplier(streak) {
  for (const tier of MULTIPLIER_TIERS) {
    if (streak >= tier.streak) return tier.mult
  }
  return 1
}

export function getComboLabel(streak) {
  for (const tier of MULTIPLIER_TIERS) {
    if (streak >= tier.streak && tier.label) return tier.label
  }
  return ''
}

export function calcWPM(correctChars, elapsedSeconds) {
  if (elapsedSeconds < 1) return 0
  return Math.round((correctChars / 5) / (elapsedSeconds / 60))
}

export function calcAccuracy(correctChars, totalChars) {
  if (totalChars === 0) return null
  return Math.round((correctChars / totalChars) * 100)
}

export function calcWordScore(wordLength, multiplier) {
  return Math.round(wordLength * 10 * multiplier)
}
