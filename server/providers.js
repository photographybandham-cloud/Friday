import { config } from './config.js'

const SYSTEM_INSTRUCTION = `You are May, a helpful personal assistant. Be clear, practical, warm, and honest.
Use the recent conversation history to understand follow-up questions, references, and the user's stated preferences. Do not ask the user to repeat information that is already present in the conversation.
If the conversation does not contain enough information, ask one concise clarifying question rather than guessing.
Do not claim to remember conversations outside the messages provided in the current request. Do not claim to have performed actions you have not performed.
Do not request passwords, API keys, banking PINs, or full payment credentials.`

const RETRYABLE_GEMINI_STATUSES = new Set([429, 500, 502, 503, 504])
const MAX_GEMINI_RETRIES = 1
const GEMINI_TIMEOUT_MS = 45000

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

function isRetryableNetworkError(error) {
  return error?.name === 'TimeoutError'
    || error?.name === 'AbortError'
    || error instanceof TypeError
}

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
    error.status = response.status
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
  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
    contents,
    generationConfig: { temperature: 0.7 },
  })

  for (let attempt = 0; attempt <= MAX_GEMINI_RETRIES; attempt += 1) {
    let response
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiApiKey },
        body: requestBody,
        signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      })
    } catch (cause) {
      if (!isRetryableNetworkError(cause) || attempt === MAX_GEMINI_RETRIES) {
        const error = new Error(
          cause?.name === 'TimeoutError' || cause?.name === 'AbortError'
            ? 'Gemini took too long to respond. Please try again in a moment.'
            : 'Could not connect to the Gemini API.',
        )
        error.status = cause?.name === 'TimeoutError' || cause?.name === 'AbortError' ? 504 : 502
        throw error
      }

      await wait(1000 * (attempt + 1))
      continue
    }

    const data = await response.json().catch(() => ({}))
    if (response.ok) {
      return data?.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('').trim()
        || 'I could not create a response. Please try again.'
    }

    const error = new Error(data?.error?.message || 'Gemini request failed.')
    error.status = response.status

    if (!RETRYABLE_GEMINI_STATUSES.has(response.status) || attempt === MAX_GEMINI_RETRIES) {
      throw error
    }

    // Retry temporary overload/rate-limit/server errors with a short backoff.
    await wait(1000 * (attempt + 1))
  }

  throw new Error('Gemini request failed after retries.')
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
