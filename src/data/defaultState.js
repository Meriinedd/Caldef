import {
  cloneScheduleForProfile,
  cloneWorkoutPlansForProfile,
} from './workoutPlans'
import { getTodayKey } from '../utils/date'

export const STORAGE_KEY = 'caldift_app_state_v1'

export const MEAL_TYPES = [
  { id: 'breakfast', label: 'มื้อเช้า', shortLabel: 'เช้า', timeHint: '06:00 – 10:00' },
  { id: 'lunch', label: 'มื้อกลางวัน', shortLabel: 'กลางวัน', timeHint: '11:30 – 14:00' },
  { id: 'dinner', label: 'มื้อเย็น', shortLabel: 'เย็น', timeHint: '17:30 – 20:30' },
  { id: 'snack', label: 'ของว่าง', shortLabel: 'ของว่าง', timeHint: 'ระหว่างวัน' },
]

export const EMPTY_DAY_MEALS = {
  breakfast: [],
  lunch: [],
  dinner: [],
  snack: [],
}

import { getDefaultAppearance } from './characterOptions'

export const INITIAL_PROFILES = {
  male: {
    id: 'male',
    name: 'ผู้ชาย',
    gender: 'male',
    age: 27,
    weightKg: 72,
    heightCm: 175,
    activity: 'moderate',
    calorieBase: 'bmr',
    goalType: 'maintain',
    calorieDelta: 0,
    proteinPerKg: 1.8,
    fatPercent: 25,
    customCalories: '',
    characterCreated: false,
    avatarDataUrl: '',
    heroTitleId: 'rookie_spark',
    customTitle: '',
    appearance: getDefaultAppearance('male'),
    fitnessBaseline: {
      pushups: 12,
      squats: 25,
      plankSec: 40,
      weeklyDays: 3,
    },
  },
  female: {
    id: 'female',
    name: 'ผู้หญิง',
    gender: 'female',
    age: 26,
    weightKg: 54,
    heightCm: 162,
    activity: 'light',
    calorieBase: 'bmr',
    goalType: 'maintain',
    calorieDelta: 0,
    proteinPerKg: 1.6,
    fatPercent: 25,
    customCalories: '',
    characterCreated: false,
    avatarDataUrl: '',
    heroTitleId: 'rookie_spark',
    customTitle: '',
    appearance: getDefaultAppearance('female'),
    fitnessBaseline: {
      pushups: 8,
      squats: 20,
      plankSec: 30,
      weeklyDays: 2,
    },
  },
}

export function createDefaultState() {
  return {
    version: 3,
    activeProfileId: 'male',
    gameMeta: {
      startDate: getTodayKey(),
    },
    profiles: structuredClone(INITIAL_PROFILES),
    foodLogs: {
      male: {},
      female: {},
    },
    workoutSchedules: {
      male: cloneScheduleForProfile('male'),
      female: cloneScheduleForProfile('female'),
    },
    workoutPlans: {
      male: cloneWorkoutPlansForProfile('male'),
      female: cloneWorkoutPlansForProfile('female'),
    },
    workoutLogs: {
      male: {},
      female: {},
    },
    bonusXp: {
      male: 0,
      female: 0,
    },
    powerPenalty: {
      male: 0,
      female: 0,
    },
    negotiateUsage: {
      male: {},
      female: {},
    },
    localChallenges: [],
  }
}
