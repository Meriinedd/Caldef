export function getGeminiConfig() {
  return {
    apiKey: (process.env.GEMINI_API_KEY || '').trim(),
    model: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  }
}

export function clampNumber(value, min = 0, max = 5000, digits = 0) {
  const num = Number(value)
  if (!Number.isFinite(num)) return min
  const clamped = Math.min(max, Math.max(min, num))
  const factor = 10 ** digits
  return Math.round(clamped * factor) / factor
}

export async function callGeminiJson(prompt) {
  const { apiKey, model } = getGeminiConfig()
  if (!apiKey) {
    throw Object.assign(
      new Error('ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Environment Variables ของ Vercel'),
      { status: 503, code: 'AI_NOT_CONFIGURED' },
    )
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`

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
    return { parsed: JSON.parse(text), model }
  } catch {
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/, '').trim()
    return { parsed: JSON.parse(cleaned), model }
  }
}
