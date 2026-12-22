export const ACTIVITY_LEVELS = [
  { id: 'sedentary', label: 'นั่งทำงานเป็นหลัก', description: 'ไม่ออกกำลังกาย หรือน้อยมาก', factor: 1.2 },
  { id: 'light', label: 'ออกกำลังกายเบา', description: '1–3 วัน/สัปดาห์', factor: 1.375 },
  { id: 'moderate', label: 'ออกกำลังกายปานกลาง', description: '3–5 วัน/สัปดาห์', factor: 1.55 },
  { id: 'active', label: 'ออกกำลังกายหนัก', description: '6–7 วัน/สัปดาห์', factor: 1.725 },
  { id: 'very_active', label: 'นักกีฬา / ใช้แรงมาก', description: 'ฝึกหนักทุกวันหรืองานใช้แรง', factor: 1.9 },
]

export const GOAL_PRESETS = [
  { id: 'aggressive_cut', label: 'ลดไขมันเร่งด่วน', delta: -300, description: 'ลดจากฐานที่เลือก' },
  { id: 'deficit', label: 'ลดไขมันพอดี', delta: -200, description: 'แนะนำสำหรับเริ่มลด' },
  { id: 'maintain', label: 'เท่ากับฐาน (Default)', delta: 0, description: 'กินเท่าค่า BMR/TDEE' },
  { id: 'lean_bulk', label: 'เพิ่มกล้ามเนื้อ', delta: 250, description: 'เพิ่มจากฐานที่เลือก' },
]

export function getActivityFactor(activityId) {
  return ACTIVITY_LEVELS.find((item) => item.id === activityId)?.factor ?? 1.55
}

export function calculateBMR(profile) {
  const weight = Number(profile.weightKg) || 0
  const height = Number(profile.heightCm) || 0
  const age = Number(profile.age) || 0
  const base = 10 * weight + 6.25 * height - 5 * age
  return Math.max(0, Math.round(profile.gender === 'female' ? base - 161 : base + 5))
}

export function calculateTDEE(profile) {
  const bmr = calculateBMR(profile)
  return Math.round(bmr * getActivityFactor(profile.activity))
}

export function calculateTargets(profile) {
  const bmr = calculateBMR(profile)
  const tdee = calculateTDEE(profile)
  const calorieBase = profile.calorieBase === 'tdee' ? 'tdee' : 'bmr'
  const baseValue = calorieBase === 'tdee' ? tdee : bmr
  const delta = Number(profile.calorieDelta) || 0
  const minSafeCalories = profile.gender === 'female' ? 1200 : 1400
  const computedCalories = Math.max(minSafeCalories, Math.round(baseValue + delta))

  const calories =
    profile.customCalories && Number(profile.customCalories) > 0
      ? Math.round(Number(profile.customCalories))
      : computedCalories

  const weight = Number(profile.weightKg) || 60
  const proteinPerKg = Number(profile.proteinPerKg) || 1.6
  const fatPercent = Math.min(45, Math.max(15, Number(profile.fatPercent) || 25))

  const protein = Math.round(weight * proteinPerKg)
  const proteinCalories = protein * 4

  const fat = Math.round((calories * (fatPercent / 100)) / 9)
  const fatCalories = fat * 9

  const remainingForCarbs = Math.max(0, calories - proteinCalories - fatCalories)
  const carbs = Math.round(remainingForCarbs / 4)

  return {
    bmr,
    tdee,
    calorieBase,
    baseValue,
    computedCalories,
    calories,
    protein,
    carbs,
    fat,
    isBelowSafeFloor: baseValue + delta < minSafeCalories && !profile.customCalories,
    minSafeCalories,
  }
}

export function sumMacros(entries = []) {
  return entries.reduce(
    (acc, item) => ({
      calories: acc.calories + (Number(item.calories) || 0),
      protein: round1(acc.protein + (Number(item.protein) || 0)),
      carbs: round1(acc.carbs + (Number(item.carbs) || 0)),
      fat: round1(acc.fat + (Number(item.fat) || 0)),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

export function round1(value) {
  return Math.round((Number(value) || 0) * 10) / 10
}
