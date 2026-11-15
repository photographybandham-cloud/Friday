import 'dotenv/config'

const apiKey = process.env.GEMINI_API_KEY
const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'

if (!apiKey) {
  console.error('GEMINI_API_KEY is missing from the root .env file.')
  process.exit(1)
}

const startedAt = Date.now()
const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`

try {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: 'Reply with exactly MAY_OK.' }] }],
      generationConfig: { maxOutputTokens: 16, temperature: 0 },
    }),
    signal: AbortSignal.timeout(30000),
  })

  const data = await response.json().catch(() => ({}))
  console.log(JSON.stringify({
    node: process.version,
    model,
    httpStatus: response.status,
    elapsedMs: Date.now() - startedAt,
    ok: response.ok,
    replyReceived: Boolean(data?.candidates?.[0]?.content?.parts?.some((part) => typeof part.text === 'string' && part.text.length > 0)),
    finishReason: data?.candidates?.[0]?.finishReason || null,
    candidateCount: data?.candidates?.length || 0,
    replyLength: data?.candidates?.[0]?.content?.parts?.reduce((total, part) => total + (part.text?.length || 0), 0) || 0,
    usage: data?.usageMetadata ? {
      promptTokenCount: data.usageMetadata.promptTokenCount ?? null,
      candidatesTokenCount: data.usageMetadata.candidatesTokenCount ?? null,
      thoughtsTokenCount: data.usageMetadata.thoughtsTokenCount ?? null,
      totalTokenCount: data.usageMetadata.totalTokenCount ?? null,
    } : null,
    providerError: data?.error?.message || null,
  }, null, 2))

  if (!response.ok) process.exitCode = 1
} catch (error) {
  console.error(JSON.stringify({
    node: process.version,
    model,
    elapsedMs: Date.now() - startedAt,
    errorName: error?.name || 'unknown',
    errorMessage: error?.message || 'Unknown request failure',
    causeCode: error?.cause?.code || error?.code || null,
  }, null, 2))
  process.exitCode = 1
}
