/**
 * คลังคำสั่งทางกายภาพที่ระบบสุ่มให้เท่านั้น (ห้ามผู้เล่นพิมพ์แกล้งกันเอง)
 * คัดกรองตามค่า POWER ของผู้รับ เพื่อความปลอดภัยและเหมาะสม
 */
export const COMMAND_TIERS = {
  light: {
    id: 'light',
    label: 'เบา ๆ น่ารัก',
    minTargetPower: 0,
    maxTargetPower: 119,
    badgeClass: 'bg-[#e6fbf2] text-[#1c8a62] border-[#b9ebd5]',
  },
  medium: {
    id: 'medium',
    label: 'กำลังพอดี',
    minTargetPower: 120,
    maxTargetPower: 279,
    badgeClass: 'bg-[#fff4d4] text-[#b87700] border-[#f6dfa1]',
  },
  heavy: {
    id: 'heavy',
    label: 'ท้าทายสุด ๆ',
    minTargetPower: 280,
    maxTargetPower: 9999,
    badgeClass: 'bg-[#ffece6] text-[#d94d34] border-[#ffc6b5]',
  },
}

export const COMMAND_QUEST_POOL = [
  // ===== ระดับเบา (สำหรับผู้รับพลังน้อย 0 - 119) =====
  {
    id: 'cmd-l1',
    tier: 'light',
    title: 'ไปหยิบน้ำเปล่าให้ 1 แก้ว',
    description: 'เดินไปรินน้ำดื่มสะอาดมาให้ผู้สั่ง 1 แก้ว (และตัวเองดื่มด้วยก็ดี!)',
    difficulty: 1,
    rewardXp: 35,
    commanderBonusXp: 15,
    category: 'ดูแลกัน',
  },
  {
    id: 'cmd-l2',
    tier: 'light',
    title: 'หมุนหัวไหล่ผ่อนคลาย 15 รอบ',
    description: 'หมุนไปข้างหน้า 15 รอบ และถอยหลัง 15 รอบ',
    difficulty: 1,
    rewardXp: 30,
    commanderBonusXp: 10,
    category: 'ยืดเหยียด',
  },
  {
    id: 'cmd-l3',
    tier: 'light',
    title: 'เดินรอบห้อง 20 ก้าว',
    description: 'ลุกจากเก้าอี้เดินแกว่งแขนเบา ๆ 20 ก้าว',
    difficulty: 1,
    rewardXp: 35,
    commanderBonusXp: 15,
    category: 'ขยับตัว',
  },
  {
    id: 'cmd-l4',
    tier: 'light',
    title: 'ยืดแขนและเอว 45 วินาที',
    description: 'เหยียดแขนขึ้นฟ้าแล้วเอียงซ้าย-ขวาค้างไว้ฝั่งละ 20 วินาที',
    difficulty: 1,
    rewardXp: 35,
    commanderBonusXp: 15,
    category: 'ยืดเหยียด',
  },
  {
    id: 'cmd-l5',
    tier: 'light',
    title: 'เขย่งปลายเท้า (Calf Raise) 15 ครั้ง',
    description: 'เขย่งขึ้นช้า ๆ ค้าง 1 วิ แล้ววางส้นเท้าลง',
    difficulty: 2,
    rewardXp: 45,
    commanderBonusXp: 15,
    category: 'เวทเบา',
  },
  {
    id: 'cmd-l6',
    tier: 'light',
    title: 'วิดพื้นกับกำแพง 12 ครั้ง',
    description: 'ยืนห่างกำแพง 1 ช่วงแขน แล้วย่อ-ดันช้า ๆ',
    difficulty: 2,
    rewardXp: 50,
    commanderBonusXp: 20,
    category: 'เวทเบา',
  },

  // ===== ระดับปานกลาง (สำหรับผู้รับพลัง 120 - 279) =====
  {
    id: 'cmd-m1',
    tier: 'medium',
    title: 'สควอทตัวเปล่า 12 ครั้ง',
    description: 'หลังตรง ย่อลงระดับเข่า คุมจังหวะขึ้น-ลง',
    difficulty: 2,
    rewardXp: 65,
    commanderBonusXp: 25,
    category: 'ขาก้น',
  },
  {
    id: 'cmd-m2',
    tier: 'medium',
    title: 'แพลงก์ (Plank) 30 วินาที',
    description: 'เกร็งหน้าท้องให้หลังเป็นเส้นตรงจนครบ 30 วิ',
    difficulty: 3,
    rewardXp: 75,
    commanderBonusXp: 25,
    category: 'แกนกลาง',
  },
  {
    id: 'cmd-m3',
    tier: 'medium',
    title: 'ย่ำเท้าสูงอยู่กับที่ 40 วินาที',
    description: 'ยกเข่าสูงระดับสะโพกสลับซ้าย-ขวาต่อเนื่อง',
    difficulty: 3,
    rewardXp: 70,
    commanderBonusXp: 25,
    category: 'คาร์ดิโอ',
  },
  {
    id: 'cmd-m4',
    tier: 'medium',
    title: 'ลันจ์สลับขา 12 ครั้ง (ข้างละ 6)',
    description: 'ก้าวไปข้างหน้าช้า ๆ รักษาสมดุลลำตัว',
    difficulty: 3,
    rewardXp: 80,
    commanderBonusXp: 30,
    category: 'ขาก้น',
  },
  {
    id: 'cmd-m5',
    tier: 'medium',
    title: 'วิดพื้นเข่าแตะพื้น 10 ครั้ง',
    description: 'ลดตัวลงช้า ๆ อกใกล้พื้นแล้วดันขึ้น',
    difficulty: 3,
    rewardXp: 75,
    commanderBonusXp: 25,
    category: 'ส่วนบน',
  },
  {
    id: 'cmd-m6',
    tier: 'medium',
    title: 'ช่วยเสิร์ฟน้ำ + ยืดเหยียดคู่กัน 1 นาที',
    description: 'หยิบน้ำให้ผู้สั่งแล้วชวนกันยืดเหยียดแขนและขา 1 นาที',
    difficulty: 2,
    rewardXp: 60,
    commanderBonusXp: 25,
    category: 'ดูแลกัน',
  },

  // ===== ระดับท้าทาย (สำหรับผู้รับพลัง 280+) =====
  {
    id: 'cmd-h1',
    tier: 'heavy',
    title: 'วิดพื้นมาตรฐาน 15 ครั้ง',
    description: 'ลำตัวตรง เกร็งแกนกลาง ครบฟอร์มสวย ๆ 15 ครั้ง',
    difficulty: 4,
    rewardXp: 110,
    commanderBonusXp: 40,
    category: 'ส่วนบน',
  },
  {
    id: 'cmd-h2',
    tier: 'heavy',
    title: 'แพลงก์ (Plank) 60 วินาที',
    description: 'ห้ามก้นโด่ง ห้ามหลังแอ่น จนครบ 1 นาทีเต็ม',
    difficulty: 4,
    rewardXp: 120,
    commanderBonusXp: 45,
    category: 'แกนกลาง',
  },
  {
    id: 'cmd-h3',
    tier: 'heavy',
    title: 'Jump Squat 12 ครั้ง',
    description: 'สควอทแล้วกระโดดลงพื้นอย่างนุ่มนวล',
    difficulty: 5,
    rewardXp: 140,
    commanderBonusXp: 50,
    category: 'คาร์ดิโอ',
  },
  {
    id: 'cmd-h4',
    tier: 'heavy',
    title: 'เบอร์พี (Burpees) 8 ครั้ง',
    description: 'ครบทุกสเต็ป ยืน-ดันพื้น-กระโดด',
    difficulty: 5,
    rewardXp: 150,
    commanderBonusXp: 55,
    category: 'ทั้งตัว',
  },
  {
    id: 'cmd-h5',
    tier: 'heavy',
    title: 'Wall Sit (พิงกำแพง) 45 วินาที',
    description: 'ย่อเข่า 90 องศาพิงกำแพงค้างไว้ 45 วิ',
    difficulty: 4,
    rewardXp: 115,
    commanderBonusXp: 40,
    category: 'ขาก้น',
  },
]

export function getAllowedTierForPower(targetPower) {
  const safePower = Math.max(0, Number(targetPower) || 0)
  if (safePower >= 280) return 'heavy'
  if (safePower >= 120) return 'medium'
  return 'light'
}

export function getAllowedQuestsForPower(targetPower) {
  const tier = getAllowedTierForPower(targetPower)
  if (tier === 'light') {
    return COMMAND_QUEST_POOL.filter((q) => q.tier === 'light')
  }
  if (tier === 'medium') {
    return COMMAND_QUEST_POOL.filter((q) => q.tier === 'light' || q.tier === 'medium')
  }
  return COMMAND_QUEST_POOL
}

export function rollSafeCommands(targetPower, count = 3) {
  const pool = [...getAllowedQuestsForPower(targetPower)]
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, Math.min(count, pool.length))
}

export const CHALLENGE_DURATION_MS = 24 * 60 * 60 * 1000 // 24 ชั่วโมง (1 วัน)
export const MAX_NEGOTIATIONS_PER_DAY = 3

/**
 * ค่าปรับพลัง (POWER) เมื่อไม่ทำภารกิจภายใน 1 วัน — ยิ่งยากยิ่งเสียพลังมาก
 */
export function getPenaltyPowerForDifficulty(difficulty = 1) {
  const map = {
    1: 5,
    2: 8,
    3: 12,
    4: 18,
    5: 25,
  }
  return map[Math.min(5, Math.max(1, Math.round(Number(difficulty) || 1)))] || 5
}

/**
 * สุ่มภารกิจอื่นที่มีความยากใกล้เคียงกันสำหรับระบบ "ต่อรอง"
 */
export function rollNegotiatedCommand({
  targetPower,
  currentQuestId,
  currentDifficulty = 1,
}) {
  const allowed = getAllowedQuestsForPower(targetPower).filter(
    (q) => q.id !== currentQuestId,
  )
  if (allowed.length === 0) return null

  const exactMatch = allowed.filter(
    (q) => Math.abs((q.difficulty || 1) - currentDifficulty) === 0,
  )
  const closeMatch = allowed.filter(
    (q) => Math.abs((q.difficulty || 1) - currentDifficulty) <= 1,
  )
  const candidates =
    exactMatch.length > 0
      ? exactMatch
      : closeMatch.length > 0
        ? closeMatch
        : allowed

  const idx = Math.floor(Math.random() * candidates.length)
  return candidates[idx]
}

export function formatRemainingTime(msLeft) {
  const safeMs = Math.max(0, Number(msLeft) || 0)
  const totalSec = Math.floor(safeMs / 1000)
  const hours = Math.floor(totalSec / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
