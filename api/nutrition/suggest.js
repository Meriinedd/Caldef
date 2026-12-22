import { callGeminiJson, clampNumber } from '../_gemini.js'

const MEAL_LABELS = {
  breakfast: 'มื้อเช้า',
  lunch: 'มื้อกลางวัน',
  dinner: 'มื้อเย็น',
  snack: 'ของว่าง',
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const remainingCalories = clampNumber(body?.remainingCalories, -2000, 5000, 0)
    const remainingProtein = clampNumber(body?.remainingProtein, -200, 400, 1)
    const mealType = MEAL_LABELS[body?.mealType] ? body.mealType : 'dinner'
    const mealLabel = MEAL_LABELS[mealType]

    const prompt = `คุณเป็นนักโภชนาการ แนะนำเมนูอาหารไทยที่หาทานได้จริงจำนวน 3 เมนูสำหรับ "${mealLabel}"
เงื่อนไขของผู้ใช้:
- แคลอรี่คงเหลือวันนี้: ${remainingCalories} kcal
- โปรตีนคงเหลือที่ควรทานเพิ่ม: ${Math.max(0, remainingProtein)} กรัม

ตอบกลับเป็น JSON เท่านั้นตามโครงสร้างนี้:
{
  "summary": "สรุปคำแนะนำสั้นๆ 1 ประโยค",
  "suggestions": [
    {
      "name": "ชื่อเมนูภาษาไทย",
      "serving": "ปริมาณ เช่น 1 จาน",
      "calories": 0,
      "protein": 0,
      "carbs": 0,
      "fat": 0,
      "reason": "เหตุผลสั้นๆ ว่าเหมาะกับเป้าที่เหลืออย่างไร"
    }
  ]
}`

    const { parsed, model } = await callGeminiJson(prompt)
    const items = Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : []

    return res.status(200).json({
      isMock: false,
      provider: 'gemini',
      model,
      summary: String(parsed.summary || `แนะนำเมนูสำหรับ${mealLabel}โดย Gemini AI`).slice(0, 240),
      suggestions: items.map((item, idx) => ({
        id: `ai_${Date.now()}_${idx}`,
        name: String(item.name || 'เมนูแนะนำ').slice(0, 120),
        serving: String(item.serving || '1 ที่').slice(0, 60),
        calories: clampNumber(item.calories, 0, 2500, 0),
        protein: clampNumber(item.protein, 0, 200, 1),
        carbs: clampNumber(item.carbs, 0, 300, 1),
        fat: clampNumber(item.fat, 0, 150, 1),
        reason: String(item.reason || 'เหมาะกับเป้าหมายแคลอรี่คงเหลือ').slice(0, 180),
      })),
    })
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
      code: err.code || 'INTERNAL_ERROR',
    })
  }
}
