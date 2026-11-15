import test, { afterEach } from 'node:test'
import assert from 'node:assert/strict'

// Set test configuration before importing modules that read environment variables.
process.env.AI_PROVIDER = 'gemini'
process.env.GEMINI_API_KEY = 'unit-test-gemini-key'
process.env.GEMINI_MODEL = 'unit-test-model'
process.env.OPENAI_API_KEY = 'unit-test-openai-key'

const { config } = await import('../server/config.js')
const { generateReply } = await import('../server/providers.js')

const originalFetch = globalThis.fetch
const originalConfig = {
  provider: config.provider,
  geminiApiKey: config.geminiApiKey,
  geminiModel: config.geminiModel,
  openAiApiKey: config.openAiApiKey,
  openAiModel: config.openAiModel,
}

afterEach(() => {
  globalThis.fetch = originalFetch
  Object.assign(config, originalConfig)
})

test('Gemini success returns generated text and sends credentials in a header', async () => {
  let requestUrl = ''
  let requestOptions
  globalThis.fetch = async (url, options) => {
    requestUrl = String(url)
    requestOptions = options
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Hello from Gemini.' }] } }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  }

  const reply = await generateReply([{ role: 'user', content: 'Hello' }])

  assert.equal(reply, 'Hello from Gemini.')
  assert.match(requestUrl, /unit-test-model:generateContent$/)
  assert.equal(requestUrl.includes(originalConfig.geminiApiKey), false)
  assert.equal(requestOptions.headers['x-goog-api-key'], originalConfig.geminiApiKey)
  const body = JSON.parse(requestOptions.body)
  assert.equal(body.contents[0].role, 'user')
  assert.equal(body.contents[0].parts[0].text, 'Hello')
  assert.ok(body.systemInstruction.parts[0].text.includes('You are FRIDAY'))
  assert.equal(body.generationConfig.maxOutputTokens, 2048)
  assert.equal(body.generationConfig.thinkingConfig.thinkingLevel, 'minimal')
})

test('Gemini maps assistant messages to model role', async () => {
  globalThis.fetch = async (_url, options) => {
    const body = JSON.parse(options.body)
    assert.deepEqual(body.contents.map((item) => item.role), ['user', 'model', 'user'])
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Context understood.' }] } }],
    }), { status: 200 })
  }

  const reply = await generateReply([
    { role: 'user', content: 'My name is May.' },
    { role: 'assistant', content: 'Nice to meet you.' },
    { role: 'user', content: 'What did I say?' },
  ])

  assert.equal(reply, 'Context understood.')
})

test('Gemini non-retryable HTTP errors preserve their status', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    return new Response(JSON.stringify({
      error: { message: 'Invalid model for this API key.' },
    }), { status: 400 })
  }

  await assert.rejects(
    generateReply([{ role: 'user', content: 'Hello' }]),
    (error) => error.status === 400 && error.message === 'Invalid model for this API key.',
  )
  assert.equal(calls, 1)
})

test('Gemini provider fails clearly when its API key is missing', async () => {
  config.provider = 'gemini'
  config.geminiApiKey = ''

  await assert.rejects(
    generateReply([{ role: 'user', content: 'Hello' }]),
    (error) => error.status === 503 && error.message.includes('GEMINI_API_KEY'),
  )
})

test('OpenAI success returns the assistant message', async () => {
  config.provider = 'openai'
  globalThis.fetch = async (url, options) => {
    assert.equal(String(url), 'https://api.openai.com/v1/chat/completions')
    assert.equal(options.headers.Authorization, `Bearer ${originalConfig.openAiApiKey}`)
    return new Response(JSON.stringify({
      choices: [{ message: { content: 'Hello from OpenAI.' } }],
    }), { status: 200 })
  }

  const reply = await generateReply([{ role: 'user', content: 'Hello' }])
  assert.equal(reply, 'Hello from OpenAI.')
})

test('Gemini missing model errors preserve HTTP 404 for actionable server guidance', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    return new Response(JSON.stringify({
      error: { message: 'Model not found for this API key.' },
    }), { status: 404 })
  }

  await assert.rejects(
    generateReply([{ role: 'user', content: 'Hello' }]),
    (error) => error.status === 404 && error.message === 'Model not found for this API key.',
  )
  assert.equal(calls, 1)
})

test('OpenAI provider errors preserve HTTP status and provider message', async () => {
  config.provider = 'openai'
  globalThis.fetch = async () => new Response(JSON.stringify({
    error: { message: 'Invalid API key.' },
  }), { status: 401 })

  await assert.rejects(
    generateReply([{ role: 'user', content: 'Hello' }]),
    (error) => error.status === 401 && error.message === 'Invalid API key.',
  )
})


test('Gemini client timeout returns 504 without starting another long retry', async () => {
  let calls = 0
  globalThis.fetch = async () => {
    calls += 1
    const error = new Error('Request timed out')
    error.name = 'TimeoutError'
    throw error
  }

  await assert.rejects(
    generateReply([{ role: 'user', content: 'Hello' }]),
    (error) => error.status === 504
      && error.message.includes('90 seconds')
      && error.provider === 'gemini'
      && error.model === originalConfig.geminiModel
      && error.causeName === 'TimeoutError',
  )
  assert.equal(calls, 1)
})
