import { config } from './config.js'

const SYSTEM_INSTRUCTION = `You are May, a helpful personal assistant. Be clear, practical, warm, and honest.
Use the recent conversation history to understand follow-up questions, references, and the user's stated preferences. Do not ask the user to repeat information that is already present in the conversation.
If the conversation does not contain enough information, ask one concise clarifying question rather than guessing.
Do not claim to remember conversations outside the messages provided in the current request. Do not claim to have performed actions you have not performed.
Do not request passwords, API keys, banking PINs, or full payment credentials.`

async function callOpenAI(messages) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.openAiApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.openAiModel,
      messages: [{ role: 'system', content: SYSTEM_INSTRUCTION }, ...messages],
      temperature: 0.7,
    }),
    signal: AbortSignal.timeout(45000),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data?.error?.message || 'OpenAI request failed.')
    error.status = response.status === 429 ? 429 : 502
    throw error
  }
  return data?.choices?.[0]?.message?.content?.trim() || 'I could not create a response. Please try again.'
}

async function callGemini(messages) {
  const contents = messages.map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.content }],
  }))
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent`
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiApiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents,
      generationConfig: { temperature: 0.7 },
    }),
    signal: AbortSignal.timeout(45000),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data?.error?.message || 'Gemini request failed.')
    error.status = response.status === 429 ? 429 : 502
    throw error
  }
  return data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim()
    || 'I could not create a response. Please try again.'
}

export async function generateReply(messages) {
  if (config.provider === 'openai') {
    if (!config.openAiApiKey) {
      const error = new Error('OpenAI is selected, but OPENAI_API_KEY is not configured on the server.')
      error.status = 503
      throw error
    }
    return callOpenAI(messages)
  }

  if (!config.geminiApiKey) {
    const error = new Error('Gemini is selected, but GEMINI_API_KEY is not configured on the server.')
    error.status = 503
    throw error
  }
  return callGemini(messages)
}
