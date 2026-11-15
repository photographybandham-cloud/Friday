import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const MAX_TEXT_LENGTH = 2500
const PIPER_TIMEOUT_MS = 45000
const HIMA_TIMEOUT_MS = 120000

const HIMA_HELPER = fileURLToPath(new URL('./hima_tts.py', import.meta.url))

function getSpeechConfig(language) {
  if (language === 'en') {
    return {
      command: process.env.PIPER_COMMAND?.trim(),
      model: process.env.PIPER_EN_MODEL?.trim(),
      args: (outputPath) => [
        '--model',
        process.env.PIPER_EN_MODEL.trim(),
        '--output_file',
        outputPath,
      ],
      timeout: PIPER_TIMEOUT_MS,
      engine: 'Piper',
    }
  }

  if (language === 'te') {
    return {
      command: process.env.HIMATTS_COMMAND?.trim(),
      model: process.env.HIMATTS_MODEL_DIR?.trim(),
      args: (outputPath) => [
        HIMA_HELPER,
        process.env.HIMATTS_MODEL_DIR.trim(),
        outputPath,
      ],
      timeout: HIMA_TIMEOUT_MS,
      engine: 'Hima',
    }
  }

  return null
}

export function isPiperConfigured(language) {
  const config = getSpeechConfig(language)
  return Boolean(config?.command && config.model)
}

export async function synthesizeSpeech(text, language) {
  const config = getSpeechConfig(language)

  if (!config) {
    throw Object.assign(new Error('Unsupported speech language.'), {
      code: 'UNSUPPORTED_LANGUAGE',
    })
  }

  if (!isPiperConfigured(language)) {
    throw Object.assign(new Error('Local speech engine is not configured.'), {
      code: 'TTS_NOT_CONFIGURED',
    })
  }

  if (text.length > MAX_TEXT_LENGTH) {
    throw Object.assign(new Error('Speech text is too long.'), {
      code: 'TEXT_TOO_LONG',
    })
  }

  const directory = await mkdtemp(path.join(tmpdir(), 'friday-tts-'))
  const outputPath = path.join(directory, 'speech.wav')

  try {
    await new Promise((resolve, reject) => {
      const child = spawn(config.command, config.args(outputPath), {
        windowsHide: true,
        stdio: ['pipe', 'ignore', 'pipe'],
        env: {
          ...process.env,
          ...(language === 'te' ? { PYTHONUTF8: '1' } : {}),
        },
      })

      let stderr = ''
      let settled = false

      const timer = setTimeout(() => {
        if (settled) return
        settled = true
        child.kill()
        reject(
          Object.assign(new Error(`${config.engine} speech generation timed out.`), {
            code: 'TTS_TIMEOUT',
          }),
        )
      }, config.timeout)

      child.stderr.on('data', (chunk) => {
        if (stderr.length < 2000) stderr += chunk.toString()
      })

      child.on('error', (error) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(
          Object.assign(new Error(`${config.engine} could not be started.`), {
            code: 'TTS_START_FAILED',
            cause: error,
          }),
        )
      })

      child.on('close', (code) => {
        if (settled) return
        settled = true
        clearTimeout(timer)

        if (code === 0) resolve()
        else {
          reject(
            Object.assign(new Error(`${config.engine} speech generation failed.`), {
              code: 'TTS_FAILED',
              detail: stderr.slice(0, 500),
            }),
          )
        }
      })

      child.stdin.on('error', () => {})
      child.stdin.end(text, 'utf8')
    })

    return await readFile(outputPath)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
