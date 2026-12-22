import { callGeminiJson, clampNumber } from '../_gemini.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const query = typeof body?.query === 'string' ? body.query.trim() : ''
    if (!query || query.length > 300) {
      return res.status(400).json({ error: 'กรุณาระบุชื่ออาหารความยาว 1–300 ตัวอักษร' })
    }

    const prompt = `คุณเป็นนักโภชนาการผู้เชี่ยวชาญด้านอาหารไทยและเมนูร้านดังในไทย (เช่น โจนส์สลัด/Jones' Salad, โอ้กะจู๋, 7-Eleven, แรป, สลัด, ข้าวแกง)
วิเคราะห์พลังงานและสารอาหารทั้งหมดรวมกันของเมนูต่อไปนี้:
"${query}"
หมายเหตุ: ถ้ามีชื่อร้านหรือเมนูประกอบหลายอย่าง (เช่น แรปลาบอกไก่ โจนส์สลัด) ให้ประเมินรวมทุกส่วน (เช่น แผ่นแรป + ไส้ลาบอกไก่ + ผัก/ซอส) และคงชื่อเมนูเต็มไว้ใน field "name"

ตอบกลับเป็น JSON เท่านั้นตามโครงสร้างนี้ (ห้ามมีข้อความอื่น):
{
  "name": "ชื่อเมนูสรุปภาษาไทย",
  "serving": "ปริมาณที่ประเมิน เช่น 1 จาน",
  "calories": 0,
  "protein": 0,
  "carbs": 0,
  "fat": 0,
  "confidence": "high | medium | low",
  "note": "คำอธิบายสั้นๆ 1 ประโยคเกี่ยวกับวิธีประเมินหรือสมมติฐาน"
}`

    const { parsed, model } = await callGeminiJson(prompt)

    return res.status(200).json({
      isMock: false,
      provider: 'gemini',
      model,
      name: String(parsed.name || query).slice(0, 120),
      serving: String(parsed.serving || '1 ที่').slice(0, 60),
      calories: clampNumber(parsed.calories, 0, 4000, 0),
      protein: clampNumber(parsed.protein, 0, 300, 1),
      carbs: clampNumber(parsed.carbs, 0, 500, 1),
      fat: clampNumber(parsed.fat, 0, 300, 1),
      confidence: ['high', 'medium', 'low'].includes(parsed.confidence)
        ? parsed.confidence
        : 'medium',
      note: String(parsed.note || 'วิเคราะห์โดย Gemini AI').slice(0, 240),
    })
  } catch (err) {
    return res.status(err.status || 500).json({
      error: err.message || 'Internal server error',
      code: err.code || 'INTERNAL_ERROR',
    })
  }
}
