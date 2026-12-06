// The AI Coach gives every account one free session. It is remembered per account on this device.
const key = (userId) => `phaze-ai-trial-${userId}`

export function hasUsedAiTrial(userId) {
  try {
    return localStorage.getItem(key(userId)) === 'used'
  } catch {
    return false
  }
}

export function markAiTrialUsed(userId) {
  try {
    localStorage.setItem(key(userId), 'used')
  } catch {
    // Storage can be blocked in private mode; the trial then stays open for this visit.
  }
}
