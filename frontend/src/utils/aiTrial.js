// The AI Coach gives every account a few free sessions. They are counted per account on this device.
export const AI_TRIAL_LIMIT = 2

const key = (userId) => `phaze-ai-trial-${userId}`

export function getAiTrialsUsed(userId) {
  try {
    const saved = localStorage.getItem(key(userId))
    if (saved === 'used') return 1
    return Number(saved) || 0
  } catch {
    return 0
  }
}

export function getAiTrialsLeft(userId) {
  return Math.max(0, AI_TRIAL_LIMIT - getAiTrialsUsed(userId))
}

export function hasUsedAiTrial(userId) {
  return getAiTrialsLeft(userId) === 0
}

export function markAiTrialUsed(userId) {
  try {
    localStorage.setItem(key(userId), String(getAiTrialsUsed(userId) + 1))
  } catch {
    // Storage can be blocked in private mode; the trial then stays open for this visit.
  }
}
