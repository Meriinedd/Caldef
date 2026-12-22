import { MEAL_TYPES } from '../data/defaultState'
import { calculateInitialFitnessStats } from '../data/characterOptions'
import { getTodayKey, parseDateKey, shiftDateKey } from './date'
import { calculateTargets, sumMacros } from './nutrition'

export function diffDays(fromKey, toKey) {
  const from = parseDateKey(fromKey)
  const to = parseDateKey(toKey)
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate())
  return Math.round((utcTo - utcFrom) / 86400000)
}

function getDayFoodSummary(dayMeals) {
  const items = MEAL_TYPES.flatMap((m) => dayMeals?.[m.id] || [])
  return {
    count: items.length,
    macros: sumMacros(items),
  }
}

function getDayWorkoutSummary(dayWorkouts) {
  let doneSets = 0
  let totalVolumeKg = 0

  if (dayWorkouts && typeof dayWorkouts === 'object') {
    for (const typeLog of Object.values(dayWorkouts)) {
      if (!typeLog || typeof typeLog !== 'object') continue
      for (const exLog of Object.values(typeLog)) {
        if (!exLog || typeof exLog !== 'object') continue
        for (const setData of Object.values(exLog)) {
          if (!setData?.done) continue
          doneSets++
          const w = Number(setData.weight) || 0
          if (w > 0) totalVolumeKg += w
        }
      }
    }
  }

  return { doneSets, totalVolumeKg }
}

export function resolveJourneyStartDate(savedStartDate, foodLogs = {}, workoutLogs = {}) {
  const todayKey = getTodayKey()
  const keys = [
    ...Object.keys(foodLogs || {}),
    ...Object.keys(workoutLogs || {}),
  ].filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))

  if (savedStartDate && /^\d{4}-\d{2}-\d{2}$/.test(savedStartDate)) {
    keys.push(savedStartDate)
  }

  if (keys.length === 0) return todayKey
  keys.sort()
  const earliest = keys[0]
  return earliest <= todayKey ? earliest : todayKey
}

export function buildStageJourney({
  profile,
  foodLogs = {},
  workoutLogs = {},
  schedule = {},
  startDate,
  futurePreviewDays = 2,
}) {
  const todayKey = getTodayKey()
  const resolvedStart = resolveJourneyStartDate(startDate, foodLogs, workoutLogs)
  const targets = calculateTargets(profile)
  const totalElapsedDays = Math.max(0, diffDays(resolvedStart, todayKey))
  // แสดงด่านสูงสุดไม่เกิน 30 ด่านล่าสุดถ้าเล่นมานาน เพื่อให้แผนที่ลื่นไหล
  const startOffset = Math.max(0, totalElapsedDays - 27)
  const endOffset = totalElapsedDays + futurePreviewDays

  const stages = []
  let totalStars = 0
  let totalScore = 0
  let clearedStages = 0

  // คำนวณคะแนน/ดาวสะสมจากทุกวันตั้งแต่วันเริ่มจนถึงวันนี้
  for (let i = 0; i <= totalElapsedDays; i++) {
    const dateKey = shiftDateKey(resolvedStart, i)
    const { count: foodCount, macros } = getDayFoodSummary(foodLogs[dateKey])
    const { doneSets, totalVolumeKg } = getDayWorkoutSummary(workoutLogs[dateKey])
    const dayIndex = parseDateKey(dateKey).getDay()
    const isRestDay = (schedule[dayIndex] || 'rest') === 'rest'

    const proteinRatio = macros.protein / Math.max(1, targets.protein)
    const calDiff = Math.abs(macros.calories - targets.calories)
    const calOnTrack = macros.calories > 0 && calDiff <= targets.calories * 0.2

    let stars = 0
    if (foodCount >= 1 || doneSets >= 1) stars = 1
    if (foodCount >= 2 || proteinRatio >= 0.6 || doneSets >= 3) stars = 2
    if (
      (proteinRatio >= 0.75 && doneSets >= 3) ||
      (isRestDay && proteinRatio >= 0.75 && calOnTrack)
    ) {
      stars = 3
    }

    const score =
      foodCount * 20 +
      doneSets * 35 +
      Math.min(120, Math.round(totalVolumeKg * 0.5)) +
      (calOnTrack ? 40 : 0) +
      stars * 50

    totalStars += stars
    totalScore += score
    if (stars >= 1) clearedStages++

    if (i >= startOffset && i <= endOffset) {
      stages.push({
        stageNumber: i + 1,
        dateKey,
        status: dateKey === todayKey ? 'current' : stars > 0 ? 'cleared' : 'missed',
        isLocked: false,
        stars,
        score,
        foodCount,
        calories: Math.round(macros.calories),
        targetCalories: targets.calories,
        protein: Math.round(macros.protein),
        targetProtein: targets.protein,
        doneSets,
        totalVolumeKg: Math.round(totalVolumeKg),
        isRestDay,
        workoutType: schedule[dayIndex] || 'rest',
      })
    }
  }

  // เพิ่มด่านอนาคต (ล็อกไว้รอปลดล็อกวันถัดไป)
  for (let i = totalElapsedDays + 1; i <= endOffset; i++) {
    const dateKey = shiftDateKey(resolvedStart, i)
    const dayIndex = parseDateKey(dateKey).getDay()
    stages.push({
      stageNumber: i + 1,
      dateKey,
      status: 'locked',
      isLocked: true,
      stars: 0,
      score: 0,
      foodCount: 0,
      calories: 0,
      targetCalories: targets.calories,
      protein: 0,
      targetProtein: targets.protein,
      doneSets: 0,
      totalVolumeKg: 0,
      isRestDay: (schedule[dayIndex] || 'rest') === 'rest',
      workoutType: schedule[dayIndex] || 'rest',
    })
  }

  return {
    startDate: resolvedStart,
    currentStageNumber: totalElapsedDays + 1,
    totalStars,
    totalScore,
    clearedStages,
    stages,
  }
}

export function calculateHeroStats(
  profile,
  foodLogs = {},
  workoutLogs = {},
  journey,
  bonusXp = 0,
  powerPenalty = 0,
) {
  let totalFoodItems = 0
  let totalProteinGrams = 0
  let totalDoneSets = 0
  let totalVolumeKg = 0

  for (const dayMeals of Object.values(foodLogs || {})) {
    const { count, macros } = getDayFoodSummary(dayMeals)
    totalFoodItems += count
    totalProteinGrams += macros.protein
  }

  for (const dayWorkouts of Object.values(workoutLogs || {})) {
    const { doneSets, totalVolumeKg: vol } = getDayWorkoutSummary(dayWorkouts)
    totalDoneSets += doneSets
    totalVolumeKg += vol
  }

  // นับ Streak ต่อเนื่อง
  const todayKey = getTodayKey()
  const hasActivity = (dateKey) => {
    const f = getDayFoodSummary(foodLogs[dateKey]).count > 0
    const w = getDayWorkoutSummary(workoutLogs[dateKey]).doneSets > 0
    return f || w
  }
  let streak = 0
  let cursor = hasActivity(todayKey) ? todayKey : shiftDateKey(todayKey, -1)
  while (hasActivity(cursor)) {
    streak++
    cursor = shiftDateKey(cursor, -1)
  }

  const safeBonusXp = Math.max(0, Number(bonusXp) || 0)
  const safePenalty = Math.max(0, Number(powerPenalty) || 0)
  const baseline = calculateInitialFitnessStats(profile?.fitnessBaseline)
  // Stats scale cleanly from baseline strength test + real daily progress
  const str = Math.min(999, Math.round(12 + baseline.baseStr + totalDoneSets * 6 + totalVolumeKg * 0.15))
  const nut = Math.min(999, Math.round(12 + baseline.baseNut + totalFoodItems * 5 + totalProteinGrams * 0.08))
  const vit = Math.min(
    999,
    Math.round(15 + baseline.baseVit + streak * 12 + (journey?.totalStars || 0) * 5 + safeBonusXp * 0.15),
  )
  const rawPower = str + nut + vit
  const power = Math.max(15, rawPower - safePenalty)

  const totalScoreWithBonus = (journey?.totalScore || 0) + safeBonusXp
  const level = Math.max(1, Math.floor(totalScoreWithBonus / 300) + 1)
  const xpIntoLevel = totalScoreWithBonus % 300

  // รูปร่าง 3D ของตัวละครสะท้อนความแข็งแรงและวินัย
  const strFactor = Math.min(1, (str - 12) / 140)
  const fitFactor = Math.min(1, (nut + vit - 27) / 180)
  const muscleScale = Number((0.88 + strFactor * 0.42).toFixed(3))
  const waistScale = Number((1.12 - fitFactor * 0.24).toFixed(3))

  let auraLevel = 0
  if (power >= 450) auraLevel = 3
  else if (power >= 240) auraLevel = 2
  else if (power >= 100) auraLevel = 1

  let rankName = 'นักผจญภัยฝึกหัด'
  if (power >= 600) rankName = 'ตำนานฟิต 3D'
  else if (power >= 380) rankName = 'ฮีโร่พลังเต็ม'
  else if (power >= 200) rankName = 'อัศวินกล้ามแกร่ง'
  else if (power >= 90) rankName = 'นักรบเฮลท์ตี้'

  return {
    power,
    str,
    nut,
    vit,
    streak,
    level,
    xpIntoLevel,
    xpForNextLevel: 300,
    totalDoneSets,
    totalFoodItems,
    totalVolumeKg: Math.round(totalVolumeKg),
    muscleScale,
    waistScale,
    auraLevel,
    rankName,
    bonusXp: safeBonusXp,
    powerPenalty: safePenalty,
    appearance: profile?.appearance || null,
    gender: profile?.gender === 'female' ? 'female' : 'male',
  }
}
