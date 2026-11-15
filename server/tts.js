import { spawn } from 'node:child_process'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'

const MAX_TEXT_LENGTH = 2500
const TIMEOUT_MS = 45000

function getVoiceModel(language) {
  const model = language === 'te' ? process.env.PIPER_TE_MODEL : process.env.PIPER_EN_MODEL
  return model?.trim() || ''
}

export function isPiperConfigured(language) {
  return Boolean(process.env.PIPER_COMMAND?.trim() && getVoiceModel(language))
}

export async function synthesizeSpeech(text, language) {
  if (!['en', 'te'].includes(language)) {
    throw Object.assign(new Error('Unsupported speech language.'), { code: 'UNSUPPORTED_LANGUAGE' })
  }
  const command = process.env.PIPER_COMMAND?.trim()
  const model = getVoiceModel(language)
  if (!command || !model) {
    throw Object.assign(new Error('Local Piper voice is not configured.'), { code: 'PIPER_NOT_CONFIGURED' })
  }
  if (text.length > MAX_TEXT_LENGTH) {
    throw Object.assign(new Error('Speech text is too long.'), { code: 'TEXT_TOO_LONG' })
  }

  const directory = await mkdtemp(path.join(tmpdir(), 'friday-tts-'))
  const outputPath = path.join(directory, 'speech.wav')
  try {
    await new Promise((resolve, reject) => {
      const child = spawn(command, ['--model', model, '--output_file', outputPath], {
        windowsHide: true,
        stdio: ['pipe', 'ignore', 'pipe'],
      })
      let stderr = ''
      let settled = false
      const timer = setTimeout(() => {
        if (!settled) {
          child.kill()
          settled = true
          reject(Object.assign(new Error('Local speech generation timed out.'), { code: 'PIPER_TIMEOUT' }))
        }
      }, TIMEOUT_MS)
      child.stderr.on('data', (chunk) => {
        if (stderr.length < 2000) stderr += chunk.toString()
      })
      child.on('error', (error) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        reject(Object.assign(new Error('Piper could not be started. Check PIPER_COMMAND.'), { code: 'PIPER_START_FAILED', cause: error }))
      })
      child.on('close', (code) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        if (code === 0) resolve()
        else reject(Object.assign(new Error('Piper speech generation failed.'), { code: 'PIPER_FAILED', detail: stderr.slice(0, 500) }))
      })
      child.stdin.on('error', () => {})
      child.stdin.end(text)
    })
    return await readFile(outputPath)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
