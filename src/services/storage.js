import { createDefaultState, INITIAL_PROFILES, STORAGE_KEY } from '../data/defaultState'
import {
  cloneScheduleForProfile,
  cloneWorkoutPlansForProfile,
} from '../data/workoutPlans'
import { resolveJourneyStartDate } from '../utils/gameWorld'

export function getStorageKeyForUser(uid) {
  return uid ? `${STORAGE_KEY}_uid_${uid}` : `${STORAGE_KEY}_guest`
}

function normalizeSchedule(rawSchedule, profileId) {
  const fallback = cloneScheduleForProfile(profileId)
  if (!rawSchedule || typeof rawSchedule !== 'object') return fallback
  return { ...fallback, ...rawSchedule }
}

function normalizePlans(rawPlans, profileId) {
  const fallback = cloneWorkoutPlansForProfile(profileId)
  if (!rawPlans || typeof rawPlans !== 'object') return fallback
  const merged = { ...fallback }
  for (const key of Object.keys(fallback)) {
    if (rawPlans[key] && Array.isArray(rawPlans[key].exercises)) {
      merged[key] = rawPlans[key]
    }
  }
  return merged
}

export function normalizeAppState(raw) {
  const defaults = createDefaultState()
  if (!raw || typeof raw !== 'object') return defaults

  const foodMale = raw.foodLogs?.male && typeof raw.foodLogs.male === 'object' ? raw.foodLogs.male : {}
  const foodFemale = raw.foodLogs?.female && typeof raw.foodLogs.female === 'object' ? raw.foodLogs.female : {}
  const workoutMale = raw.workoutLogs?.male && typeof raw.workoutLogs.male === 'object' ? raw.workoutLogs.male : {}
  const workoutFemale = raw.workoutLogs?.female && typeof raw.workoutLogs.female === 'object' ? raw.workoutLogs.female : {}

  const startDate = resolveJourneyStartDate(
    raw.gameMeta?.startDate,
    { ...foodMale, ...foodFemale },
    { ...workoutMale, ...workoutFemale },
  )

  return {
    ...defaults,
    ...raw,
    activeProfileId: raw.activeProfileId === 'female' ? 'female' : 'male',
    gameMeta: {
      startDate,
    },
    profiles: {
      male: { ...INITIAL_PROFILES.male, ...(raw.profiles?.male || {}) },
      female: { ...INITIAL_PROFILES.female, ...(raw.profiles?.female || {}) },
    },
    foodLogs: {
      male: foodMale,
      female: foodFemale,
    },
    workoutSchedules: {
      male: normalizeSchedule(raw.workoutSchedules?.male, 'male'),
      female: normalizeSchedule(raw.workoutSchedules?.female, 'female'),
    },
    workoutPlans: {
      male: normalizePlans(raw.workoutPlans?.male, 'male'),
      female: normalizePlans(raw.workoutPlans?.female, 'female'),
    },
    workoutLogs: {
      male: workoutMale,
      female: workoutFemale,
    },
    bonusXp: {
      male: Number(raw.bonusXp?.male) || 0,
      female: Number(raw.bonusXp?.female) || 0,
    },
    powerPenalty: {
      male: Math.max(0, Number(raw.powerPenalty?.male) || 0),
      female: Math.max(0, Number(raw.powerPenalty?.female) || 0),
    },
    negotiateUsage: {
      male: raw.negotiateUsage?.male && typeof raw.negotiateUsage.male === 'object' ? raw.negotiateUsage.male : {},
      female: raw.negotiateUsage?.female && typeof raw.negotiateUsage.female === 'object' ? raw.negotiateUsage.female : {},
    },
    localChallenges: Array.isArray(raw.localChallenges) ? raw.localChallenges : [],
  }
}

export function loadAppState(uid = null) {
  try {
    const key = getStorageKeyForUser(uid)
    let serialized = window.localStorage.getItem(key)
    // ย้ายข้อมูลจาก key เก่า (ก่อนแยก user) มาไว้ที่ guest อัตโนมัติครั้งแรก
    if (!serialized && !uid) {
      serialized = window.localStorage.getItem(STORAGE_KEY)
    }
    if (!serialized) return createDefaultState()
    return normalizeAppState(JSON.parse(serialized))
  } catch (error) {
    console.warn('ไม่สามารถอ่านข้อมูลจาก localStorage ได้:', error)
    return createDefaultState()
  }
}

export function saveAppState(state, uid = null) {
  try {
    const key = getStorageKeyForUser(uid)
    window.localStorage.setItem(key, JSON.stringify(state))
    return true
  } catch (error) {
    console.warn('ไม่สามารถบันทึกข้อมูลลง localStorage ได้:', error)
    return false
  }
}

export function clearAppState(uid = null) {
  try {
    window.localStorage.removeItem(getStorageKeyForUser(uid))
  } catch (error) {
    console.warn('ไม่สามารถล้างข้อมูล localStorage ได้:', error)
  }
}
