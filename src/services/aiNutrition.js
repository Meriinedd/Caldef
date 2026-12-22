import { THAI_FOOD_DATABASE } from '../data/thaiFoods'
import { round1 } from '../utils/nutrition'
import { getFoodEmoji } from '../utils/foodVisuals'
import { lookupCachedFood, saveCachedFood } from './foodCache'

/**
 * AI Nutrition Service (Live Backend API + Automatic Mock Fallback)
 *
 * ความปลอดภัย:
 * - ห้ามใส่ GEMINI_API_KEY ลงในโค้ดฝั่ง Frontend หรือตัวแปรที่ขึ้นต้นด้วย VITE_
 * - Frontend เรียกผ่าน Backend proxy (/api/nutrition/*) เท่านั้น
 * - หากยังไม่ได้เปิด Backend API หรือยังไม่ได้ใส่ GEMINI_API_KEY ระบบจะสลับไปใช้ Mock อัตโนมัติ
 */

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const KEYWORD_RULES = [
  { keywords: ['แรป', 'แร็ป', 'wrap', 'ตอร์ติญ่า'], serving: '1 แผ่น', calories: 165, protein: 5, carbs: 26, fat: 4.5, label: 'แผ่นแรป' },
  { keywords: ['โจนสลัด', 'โจนส์สลัด', 'jones salad', 'โจนส์', 'โอ้กะจู๋'], serving: '1 ที่', calories: 95, protein: 4, carbs: 8, fat: 5.5, label: 'ผัก/ซอสสไตล์ร้านสลัด' },
  { keywords: ['ลาบอกไก่', 'ลาบไก่'], serving: '1 ที่', calories: 195, protein: 30, carbs: 10, fat: 4, label: 'ลาบอกไก่' },
  { keywords: ['ไข่ต้ม', 'ไข่ลวก'], serving: '1 ฟอง', calories: 72, protein: 6.3, carbs: 0.6, fat: 5 },
  { keywords: ['ไข่ดาว'], serving: '1 ฟอง', calories: 110, protein: 6.2, carbs: 0.6, fat: 9 },
  { keywords: ['ไข่เจียว'], serving: '1 ฟอง', calories: 155, protein: 6.5, carbs: 1, fat: 14 },
  { keywords: ['อกไก่'], serving: '100 กรัม', calories: 160, protein: 29, carbs: 0, fat: 3.6 },
  { keywords: ['ข้าวสวย', 'ข้าวเปล่า'], serving: '1 ทัพพี', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { keywords: ['ข้าวกล้อง', 'ไรซ์เบอร์รี่'], serving: '1 ทัพพี', calories: 140, protein: 3.2, carbs: 29, fat: 0.9 },
  { keywords: ['เวย์', 'whey', 'โปรตีนเชค'], serving: '1 สกู๊ป', calories: 120, protein: 25, carbs: 2, fat: 1 },
  { keywords: ['กล้วย'], serving: '1 ลูก', calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { keywords: ['ชานม', 'ชาไข่มุก'], serving: '1 แก้ว', calories: 320, protein: 3, carbs: 56, fat: 9 },
  { keywords: ['กาแฟดำ', 'อเมริกาโน่'], serving: '1 แก้ว', calories: 15, protein: 0, carbs: 3, fat: 0 },
  { keywords: ['ลาเต้'], serving: '1 แก้ว', calories: 150, protein: 6, carbs: 18, fat: 5.5 },
  { keywords: ['สลัดผัก', 'ผักสลัด'], serving: '1 ที่', calories: 90, protein: 3, carbs: 9, fat: 4.5 },
  { keywords: ['สลัด'], serving: '1 จาน', calories: 180, protein: 8, carbs: 14, fat: 10 },
  { keywords: ['ก๋วยเตี๋ยว'], serving: '1 ชาม', calories: 380, protein: 21, carbs: 46, fat: 12 },
  { keywords: ['กะเพรา'], serving: '1 จาน', calories: 560, protein: 28, carbs: 56, fat: 24 },
  { keywords: ['แซลมอน'], serving: '120 กรัม', calories: 245, protein: 25, carbs: 0, fat: 16 },
  { keywords: ['หมูกรอบ'], serving: '100 กรัม', calories: 420, protein: 19, carbs: 4, fat: 36 },
  { keywords: ['ทูน่า'], serving: '100 กรัม', calories: 130, protein: 28, carbs: 0, fat: 1.5 },
  { keywords: ['อะโวคาโด'], serving: 'ครึ่งลูก', calories: 120, protein: 1.5, carbs: 6, fat: 11 },
  { keywords: ['โยเกิร์ต'], serving: '1 ถ้วย', calories: 125, protein: 12, carbs: 7, fat: 4.5 },
  { keywords: ['ขนมปัง'], serving: '1 แผ่น', calories: 85, protein: 3, carbs: 15, fat: 1.2 },
  { keywords: ['แซนวิช', 'แซนด์วิช'], serving: '1 ชิ้น', calories: 270, protein: 12, carbs: 32, fat: 10 },
]

function extractQuantity(text) {
  const match = text.match(/(\d+(?:\.\d+)?)\s*(ฟอง|ลูก|ทัพพี|จาน|ชาม|แก้ว|ไม้|แผ่น|สกู๊ป|ถ้วย|ชิ้น|กล่อง)?/)
  if (!match) return 1
  const value = Number(match[1])
  if (!Number.isFinite(value) || value <= 0) return 1
  return Math.min(value, 10)
}

function estimateFromTextMock(rawText, fallbackReason) {
  const text = rawText.trim()
  const lower = text.toLowerCase()
  const reasonSuffix = fallbackReason ? ` (${fallbackReason})` : ''

  // 1) จับคู่ตรงกับฐานข้อมูลเฉพาะกรณีชื่อใกล้เคียงกันจริง ๆ (กันกรณีพิมพ์ "แรปลาบอกไก่โจนสลัด" แล้วถูกตัดเหลือแค่ "ลาบอกไก่")
  const exactDbMatch = THAI_FOOD_DATABASE.find((food) => {
    const fLower = food.name.toLowerCase()
    if (fLower === lower) return true
    if (lower.includes(fLower) && lower.length <= fLower.length + 6) return true
    if (fLower.includes(lower) && fLower.length <= lower.length + 6) return true
    return false
  })

  if (exactDbMatch) {
    const hasCustomQty = /([2-9]|\d{2,})/.test(text)
    const qty = hasCustomQty ? extractQuantity(text) : 1
    return {
      isMock: true,
      provider: 'mock',
      name: qty > 1 ? `${exactDbMatch.name} (×${qty})` : exactDbMatch.name,
      serving: qty > 1 ? `${qty} × ${exactDbMatch.serving}` : exactDbMatch.serving,
      calories: Math.round(exactDbMatch.calories * qty),
      protein: round1(exactDbMatch.protein * qty),
      carbs: round1(exactDbMatch.carbs * qty),
      fat: round1(exactDbMatch.fat * qty),
      confidence: 'high',
      note: `ประเมินจากฐานข้อมูลตัวอย่าง${reasonSuffix}`,
    }
  }

  // 2) แยกชิ้นส่วนหรือสแกนคีย์เวิร์ดทั้งหมดในประโยค (รองรับข้อความพิมพ์ติดกันโดยไม่เว้นวรรค เช่น "แรปลาบอกไก่โจนสลัด")
  const matchedRules = []
  let workingText = lower
  const sortedRules = [...KEYWORD_RULES].sort(
    (a, b) =>
      Math.max(...b.keywords.map((k) => k.length)) -
      Math.max(...a.keywords.map((k) => k.length)),
  )

  for (const rule of sortedRules) {
    const hit = rule.keywords.find((kw) => workingText.includes(kw))
    if (!hit) continue
    // กันไม่ให้ "อกไก่" นับซ้ำกับ "ลาบอกไก่" หรือ "สลัด" นับซ้ำกับ "โจนสลัด"
    workingText = workingText.replaceAll(hit, ' ')
    matchedRules.push({ rule, hit })
  }

  if (matchedRules.length > 0) {
    let total = { calories: 0, protein: 0, carbs: 0, fat: 0 }
    const partsLabel = []

    const segments = text.split(/[+,]|และ|\s+กับ\s+/).map((p) => p.trim()).filter(Boolean)
    for (const { rule, hit } of matchedRules) {
      const seg = segments.find((s) => s.toLowerCase().includes(hit)) || ''
      const qty = seg ? extractQuantity(seg.toLowerCase()) : 1
      total.calories += rule.calories * qty
      total.protein += rule.protein * qty
      total.carbs += rule.carbs * qty
      total.fat += rule.fat * qty
      partsLabel.push(qty > 1 ? `${rule.label || hit}×${qty}` : rule.label || hit)
    }

    return {
      isMock: true,
      provider: 'mock',
      name: text,
      serving: '1 มื้อ (ประเมินรวม)',
      calories: Math.round(total.calories),
      protein: round1(total.protein),
      carbs: round1(total.carbs),
      fat: round1(total.fat),
      confidence: matchedRules.length >= 2 ? 'medium' : 'low',
      note: `รวมส่วนประกอบ: ${partsLabel.join(' + ')}${reasonSuffix}`,
    }
  }

  return {
    isMock: true,
    provider: 'mock',
    name: text,
    serving: '1 ที่',
    calories: 320,
    protein: 15,
    carbs: 38,
    fat: 12,
    confidence: 'low',
    note: `ค่าประมาณเบื้องต้นในโหมดจำลอง${reasonSuffix}`,
  }
}

function suggestMealsMock({ remainingCalories, remainingProtein, mealType }, fallbackReason) {
  const calBudget = Math.max(120, Math.round(remainingCalories))
  const wantHighProtein = remainingProtein >= 20

  const mealPreferredCategories = {
    breakfast: ['breakfast', 'protein', 'healthy'],
    lunch: ['main', 'protein', 'healthy'],
    dinner: ['healthy', 'protein', 'main'],
    snack: ['snack', 'protein', 'drink'],
  }

  const preferred = mealPreferredCategories[mealType] || ['main', 'protein', 'healthy']

  const ranked = THAI_FOOD_DATABASE.filter((food) => food.calories <= calBudget + 60)
    .map((food) => {
      let score = 0
      if (preferred.includes(food.category)) score += 30
      if (food.calories <= calBudget) score += 20
      const calDiff = Math.abs(food.calories - Math.min(calBudget, mealType === 'snack' ? 200 : 480))
      score += Math.max(0, 25 - calDiff / 20)
      if (wantHighProtein) {
        score += (food.protein / Math.max(food.calories, 1)) * 250
      }
      const reason =
        wantHighProtein && food.protein >= 20
          ? `โปรตีนสูง ${food.protein}g ช่วยปิดเป้าโปรตีนได้ไว`
          : food.calories <= calBudget
            ? 'แคลอรี่พอดีกับโควต้าคงเหลือวันนี้'
            : 'ใกล้เคียงแคลอรี่คงเหลือ ปรับปริมาณลดลงเล็กน้อยได้'

      return { ...food, score, reason }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)

  return {
    isMock: true,
    provider: 'mock',
    summary: `${
      remainingCalories <= 0
        ? 'วันนี้ครบเป้าแคลอรี่แล้ว แนะนำเมนูเบา ๆ โปรตีนสูงหากยังหิวอยู่'
        : `มีโควต้าเหลือ ${Math.round(remainingCalories)} kcal • โปรตีนอีก ${round1(Math.max(0, remainingProtein))}g`
    }${fallbackReason ? ` (${fallbackReason})` : ''}`,
    suggestions: ranked,
  }
}

async function postJson(endpoint, body) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12000)

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    })

    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      const err = new Error(data.error || `API Error (${response.status})`)
      err.code = data.code
      err.status = response.status
      throw err
    }
    return data
  } finally {
    clearTimeout(timeout)
  }
}

export async function checkAiBackendHealth() {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 2500)
    const response = await fetch(`${API_BASE}/api/health`, {
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!response.ok) return { online: false, aiConfigured: false }
    const data = await response.json()
    return {
      online: Boolean(data.ok),
      aiConfigured: Boolean(data.aiConfigured),
      model: data.model,
    }
  } catch {
    return { online: false, aiConfigured: false }
  }
}

export async function analyzeFoodWithAI(query, options = {}) {
  const { forceRefresh = false } = options
  const cleanQuery = (query || '').trim()
  if (!cleanQuery) {
    throw new Error('กรุณาพิมพ์ชื่ออาหารหรือรายละเอียดมื้ออาหารก่อนวิเคราะห์')
  }

  // 1) ค้นหาจากฐานข้อมูลแคชก่อน (ประหยัด API และตอบกลับทันที)
  if (!forceRefresh) {
    const cached = await lookupCachedFood(cleanQuery)
    if (cached) {
      return {
        ...cached,
        isMock: cached.provider === 'mock',
        fromCache: true,
        note: `ดึงจากฐานข้อมูลที่บันทึกไว้แล้ว (ไม่ต้องเรียก AI ซ้ำ) • ${cached.note || ''}`.replace(/\s*•\s*$/, ''),
      }
    }
  }

  // 2) ยังไม่เคยบันทึก → ให้ AI จริงรีเสิร์ช หรือใช้ Mock fallback
  let result
  try {
    const live = await postJson('/api/nutrition/analyze', { query: cleanQuery })
    result = {
      ...live,
      emoji: live.emoji || getFoodEmoji(live.name || cleanQuery),
      fromCache: false,
    }
  } catch (err) {
    await delay(250)
    const reason =
      err.code === 'AI_NOT_CONFIGURED'
        ? 'ยังไม่ได้ใส่ GEMINI_API_KEY ฝั่ง Server'
        : 'ใช้โหมดจำลองชั่วคราว เพราะยังไม่ต่อ Backend API'
    const mocked = estimateFromTextMock(cleanQuery, reason)
    result = {
      ...mocked,
      emoji: getFoodEmoji(mocked.name || cleanQuery),
      fromCache: false,
    }
  }

  // 3) บันทึกไว้ในฐานข้อมูลแคชอัตโนมัติ (localStorage + Firestore ถ้าเป็น Gemini Live)
  await saveCachedFood(cleanQuery, result)
  return result
}

export async function suggestMealsForRemaining({
  remainingCalories,
  remainingProtein,
  mealType = 'dinner',
}) {
  try {
    return await postJson('/api/nutrition/suggest', {
      remainingCalories,
      remainingProtein,
      mealType,
    })
  } catch (err) {
    await delay(250)
    const reason =
      err.code === 'AI_NOT_CONFIGURED'
        ? 'ยังไม่ได้ใส่ GEMINI_API_KEY ฝั่ง Server'
        : 'โหมดจำลองชั่วคราว'
    return suggestMealsMock({ remainingCalories, remainingProtein, mealType }, reason)
  }
}
