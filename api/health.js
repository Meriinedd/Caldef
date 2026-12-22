import { getGeminiConfig } from './_gemini.js'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }
  const { apiKey, model } = getGeminiConfig()
  return res.status(200).json({
    ok: true,
    service: 'caldift-ai-api',
    aiConfigured: Boolean(apiKey),
    model,
  })
}
