import { MEAL_TYPES } from '../data/defaultState'
import { getTodayKey, shiftDateKey } from './date'
import { calculateTargets, sumMacros } from './nutrition'

const XP_PER_LEVEL = 200

function countFoodItemsInDay(dayMeals) {
  if (!dayMeals) return 0
  return MEAL_TYPES.reduce((sum, meal) => sum + (dayMeals[meal.id]?.length || 0), 0)
}

function countDoneSetsInDay(dayWorkouts) {
  if (!dayWorkouts) return 0
  let count = 0
  for (const typeLog of Object.values(dayWorkouts)) {
    if (!typeLog || typeof typeLog !== 'object') continue
    for (const exLog of Object.values(typeLog)) {
      if (!exLog || typeof exLog !== 'object') continue
      for (const setData of Object.values(exLog)) {
        if (setData?.done) count++
      }
    }
  }
  return count
}

function getAllActiveDates(foodLogs = {}, workoutLogs = {}) {
  const active = new Set()
  for (const [dateKey, dayMeals] of Object.entries(foodLogs)) {
    if (countFoodItemsInDay(dayMeals) > 0) active.add(dateKey)
  }
  for (const [dateKey, dayWorkouts] of Object.entries(workoutLogs)) {
    if (countDoneSetsInDay(dayWorkouts) > 0) active.add(dateKey)
  }
  return active
}

export function calculateGameStats(profile, foodLogs = {}, workoutLogs = {}) {
  let totalFoodItems = 0
  let totalDoneSets = 0
  let totalDaysWithFood = 0

  for (const dayMeals of Object.values(foodLogs)) {
    const items = countFoodItemsInDay(dayMeals)
    if (items > 0) {
      totalDaysWithFood++
      totalFoodItems += items
    }
  }

  for (const dayWorkouts of Object.values(workoutLogs)) {
    totalDoneSets += countDoneSetsInDay(dayWorkouts)
  }

  const totalXp = totalFoodItems * 15 + totalDoneSets * 25 + totalDaysWithFood * 20
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1
  const xpIntoLevel = totalXp % XP_PER_LEVEL
  const xpProgressPct = Math.round((xpIntoLevel / XP_PER_LEVEL) * 100)

  // นับ Streak ต่อเนื่องย้อนหลังจากวันนี้ (หรือเมื่อวานถ้าวันนี้ยังไม่ได้เริ่ม)
  const activeDates = getAllActiveDates(foodLogs, workoutLogs)
  const todayKey = getTodayKey()
  let streak = 0
  let cursor = activeDates.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1)
  while (activeDates.has(cursor)) {
    streak++
    cursor = shiftDateKey(cursor, -1)
  }

  // ภารกิจวันนี้
  const todayMeals = foodLogs[todayKey] || {}
  const todayFoodCount = countFoodItemsInDay(todayMeals)
  const todayAllItems = MEAL_TYPES.flatMap((m) => todayMeals[m.id] || [])
  const todayMacros = sumMacros(todayAllItems)
  const targets = calculateTargets(profile)
  const todaySetsDone = countDoneSetsInDay(workoutLogs[todayKey])

  const quests = [
    {
      id: 'log_food',
      label: 'จดมื้ออาหารวันนี้',
      progress: `${Math.min(todayFoodCount, 2)}/2`,
      done: todayFoodCount >= 2,
      xp: 30,
    },
    {
      id: 'protein_goal',
      label: 'เก็บโปรตีน ≥ 70%',
      progress: `${Math.min(100, Math.round((todayMacros.protein / Math.max(1, targets.protein)) * 100))}%`,
      done: todayMacros.protein >= targets.protein * 0.7,
      xp: 50,
    },
    {
      id: 'workout_sets',
      label: 'ขยับตัว/ติ๊กเซ็ตฝึก',
      progress: `${Math.min(todaySetsDone, 3)}/3`,
      done: todaySetsDone >= 3,
      xp: 40,
    },
  ]

  const completedQuestCount = quests.filter((q) => q.done).length

  let mood = 'ready'
  let title = 'พร้อมลุยวันนี้!'
  if (completedQuestCount === quests.length) {
    mood = 'celebrate'
    title = 'สุดยอด! ภารกิจครบแล้ว'
  } else if (todayFoodCount > 0 || todaySetsDone > 0) {
    mood = 'happy'
    title = 'กำลังมาแรงเลย!'
  }

  return {
    level,
    totalXp,
    xpIntoLevel,
    xpForNextLevel: XP_PER_LEVEL,
    xpProgressPct,
    streak,
    quests,
    completedQuestCount,
    mood,
    title,
  }
}

export function getLevelTitle(level) {
  if (level >= 15) return 'ตำนานสุขภาพ'
  if (level >= 10) return 'ฮีโร่ฟิตหุ่น'
  if (level >= 6) return 'นักปั้นกล้าม'
  if (level >= 3) return 'สายเฮลท์ตี้'
  return 'มือใหม่ไฟแรง'
}
