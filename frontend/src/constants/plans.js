export const PHASES = {
  bulk: { index: '01', name: 'Bulk', headline: 'Build. Fuel. Grow.', totalWeeks: 12 },
  cut: { index: '02', name: 'Cut', headline: 'Burn. Lean. Define.', totalWeeks: 10 },
}

export const WEEKLY_PLANS = {
  bulk: [
    { title: 'Active recovery', exerciseIds: ['plank', 'glute-bridge', 'superman'] },
    {
      title: 'Push day',
      exerciseIds: ['dumbbell-bench-press', 'incline-dumbbell-press', 'push-up', 'shoulder-press', 'tricep-dip'],
    },
    { title: 'Leg day', exerciseIds: ['squat', 'romanian-deadlift', 'lunges', 'glute-bridge'] },
    { title: 'Pull day', exerciseIds: ['bent-over-row', 'lat-pulldown', 'bicep-curl', 'rear-delt-fly'] },
    { title: 'Upper body', exerciseIds: ['push-up', 'inverted-row', 'lateral-raise', 'hammer-curl', 'tricep-dip'] },
    { title: 'Lower body and core', exerciseIds: ['squat', 'lunges', 'leg-raise', 'plank'] },
    {
      title: 'Full body strength',
      exerciseIds: ['dumbbell-bench-press', 'romanian-deadlift', 'bent-over-row', 'russian-twist'],
    },
  ],
  cut: [
    { title: 'Active recovery', exerciseIds: ['plank', 'superman', 'glute-bridge'] },
    { title: 'Fat-burn circuit', exerciseIds: ['jumping-jacks', 'high-knees', 'squat', 'shoulder-press'] },
    { title: 'Upper body burn', exerciseIds: ['push-up', 'inverted-row', 'lateral-raise', 'mountain-climbers'] },
    { title: 'Core and cardio', exerciseIds: ['plank', 'russian-twist', 'high-knees', 'burpees'] },
    { title: 'Lower body burn', exerciseIds: ['lunges', 'glute-bridge', 'squat', 'jumping-jacks'] },
    { title: 'Full body HIIT', exerciseIds: ['burpees', 'push-up', 'squat', 'mountain-climbers'] },
    { title: 'Cardio and core', exerciseIds: ['jumping-jacks', 'high-knees', 'leg-raise', 'superman'] },
  ],
}

// Plans are written for intermediate lifters. Beginners get easier versions, advanced lifters harder ones.
export const LEVEL_SWAPS = {
  beginner: {
    'push-up': 'incline-push-up',
    'dumbbell-bench-press': 'incline-push-up',
    'incline-dumbbell-press': 'chest-fly',
    'bent-over-row': 'dumbbell-row',
    'inverted-row': 'dumbbell-row',
    'romanian-deadlift': 'glute-bridge',
    lunges: 'goblet-squat',
    'tricep-dip': 'overhead-tricep-extension',
    'rear-delt-fly': 'front-raise',
    'leg-raise': 'crunches',
    'russian-twist': 'crunches',
    'mountain-climbers': 'crunches',
    burpees: 'jumping-jacks',
  },
  advanced: {
    'push-up': 'decline-push-up',
    'dumbbell-bench-press': 'barbell-bench-press',
    squat: 'barbell-squat',
    lunges: 'split-squat',
    'romanian-deadlift': 'deadlift',
    'bent-over-row': 'pull-up',
    'inverted-row': 'pull-up',
    'shoulder-press': 'arnold-press',
    'tricep-dip': 'close-grip-push-up',
    'leg-raise': 'hanging-leg-raise',
    'jumping-jacks': 'jump-squat',
  },
}

export const LEVEL_SET_CHANGE = {
  beginner: -1,
  intermediate: 0,
  advanced: 1,
}

export const LEVEL_REP_CHANGE = {
  beginner: -2,
  intermediate: 0,
  advanced: 2,
}

export const LEVEL_SECONDS_CHANGE = {
  beginner: -10,
  intermediate: 0,
  advanced: 15,
}

// Which exercise levels the library shows for each training level.
export const LEVEL_EXERCISES = {
  beginner: ['Beginner'],
  intermediate: ['Beginner', 'Intermediate'],
  advanced: ['Intermediate', 'Advanced'],
}

export const MINUTES_PER_SET = {
  bulk: 2.5,
  cut: 1.75,
}
