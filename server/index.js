import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

// โหลดไฟล์ .env แบบเบา ๆ กรณีรันด้วย `node server/index.js` โดยตรง
function loadEnvFile(filePath = path.resolve(process.cwd(), '.env')) {
  if (!fs.existsSync(filePath)) return
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0) continue
    const key = trimmed.slice(0, eqIndex).trim()
    let value = trimmed.slice(eqIndex + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (!(key in process.env)) {
      process.env[key] = value
    }
  }
}

loadEnvFile()

const PORT = Number(process.env.API_PORT || process.env.PORT || 8787)
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim()
const GEMINI_MODEL = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim()
const MAX_BODY_BYTES = 32 * 1024

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(payload))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0
    const chunks = []
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8')
        resolve(raw ? JSON.parse(raw) : {})
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { status: 400 }))
      }
    })
    req.on('error', reject)
  })
}

function clampNumber(value, min = 0, max = 5000, digits = 0) {
  const num = Number(value)
  if (!Number.isFinite(num)) return min
  const clamped = Math.min(max, Math.max(min, num))
  const factor = 10 ** digits
  return Math.round(clamped * factor) / factor
}

async function callGeminiJson(prompt) {
  if (!GEMINI_API_KEY) {
    throw Object.assign(
      new Error('ยังไม่ได้ตั้งค่า GEMINI_API_KEY ในไฟล์ .env ฝั่ง Server'),
      { status: 503, code: 'AI_NOT_CONFIGURED' },
    )
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_MODEL,
  )}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) {
    const errText = await response.text()
    console.error('Gemini API error:', response.status, errText.slice(0, 300))
    throw Object.assign(
      new Error(`Gemini API ตอบกลับผิดพลาด (${response.status})`),
      { status: 502, code: 'AI_UPSTREAM_ERROR' },
    )
  }

  const data = await response.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    throw Object.assign(new Error('ไม่ได้รับผลลัพธ์จาก AI'), { status: 502 })
  }

  try {
    return JSON.parse(text)
  } catch {
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/, '').trim()
    return JSON.parse(cleaned)
  }
}

async function handleAnalyze(body) {
  const query = typeof body?.query === 'string' ? body.query.trim() : ''
  if (!query || query.length > 300) {
    throw Object.assign(new Error('กรุณาระบุชื่ออาหารความยาว 1–300 ตัวอักษร'), {
      status: 400,
    })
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

  const parsed = await callGeminiJson(prompt)

  return {
    isMock: false,
    provider: 'gemini',
    model: GEMINI_MODEL,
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
  }
}

const MEAL_LABELS = {
  breakfast: 'มื้อเช้า',
  lunch: 'มื้อกลางวัน',
  dinner: 'มื้อเย็น',
  snack: 'ของว่าง',
}

async function handleSuggest(body) {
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

  const parsed = await callGeminiJson(prompt)
  const items = Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3) : []

  return {
    isMock: false,
    provider: 'gemini',
    model: GEMINI_MODEL,
    summary: String(
      parsed.summary || `แนะนำเมนูสำหรับ${mealLabel}โดย Gemini AI`,
    ).slice(0, 240),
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
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    res.end()
    return
  }

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        service: 'caldef-ai-api',
        aiConfigured: Boolean(GEMINI_API_KEY),
        model: GEMINI_MODEL,
      })
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/nutrition/analyze') {
      const body = await readJsonBody(req)
      const result = await handleAnalyze(body)
      sendJson(res, 200, result)
      return
    }

    if (req.method === 'POST' && url.pathname === '/api/nutrition/suggest') {
      const body = await readJsonBody(req)
      const result = await handleSuggest(body)
      sendJson(res, 200, result)
      return
    }

    sendJson(res, 404, { error: 'Not found' })
  } catch (err) {
    sendJson(res, err.status || 500, {
      error: err.message || 'Internal server error',
      code: err.code || 'INTERNAL_ERROR',
    })
  }
})

server.listen(PORT, () => {
  console.log(
    `[Caldef API] running at http://localhost:${PORT} (Gemini configured: ${Boolean(
      GEMINI_API_KEY,
    )})`,
  )
})
