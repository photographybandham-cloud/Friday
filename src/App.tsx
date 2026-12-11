import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  Activity,
  AudioLines,
  BrainCircuit,
  BriefcaseBusiness,
  ChevronRight,
  Clock3,
  Compass,
  Cpu,
  Image as ImageIcon,
  LockKeyhole,
  LogOut,
  Mic,
  MicOff,
  Orbit,
  Plus,
  Radar,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Wallet,
  Zap,
} from 'lucide-react'

const modules = [
  { name: 'Personal Finance', description: 'Plan, track and build better money habits.', Icon: Wallet, code: 'FIN-01', state: 'READY' },
  { name: 'Career & Work', description: 'Organise tasks, skills and career goals.', Icon: BriefcaseBusiness, code: 'WRK-02', state: 'READY' },
  { name: 'Photography Growth', description: 'Ideas, content planning and client outreach.', Icon: ImageIcon, code: 'VIS-03', state: 'READY' },
  { name: 'Daily Planning', description: 'Turn priorities into a manageable day.', Icon: Compass, code: 'DAY-04', state: 'READY' },
  { name: 'Research Lab', description: 'Collect ideas and structure your next steps.', Icon: BrainCircuit, code: 'RND-05', state: 'READY' },
] as const

type Message = { role: 'user' | 'assistant'; content: string }
type PersonalMemory = { id: string; title: string; content: string; category: string; createdAt: string; updatedAt: string }
type SavedConversation = { id: string; title: string | null; createdAt: string; updatedAt: string; messageCount?: number }
type User = { id: string; email: string; nickname?: string | null; createdAt?: string }
type ApiStatus = 'checking' | 'connected' | 'key-missing' | 'offline'
type AgentActivity = { id: string; name: string; specialty: string; status: 'queued' | 'working' | 'completed' | 'failed' | 'ready'; error?: string }

function getOperatorName(user: User) {
  return user.nickname?.trim() || 'Operator'
}

function getTimeSalutation() {
  const hour = new Date().getHours()
  return hour >= 5 && hour < 12
    ? 'Good morning'
    : hour >= 12 && hour < 17
      ? 'Good afternoon'
      : hour >= 17 && hour < 21
        ? 'Good evening'
        : 'Good night'
}

function createGreeting(user: User) {
  return `${getTimeSalutation()}, ${getOperatorName(user)}. FRIDAY is online and ready to assist you. What would you like to work on?`
}

function createRefreshGreeting(user: User) {
  return `${getTimeSalutation()}, ${getOperatorName(user)}. The refresh is complete, and all systems are ready. We can now start fresh and continue working on your plans. What shall we focus on today?`
}

type SpeechRecognitionResultLike = { transcript: string; isFinal?: boolean }
type SpeechRecognitionEventLike = { results: ArrayLike<ArrayLike<SpeechRecognitionResultLike>>; resultIndex?: number }
type SpeechRecognitionErrorLike = { error: string }
type SpeechRecognitionLike = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onstart: (() => void) | null
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

const welcomeMessage: Message = {
  role: 'assistant',
  content: "Hello. I'm FRIDAY, your personal intelligence system. All core interfaces are standing by. What shall we work on?",
}

type HologramState = 'idle' | 'listening' | 'thinking' | 'speaking'

function HologramCore({ compact = false, state = 'idle' }: { compact?: boolean; state?: HologramState }) {
  return (
    <div
      className={`energy-avatar${compact ? ' energy-avatar-compact' : ''} energy-${state}`}
      role="img"
      aria-label={`FRIDAY abstract energy avatar, ${state}`}
    >
      <div className="energy-aura" />
      <div className="energy-halo halo-one" />
      <div className="energy-halo halo-two" />
      <div className="energy-halo halo-three" />
      <div className="energy-ribbon ribbon-one" />
      <div className="energy-ribbon ribbon-two" />
      <div className="energy-ribbon ribbon-three" />
      <div className="energy-ribbon ribbon-four" />
      <div className="energy-orbit orbit-one"><i /><i /><i /></div>
      <div className="energy-orbit orbit-two"><i /><i /></div>
      <div className="energy-orbit orbit-three"><i /></div>
      <div className="energy-core">
        <span className="energy-core-inner" />
        <Sparkles size={compact ? 19 : 27} strokeWidth={1.1} />
        <span className="energy-core-label">FRIDAY</span>
      </div>
      <div className="energy-particle energy-particle-one" />
      <div className="energy-particle energy-particle-two" />
      <div className="energy-particle energy-particle-three" />
      <div className="energy-particle energy-particle-four" />
      <div className="energy-particle energy-particle-five" />
      <div className="energy-particle energy-particle-six" />
    </div>
  )
}

function AuthScreen({
  email,
  setEmail,
  password,
  setPassword,
  authError,
  authSending,
  pairingCode,
  setPairingCode,
  handleLocalPair,
  devicePairingCode,
  setDevicePairingCode,
  handleDevicePair,
  handleAuth,
}: {
  email: string
  setEmail: (value: string) => void
  password: string
  setPassword: (value: string) => void
  authError: string
  authSending: boolean
  pairingCode: string
  setPairingCode: (value: string) => void
  handleLocalPair: (event: FormEvent<HTMLFormElement>) => void
  devicePairingCode: string
  setDevicePairingCode: (value: string) => void
  handleDevicePair: (event: FormEvent<HTMLFormElement>) => void
  handleAuth: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <div className="auth-shell">
      <div className="auth-ambient ambient-one" />
      <div className="auth-ambient ambient-two" />
      <header className="auth-topline">
        <div className="may-wordmark"><Sparkles size={19} /> FRIDAY<span> / PERSONAL AI</span></div>
        <div className="secure-indicator"><span className="status-dot" /> SECURE CONNECTION</div>
      </header>

      <main className="auth-layout">
        <section className="auth-intro">
          <div className="eyebrow"><span className="eyebrow-line" /> PERSONAL INTELLIGENCE SYSTEM</div>
          <h1>Your world.<br /><span>In better focus.</span></h1>
          <p>One intelligent space for your plans, ambitions, creative work and everyday decisions.</p>
          <div className="auth-feature-list">
            <div><Radar size={16} /><span>Context-aware assistance</span></div>
            <div><ShieldCheck size={16} /><span>Private, protected workspace</span></div>
            <div><AudioLines size={16} /><span>Voice-ready interface</span></div>
          </div>
        </section>

        <section className="auth-console">
          <div className="auth-console-head">
            <span>IDENTITY ACCESS</span>
            <span className="console-code">SYS.AUTH // 01</span>
          </div>
          <div className="auth-mini-core"><HologramCore compact /></div>
          <h2>Connect FRIDAY</h2>
          <p className="auth-subtitle">Pair your private owner device once. FRIDAY will greet you automatically on future visits.</p>

          <form onSubmit={handleLocalPair} className="auth-form local-pair-form">
            <label htmlFor="pairing-code">PAIR THIS LAPTOP · ONE-TIME CODE</label>
            <input id="pairing-code" type="text" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" placeholder="Enter 6-digit code" value={pairingCode} onChange={(event) => setPairingCode(event.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} required />
            <button className="auth-submit" type="submit" disabled={authSending}><span>{authSending ? "PAIRING…" : "PAIR THIS LAPTOP"}</span><ChevronRight size={17} /></button>
            <p className="auth-subtitle">On this laptop, run <code>npm run owner:pair</code> in the FRIDAY project folder. The code expires in five minutes and works once.</p>
          </form>
          <div className="auth-console-foot"><LockKeyhole size={14} /> LOCAL-ONLY OWNER PAIRING · ONE-TIME CODE</div>

          <form onSubmit={handleDevicePair} className="auth-form local-pair-form">
            <label htmlFor="device-pairing-code">PAIR YOUR PHONE OR TABLET</label>
            <input id="device-pairing-code" type="text" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" placeholder="Enter 6-digit code" value={devicePairingCode} onChange={(event) => setDevicePairingCode(event.target.value.replace(/\D/g, '').slice(0, 6))} maxLength={6} required />
            <button className="auth-submit" type="submit" disabled={authSending}><span>{authSending ? "PAIRING…" : "PAIR THIS DEVICE"}</span><ChevronRight size={17} /></button>
            <p className="auth-subtitle">Generate the code from your already approved FRIDAY laptop session. Use it only over your private VPN.</p>
          </form>

          {authError && <p className="auth-error" role="alert">{authError}</p>}
          <details className="password-fallback">
            <summary>Use existing account password instead</summary>
          <form onSubmit={handleAuth} className="auth-form">
            <label htmlFor="auth-email">EMAIL ADDRESS</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={320}
              required
            />
            <label htmlFor="auth-password">PASSWORD</label>
            <input
              id="auth-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={12}
              maxLength={128}
              required
            />
            <button className="auth-submit" type="submit" disabled={authSending}>
              <span>{authSending ? 'AUTHENTICATING…' : 'ENTER FRIDAY'}</span>
              <ChevronRight size={17} />
            </button>
          </form>
          </details>
          <div className="auth-console-foot"><LockKeyhole size={14} /> OWNER-ONLY SESSION · ARGON2 PASSWORD FALLBACK</div>
        </section>
      </main>
      <footer className="auth-footer"><span>FRIDAY INTELLIGENCE</span><span>DESIGNED FOR YOUR NEXT MOVE</span><span>V. 0.1</span></footer>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authSending, setAuthSending] = useState(false)
  const [pairingCode, setPairingCode] = useState('')
  const [nicknameDraft, setNicknameDraft] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')
  const [memories, setMemories] = useState<PersonalMemory[]>([])
  const [memoryTitle, setMemoryTitle] = useState('')
  const [memoryContent, setMemoryContent] = useState('')
  const [memoryCategory, setMemoryCategory] = useState('general')
  const [memoryStatus, setMemoryStatus] = useState('')
  const [memorySaving, setMemorySaving] = useState(false)
  const [feedbackRating, setFeedbackRating] = useState(5)
  const [feedbackComment, setFeedbackComment] = useState('')
  const [feedbackStatus, setFeedbackStatus] = useState('')
  const [feedbackSaving, setFeedbackSaving] = useState(false)
  const [deviceName, setDeviceName] = useState('My phone')
  const [deviceCode, setDeviceCode] = useState('')
  const [deviceStatus, setDeviceStatus] = useState('')
  const [devices, setDevices] = useState<Array<{ id: string; name: string; createdAt: string; lastSeenAt: string | null; revokedAt: string | null }>>([])
  const [deviceSaving, setDeviceSaving] = useState(false)
  const [devicePairingCode, setDevicePairingCode] = useState('')

  const [tasks, setTasks] = useState(['Review today’s priorities', 'Plan one photography post'])
  const [draft, setDraft] = useState('')
  const [input, setInput] = useState('')
  const [chat, setChat] = useState<Message[]>([welcomeMessage])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [lastAssistantMessageId, setLastAssistantMessageId] = useState<string | null>(null)
  const [conversationHistory, setConversationHistory] = useState<SavedConversation[]>([])
  const [chatNotice, setChatNotice] = useState('')
  const [greetingText, setGreetingText] = useState('')
  const [greetingNeedsTap, setGreetingNeedsTap] = useState(false)
  const [agentActivity, setAgentActivity] = useState<AgentActivity[]>([])
  const [isListening, setIsListening] = useState(false)
  const [wakeWordEnabled, setWakeWordEnabled] = useState(false)
  const [wakeCommandPending, setWakeCommandPending] = useState(false)
  const wakeWordEnabledRef = useRef(false)
  const wakeWordPausedRef = useRef(false)
  const wakeCommandPendingRef = useRef(false)
  const conversationModeRef = useRef(false)
  const conversationTimeoutRef = useRef<number | null>(null)
  const refreshGreetingAttemptedRef = useRef(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const [voiceLanguage, setVoiceLanguage] = useState('en-IN')
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const audioUrlRef = useRef('')
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking')
  const [provider, setProvider] = useState('unknown')
  const [sending, setSending] = useState(false)
  const [activeSection, setActiveSection] = useState('overview')

  useEffect(() => {
    setNicknameDraft(user?.nickname || '')
  }, [user?.id, user?.nickname])

  useEffect(() => {
    let active = true
    if (!user) { setMemories([]); return () => { active = false } }
    fetch('/api/memories', { credentials: 'include' })
      .then(async (response) => { if (!response.ok) throw new Error('Unable to load saved memories.'); return response.json() })
      .then((data) => { if (active) setMemories(Array.isArray(data.memories) ? data.memories : []) })
      .catch((error) => { if (active) setMemoryStatus(error instanceof Error ? error.message : 'Memory is unavailable.') })
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    let active = true
    if (!user) { setDevices([]); return () => { active = false } }
    fetch('/api/auth/devices', { credentials: 'include' })
      .then(async (response) => { if (!response.ok) throw new Error('Unable to load approved devices.'); return response.json() })
      .then((data) => { if (active) setDevices(Array.isArray(data.devices) ? data.devices : []) })
      .catch((error) => { if (active) setDeviceStatus(error instanceof Error ? error.message : 'Device list is unavailable.') })
    return () => { active = false }
  }, [user?.id])

  // Restore the most recently updated conversation for this authenticated owner.
  useEffect(() => {
    let active = true
    if (!user) {
      setConversationId(null)
      return () => { active = false }
    }
    async function restoreConversation() {
      try {
        const listResponse = await fetch('/api/conversations?limit=30', { credentials: 'include' })
        if (!listResponse.ok) throw new Error('Unable to load conversation history.')
        const listData = await listResponse.json()
        if (active) setConversationHistory(Array.isArray(listData.conversations) ? listData.conversations : [])
        const latest = listData.conversations?.[0]
        if (latest?.id) {
          const historyResponse = await fetch('/api/conversations/' + latest.id + '/messages?limit=200', { credentials: 'include' })
          if (!historyResponse.ok) throw new Error('Unable to restore the latest conversation.')
          const historyData = await historyResponse.json()
          if (!active) return
          setConversationId(latest.id)
          setLastAssistantMessageId(historyData.messages?.filter((message: { role: string; id?: string }) => message.role === 'assistant').slice(-1)[0]?.id || null)
          setChat(historyData.messages?.length ? historyData.messages.map((message: { role: 'user' | 'assistant'; content: string }) => ({ role: message.role, content: message.content })) : [welcomeMessage])
          return
        }
        if (!active) return
        // Create a database row only when the owner sends the first message.
        setConversationId(null)
        setLastAssistantMessageId(null)
        setChat([welcomeMessage])
      } catch (error) {
        if (active) setChatNotice(error instanceof Error ? error.message : 'Conversation history is unavailable.')
      }
    }
    void restoreConversation()
    return () => { active = false }
  }, [user?.id])

  useEffect(() => {
    let active = true

    async function initialize() {
      const healthPromise = fetch('/api/health')
        .then(async (response) => {
          if (!response.ok) throw new Error('Backend unavailable')
          return response.json()
        })
        .then((data) => {
          if (!active) return
          setProvider(data.provider || 'unknown')
          setApiStatus(data.configured ? 'connected' : 'key-missing')
        })
        .catch(() => {
          if (active) setApiStatus('offline')
        })

      const sessionPromise = fetch('/api/auth/me', { credentials: 'include' })
        .then(async (response) => {
          if (response.status === 401) return null
          if (!response.ok) throw new Error('Unable to verify login session')
          return response.json()
        })
        .then((data) => {
          if (active && data?.user) {
            setUser(data.user)
            // A restored browser session gets a distinct refresh-complete greeting.
            const greeting = createRefreshGreeting(data.user)
            setGreetingText(greeting)
            setGreetingNeedsTap(true)
            setChat([{ role: 'assistant', content: greeting }])
            // Best-effort automatic speech on session restore; the browser may still require activation.
            if (!refreshGreetingAttemptedRef.current) {
              refreshGreetingAttemptedRef.current = true
              window.setTimeout(() => {
                if (active) speakReply(greeting)
              }, 300)
            }
          }
        })
        .catch(() => {
          if (active) setUser(null)
        })

      await Promise.all([healthPromise, sessionPromise])
      if (active) setAuthLoading(false)
    }

    initialize()
    return () => { active = false }
  }, [])

  useEffect(() => {
    const browserWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor
      webkitSpeechRecognition?: SpeechRecognitionConstructor
    }
    setSpeechSupported(Boolean(browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition))

    return () => {
      recognitionRef.current?.abort()
      audioRef.current?.pause()
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
    }
  }, [])

  // Automatically arm Hey FRIDAY listening whenever an authenticated owner opens the dashboard.
  // Browsers may still require a one-time microphone permission/activation before speech recognition starts.
  useEffect(() => {
    if (!user || !speechSupported) return

    wakeWordEnabledRef.current = true
    wakeWordPausedRef.current = false
    setWakeWordEnabled(true)
    setVoiceError('FRIDAY is ready. Say “Hey FRIDAY” followed by your request.')

    const timer = window.setTimeout(() => startWakeWordListening(), 700)
    return () => window.clearTimeout(timer)
  }, [user?.id, speechSupported])

  function stopListening() {
    recognitionRef.current?.stop()
    setIsListening(false)
  }

  function stopSpeaking() {
    audioRef.current?.pause()
    audioRef.current = null
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
    audioUrlRef.current = ''
    setIsSpeaking(false)
  }

  async function speakReply(text: string) {
    stopSpeaking()
    setVoiceError('')
    try {
      // Telugu-script replies use the Telugu female model; all other replies use English.
      const language = /[\u0C00-\u0C7F]/.test(text) ? 'te' : 'en'
      const response = await fetch('/api/tts', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.slice(0, 2500), language }),
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Local female voice is not configured yet.')
      }

      const audioBlob = await response.blob()
      const audioUrl = URL.createObjectURL(audioBlob)
      audioUrlRef.current = audioUrl
      const audio = new Audio(audioUrl)
      audioRef.current = audio
      audio.onplay = () => { setIsSpeaking(true); setGreetingNeedsTap(false) }
      audio.onended = () => {
        setIsSpeaking(false)
        audioRef.current = null
        if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current)
        audioUrlRef.current = ''
        if (wakeWordEnabledRef.current) {
          wakeWordPausedRef.current = false
          if (conversationTimeoutRef.current !== null) window.clearTimeout(conversationTimeoutRef.current)
          if (conversationModeRef.current) {
            conversationTimeoutRef.current = window.setTimeout(() => {
              conversationModeRef.current = false
              conversationTimeoutRef.current = null
              recognitionRef.current?.stop()
            }, 45000)
          }
          window.setTimeout(() => startWakeWordListening(), 450)
        }
      }
      audio.onerror = () => {
        setIsSpeaking(false)
        setVoiceError('FRIDAY generated voice audio, but the browser could not play it.')
      }
      await audio.play()
    } catch (error) {
      setIsSpeaking(false)
      const message = error instanceof Error ? error.message : 'FRIDAY could not generate local speech.'
      if (error instanceof DOMException && error.name === 'NotAllowedError') {
        setGreetingNeedsTap(true)
        setVoiceError('Your browser blocked automatic audio. Press the greeting or voice preview button to play it.')
      } else {
        setVoiceError(message)
      }
      if (wakeWordEnabledRef.current) {
        wakeWordPausedRef.current = false
        window.setTimeout(() => startWakeWordListening(), 450)
      }
    }
  }

  function startListening() {
    const browserWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor
      webkitSpeechRecognition?: SpeechRecognitionConstructor
    }
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition

    if (!Recognition) {
      setVoiceError('Voice input is not supported here. Please use a recent version of Chrome or Edge.')
      return
    }

    stopSpeaking()
    setVoiceError('')
    const recognition = new Recognition()
    recognition.lang = voiceLanguage
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onstart = () => setIsListening(true)
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim()

      if (!transcript) {
        setVoiceError('I could not hear a clear phrase. Please try again.')
        return
      }

      setInput(transcript)
      void submitMessage(transcript, true)
    }
    recognition.onerror = (event) => {
      const messages: Record<string, string> = {
        'not-allowed': 'Microphone permission was denied. Allow microphone access in your browser settings.',
        'service-not-allowed': 'The browser speech recognition service is unavailable.',
        'no-speech': 'No speech was detected. Please try speaking again.',
        'audio-capture': 'No microphone was found. Check your microphone connection.',
        network: 'The browser speech recognition service reported a network error.',
      }
      setVoiceError(messages[event.error] || `Voice input failed: ${event.error}`)
      setIsListening(false)
    }
    recognition.onend = () => {
      setIsListening(false)
      if (recognitionRef.current === recognition) recognitionRef.current = null
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      recognitionRef.current = null
      setIsListening(false)
      setVoiceError('FRIDAY could not start the microphone. Please try again.')
    }
  }

  function startWakeWordListening() {
    const browserWindow = window as Window & {
      SpeechRecognition?: SpeechRecognitionConstructor
      webkitSpeechRecognition?: SpeechRecognitionConstructor
    }
    const Recognition = browserWindow.SpeechRecognition || browserWindow.webkitSpeechRecognition

    if (!wakeWordEnabledRef.current || wakeWordPausedRef.current || recognitionRef.current) return
    if (!Recognition) {
      setVoiceError('Wake-word listening is not supported here. Please use a recent version of Chrome or Edge.')
      setWakeWordEnabled(false)
      wakeWordEnabledRef.current = false
      return
    }

    const recognition = new Recognition()
    let handledResult = false
    let commandTimer: number | null = null
    let latestCommand = ''
    recognition.lang = voiceLanguage
    recognition.continuous = true
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onstart = () => {
      setIsListening(true)
      setVoiceError('')
    }
    recognition.onresult = (event) => {
      if (handledResult || sending || isSpeaking) return

      // Read all final results from this recognition session, not just the
      // newest result. Chrome can split one spoken sentence into several parts.
      const finalText = Array.from(event.results)
        .filter((result) => result[0]?.isFinal !== false)
        .map((result) => result[0]?.transcript || '')
        .join(' ')
        .trim()
      if (!finalText) return

      const wakePattern = /\b(?:hey\s+)?friday\b|ఫ్రైడే/i
      const wakeMatch = wakePattern.test(finalText)
      if (!conversationModeRef.current && !wakeCommandPendingRef.current && !wakeMatch) return

      const command = wakeMatch
        ? finalText.replace(/.*?(?:\b(?:hey\s+)?friday\b|ఫ్రైడే)[,!: .\s-]*/i, '').trim()
        : finalText.trim()

      if (wakeMatch && !command) {
        conversationModeRef.current = true
        wakeCommandPendingRef.current = true
        setWakeCommandPending(true)
        setVoiceError('FRIDAY heard you. Listening for your request…')
        return
      }

      if (!command) return
      latestCommand = command
      setVoiceError('FRIDAY is listening. Finish your sentence…')

      // Wait for a short pause so multiple speech-recognition segments can
      // be combined before FRIDAY sends the request.
      if (commandTimer !== null) window.clearTimeout(commandTimer)
      commandTimer = window.setTimeout(() => {
        if (handledResult || !latestCommand) return
        handledResult = true
        commandTimer = null
        wakeCommandPendingRef.current = false
        setWakeCommandPending(false)
        wakeWordPausedRef.current = true
        recognition.stop()
        setIsListening(false)
        conversationModeRef.current = true
        if (conversationTimeoutRef.current !== null) window.clearTimeout(conversationTimeoutRef.current)

        setInput(latestCommand)
        setVoiceError('FRIDAY is processing your request…')
        void submitMessage(latestCommand, true)
      }, 1300)
    }
    recognition.onerror = (event) => {
      if (event.error === 'no-speech') return
      const messages: Record<string, string> = {
        'not-allowed': 'Microphone permission was denied. Allow microphone access in your browser settings.',
        'service-not-allowed': 'The browser speech recognition service is unavailable.',
        'audio-capture': 'No microphone was found. Check your microphone connection.',
        network: 'The browser speech recognition service reported a network error.',
      }
      setVoiceError(messages[event.error] || `Wake-word listening failed: ${event.error}`)
      setWakeWordEnabled(false)
      wakeWordEnabledRef.current = false
      setIsListening(false)
    }
    recognition.onend = () => {
      setIsListening(false)
      if (recognitionRef.current === recognition) recognitionRef.current = null
      // Let the pending command debounce finish before starting a new session.
      if (commandTimer !== null) return
      if (wakeWordEnabledRef.current && !wakeWordPausedRef.current) {
        window.setTimeout(() => startWakeWordListening(), 500)
      }
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
    } catch {
      recognitionRef.current = null
      setIsListening(false)
      setVoiceError('FRIDAY could not start wake-word listening. Check microphone permission and try again.')
      setWakeWordEnabled(false)
      wakeWordEnabledRef.current = false
    }
  }
  function enableWakeWord() {
    if (!speechSupported) {
      setVoiceError('Wake-word listening is not supported in this browser. Try a recent version of Chrome or Edge.')
      return
    }
    stopSpeaking()
    setVoiceError('Wake-word mode is active. Say “Hey FRIDAY” followed by your request.')
    wakeWordPausedRef.current = false
    wakeWordEnabledRef.current = true
    setWakeWordEnabled(true)
    startWakeWordListening()
  }

  function disableWakeWord() {
    wakeWordEnabledRef.current = false
    wakeWordPausedRef.current = false
    wakeCommandPendingRef.current = false
    conversationModeRef.current = false
    if (conversationTimeoutRef.current !== null) window.clearTimeout(conversationTimeoutRef.current)
    conversationTimeoutRef.current = null
    setWakeCommandPending(false)
    setWakeWordEnabled(false)
    recognitionRef.current?.stop()
    recognitionRef.current = null
    setIsListening(false)
    setVoiceError('Wake-word listening is paused.')
  }

  async function handleDevicePair(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (authSending || !devicePairingCode.trim()) return
    setAuthError(''); setAuthSending(true)
    try {
      const response = await fetch('/api/auth/device-pair', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: devicePairingCode.trim() }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to pair this device.')
      setUser(data.user)
      const greeting = createGreeting(data.user)
      setGreetingText(greeting); setGreetingNeedsTap(true); setDevicePairingCode(''); setAuthError('')
      setChat([{ role: 'assistant', content: greeting }]); setChatNotice('')
      speakReply(greeting)
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Unable to pair this device.') }
    finally { setAuthSending(false) }
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (authSending) return
    setAuthError('')
    setAuthSending(true)

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Authentication failed. Please try again.')
      setUser(data.user)
      const greeting = createGreeting(data.user)
      setGreetingText(greeting)
      setGreetingNeedsTap(true)
      setAgentActivity([])
      setPassword('')
      setEmail('')
      setAuthError('')
      setChat([{ role: 'assistant', content: greeting }])
      setChatNotice('')
      speakReply(greeting)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to connect to FRIDAY. Please try again.')
    } finally {
      setAuthSending(false)
    }
  }

  async function handleLocalPair(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (authSending || !pairingCode.trim()) return
    setAuthError(''); setAuthSending(true)
    try {
      const response = await fetch('/api/auth/local-pair', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: pairingCode.trim() }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to pair this laptop.')
      setUser(data.user)
      const greeting = createGreeting(data.user)
      setGreetingText(greeting); setGreetingNeedsTap(true); setPairingCode(''); setAuthError('')
      setChat([{ role: 'assistant', content: greeting }]); setChatNotice('')
      speakReply(greeting)
    } catch (error) { setAuthError(error instanceof Error ? error.message : 'Unable to pair this laptop.') }
    finally { setAuthSending(false) }
  }

  async function saveOperatorProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user || profileSaving) return
    setProfileSaving(true)
    setProfileMessage('')
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: nicknameDraft }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to save nickname.')
      setUser(data.user)
      setProfileMessage(data.user.nickname ? 'Nickname saved.' : 'Nickname cleared. FRIDAY will use Operator.')
      setGreetingText(createGreeting(data.user))
    } catch (error) {
      setProfileMessage(error instanceof Error ? error.message : 'Unable to save nickname.')
    } finally {
      setProfileSaving(false)
    }
  }

  async function handleLogout() {
    disableWakeWord()
    stopListening()
    stopSpeaking()
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
      if (!response.ok) throw new Error('Unable to log out. Please try again.')
      setUser(null)
      setChat([welcomeMessage])
      setGreetingText('')
      setGreetingNeedsTap(false)
      setAgentActivity([])
      setChatNotice('')
      setInput('')
      setPassword('')
      setAuthError('')
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Logout failed.')
    }
  }

  async function refreshConversationHistory() {
    try {
      const response = await fetch('/api/conversations?limit=30', { credentials: 'include' })
      if (response.ok) { const data = await response.json(); setConversationHistory(Array.isArray(data.conversations) ? data.conversations : []) }
    } catch { /* History refresh is best-effort; the saved message remains authoritative. */ }
  }

  async function loadConversation(id: string) {
    if (sending || !user) return
    try {
      const response = await fetch('/api/conversations/' + id + '/messages?limit=200', { credentials: 'include' })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to load this conversation.')
      setConversationId(id)
      setLastAssistantMessageId(data.messages?.filter((message: { role: string; id?: string }) => message.role === 'assistant').slice(-1)[0]?.id || null)
      setChat(data.messages?.length ? data.messages.map((message: { role: 'user' | 'assistant'; content: string }) => ({ role: message.role, content: message.content })) : [welcomeMessage])
      setChatNotice('Saved conversation restored.')
      setActiveSection('chat')
      document.getElementById('chat')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (error) { setChatNotice(error instanceof Error ? error.message : 'Unable to load conversation.') }
  }

  async function saveMemory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!memoryTitle.trim() || !memoryContent.trim() || memorySaving) return
    setMemorySaving(true)
    setMemoryStatus('')
    try {
      const response = await fetch('/api/memories', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: memoryTitle, content: memoryContent, category: memoryCategory }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to save memory.')
      setMemories((current) => [data.memory, ...current])
      setMemoryTitle(''); setMemoryContent(''); setMemoryCategory('general')
      setMemoryStatus('Memory saved. FRIDAY will not create memories automatically.')
    } catch (error) { setMemoryStatus(error instanceof Error ? error.message : 'Unable to save memory.') }
    finally { setMemorySaving(false) }
  }

  async function deleteMemory(id: string) {
    if (!window.confirm('Delete this saved memory? This cannot be undone.')) return
    try {
      const response = await fetch('/api/memories/' + id, { method: 'DELETE', credentials: 'include' })
      if (!response.ok) throw new Error('Unable to delete memory.')
      setMemories((current) => current.filter((memory) => memory.id !== id))
      setMemoryStatus('Memory deleted.')
    } catch (error) { setMemoryStatus(error instanceof Error ? error.message : 'Unable to delete memory.') }
  }

  async function editMemory(memory: PersonalMemory) {
    const title = window.prompt('Edit memory title:', memory.title)
    if (title === null) return
    const content = window.prompt('Edit saved memory:', memory.content)
    if (content === null) return
    try {
      const response = await fetch('/api/memories/' + memory.id, { method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, content }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to update memory.')
      setMemories((current) => current.map((item) => item.id === memory.id ? data.memory : item))
      setMemoryStatus('Memory updated.')
    } catch (error) { setMemoryStatus(error instanceof Error ? error.message : 'Unable to update memory.') }
  }

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (feedbackSaving) return
    setFeedbackSaving(true); setFeedbackStatus('')
    try {
      const response = await fetch('/api/feedback', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating: feedbackRating, comment: feedbackComment, ...(conversationId ? { conversationId } : {}), ...(lastAssistantMessageId ? { messageId: lastAssistantMessageId } : {}) }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to submit feedback.')
      setFeedbackComment(''); setFeedbackStatus('Thank you. Your feedback has been saved privately.')
    } catch (error) { setFeedbackStatus(error instanceof Error ? error.message : 'Unable to submit feedback.') }
    finally { setFeedbackSaving(false) }
  }

  async function createDeviceCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (deviceSaving || !deviceName.trim()) return
    setDeviceSaving(true); setDeviceStatus(''); setDeviceCode('')
    try {
      const response = await fetch('/api/auth/device-codes', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: deviceName }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Unable to create a device code.')
      setDeviceCode(data.code)
      setDeviceStatus('Code created. It expires in five minutes and can be used once. Keep it private.')
    } catch (error) { setDeviceStatus(error instanceof Error ? error.message : 'Unable to create device code.') }
    finally { setDeviceSaving(false) }
  }

  async function revokeDevice(id: string) {
    if (!window.confirm('Revoke this device now? Its FRIDAY sessions will stop working.')) return
    try {
      const response = await fetch('/api/auth/devices/' + id, { method: 'DELETE', credentials: 'include' })
      if (!response.ok) throw new Error('Unable to revoke this device.')
      setDevices((current) => current.map((device) => device.id === id ? { ...device, revokedAt: new Date().toISOString() } : device))
      setDeviceStatus('Device revoked. Its sessions are no longer valid.')
    } catch (error) { setDeviceStatus(error instanceof Error ? error.message : 'Unable to revoke device.') }
  }

  async function submitMessage(rawContent: string, speakResponse = false) {
    const content = rawContent.trim()
    if (!content || sending || !user) return
    setSending(true)

    let activeConversationId = conversationId
    let historyWarning = ''
    setLastAssistantMessageId(null)
    try {
      if (!activeConversationId) {
        const createResponse = await fetch('/api/conversations', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
        if (!createResponse.ok) throw new Error('Unable to create a saved conversation.')
        const createData = await createResponse.json()
        activeConversationId = createData.conversation.id
        setConversationId(activeConversationId)
      }
      const saveUserResponse = await fetch('/api/conversations/' + activeConversationId + '/messages', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'user', content }) })
      if (!saveUserResponse.ok) throw new Error('Unable to save your message.')
    } catch (error) {
      historyWarning = error instanceof Error ? error.message : 'Conversation history could not be saved.'
    }

    const nextMessages: Message[] = [...chat, { role: 'user', content }]
    setChat(nextMessages)
    setChatNotice('')
    setVoiceError('')
    setInput('')

    const conversation = nextMessages
      .filter((message, index) => !(index === 0 && message === welcomeMessage))
      .slice(-20)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation }),
      })
      const data = await response.json().catch(() => ({}))

      if (response.status === 401) {
        setUser(null)
        setAuthError('Your session has expired. Please log in again.')
        return
      }
      if (!response.ok) throw new Error(data.error || 'FRIDAY could not respond. Please try again.')

      setChat((current) => [...current, { role: 'assistant', content: data.reply }])
      if (activeConversationId) {
        const saveAssistantResponse = await fetch('/api/conversations/' + activeConversationId + '/messages', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'assistant', content: data.reply }) })
        if (!saveAssistantResponse.ok) historyWarning = 'FRIDAY replied, but the response could not be saved to history.'
        else { const savedReply = await saveAssistantResponse.json(); setLastAssistantMessageId(savedReply.message?.id || null) }
      }
      setAgentActivity(Array.isArray(data.agents) ? data.agents : [])
      setChatNotice(historyWarning)
      void refreshConversationHistory()
      if (speakResponse && typeof data.reply === 'string') speakReply(data.reply)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not reach FRIDAY backend.'
      setChatNotice(`Connection notice: ${message}`)
      if (wakeWordEnabledRef.current) {
        wakeWordPausedRef.current = false
        window.setTimeout(() => startWakeWordListening(), 450)
      }
    } finally {
      setSending(false)
    }
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submitMessage(input)
  }

  async function clearConversation() {
    if (sending || !user) return
    stopListening()
    stopSpeaking()
    setVoiceError('')
    setChat([])
    setAgentActivity([])
    setConversationId(null)
    setLastAssistantMessageId(null)
    setChatNotice('Starting a new conversation…')
    try {
      const response = await fetch('/api/conversations', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
      if (!response.ok) throw new Error('Unable to start a new conversation.')
      const data = await response.json()
      setConversationId(data.conversation.id)
      void refreshConversationHistory()
      setChatNotice('New conversation ready. Earlier conversations remain saved in your private history.')
    } catch (error) {
      setChatNotice(error instanceof Error ? error.message : 'Unable to start a new conversation.')
    }
  }

  const statusText = apiStatus === 'checking'
    ? 'CHECKING BACKEND'
    : apiStatus === 'connected'
      ? `${provider.toUpperCase()} CONNECTED`
      : apiStatus === 'key-missing'
        ? `${provider.toUpperCase()} KEY NEEDED`
        : 'BACKEND OFFLINE'

  const conversationCount = chat.filter((message) => message !== welcomeMessage).length

  if (authLoading) {
    return (
      <div className="auth-shell auth-loading">
        <HologramCore state={isListening ? 'listening' : sending ? 'thinking' : isSpeaking ? 'speaking' : 'idle'} />
        <p>ESTABLISHING SECURE CONNECTION</p>
      </div>
    )
  }

  if (!user) {
    return (
      <AuthScreen
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authError={authError}
        authSending={authSending}
        pairingCode={pairingCode}
        setPairingCode={setPairingCode}
        handleLocalPair={handleLocalPair}
        devicePairingCode={devicePairingCode}
        setDevicePairingCode={setDevicePairingCode}
        handleDevicePair={handleDevicePair}
        handleAuth={handleAuth}
      />
    )
  }

  return (
    <div className="may-interface">
      <div className="interface-noise" />
      <aside className="hud-sidebar">
        <div className="sidebar-brand"><div className="brand-mark"><Orbit size={21} /></div><div><b>FRIDAY</b><span>PERSONAL INTELLIGENCE</span></div></div>
        <div className="sidebar-divider" />
        <p className="side-label">COMMAND DECK</p>
        <a className={activeSection === 'overview' ? 'side-link active' : 'side-link'} href="#overview" onClick={() => setActiveSection('overview')}><Radar size={17} /> Overview <span>01</span></a>
        <a className={activeSection === 'tasks' ? 'side-link active' : 'side-link'} href="#tasks" onClick={() => setActiveSection('tasks')}><Activity size={17} /> Tasks <span>02</span></a>
        <a className={activeSection === 'modules' ? 'side-link active' : 'side-link'} href="#modules" onClick={() => setActiveSection('modules')}><Cpu size={17} /> Skill modules <span>03</span></a>
        <a className={activeSection === 'chat' ? 'side-link active' : 'side-link'} href="#chat" onClick={() => setActiveSection('chat')}><AudioLines size={17} /> Interface <span>04</span></a>
        <a className={activeSection === 'memory' ? 'side-link active' : 'side-link'} href="#memory" onClick={() => setActiveSection('memory')}><BrainCircuit size={17} /> Memory <span>05</span></a>
        <a className={activeSection === 'history' ? 'side-link active' : 'side-link'} href="#history" onClick={() => setActiveSection('history')}><Clock3 size={17} /> Archive <span>06</span></a>
        <a className={activeSection === 'devices' ? 'side-link active' : 'side-link'} href="#devices" onClick={() => setActiveSection('devices')}><ShieldCheck size={17} /> Devices <span>07</span></a>
        <div className="sidebar-system">
          <div className="system-orbit"><Orbit size={22} /></div>
          <span className="side-label">CORE STATUS</span>
          <b><i className={apiStatus === 'connected' ? 'status-dot' : 'status-dot status-warn'} /> {apiStatus === 'connected' ? 'ONLINE' : apiStatus === 'checking' ? 'CHECKING' : 'ATTENTION'}</b>
          <small>{statusText}</small>
        </div>
        <form className="operator-profile" onSubmit={saveOperatorProfile}>
          <label htmlFor="operator-nickname">OPERATOR NICKNAME</label>
          <div className="operator-profile-row">
            <input id="operator-nickname" value={nicknameDraft} onChange={(event) => setNicknameDraft(event.target.value)} placeholder="e.g. Boss, Charan" maxLength={40} />
            <button type="submit" disabled={profileSaving}>{profileSaving ? '…' : 'SAVE'}</button>
          </div>
          <small>{profileMessage || `FRIDAY will address you as ${user.nickname || 'Operator'}.`}</small>
        </form>
        <div className="sidebar-user"><div className="user-avatar">{user.email.slice(0, 1).toUpperCase()}</div><div className="user-details"><b>{getOperatorName(user).toUpperCase()}</b><span>{user.email}</span></div><button type="button" onClick={handleLogout} title="Sign out" aria-label="Sign out"><LogOut size={16} /></button></div>
      </aside>

      <main className="hud-main" id="overview">
        <header className="hud-topbar">
          <div><span className="topbar-kicker">PERSONAL INTELLIGENCE /</span><b> COMMAND CENTER</b></div>
          <div className="topbar-right"><span className="live-indicator"><i className="status-dot" /> SYSTEM {apiStatus === 'connected' ? 'ONLINE' : 'STANDBY'}</span><span className="topbar-time"><Clock3 size={14} /> LOCAL WORKSPACE</span></div>
        </header>

        <section className="command-stage">
          <div className="stage-grid" />
          <div className="stage-heading">
            <div className="eyebrow"><span className="eyebrow-line" /> FRIDAY INTELLIGENCE SYSTEM <span className="eyebrow-code">MI-001 / ACTIVE</span></div>
            <h1>{greetingText ? greetingText.split(',')[0] : 'Good to have you back'}, <span>{getOperatorName(user)}.</span></h1>
            <p>Your personal command environment is ready. FRIDAY coordinates specialist agents when your request needs focused expertise.</p>
          </div>

          <div className="stage-content">
            <div className="data-rail data-rail-left">
              <div className="data-panel"><span className="panel-index">SYS / 01</span><Activity size={17} /><b>CORE ACTIVITY</b><strong>{sending ? 'PROCESSING' : 'STANDBY'}</strong><small>{sending ? 'Generating response' : 'Awaiting instruction'}</small></div>
              <div className="data-panel"><span className="panel-index">NET / 02</span><Zap size={17} /><b>AI LINK</b><strong>{apiStatus === 'connected' ? 'ESTABLISHED' : 'PENDING'}</strong><small>{provider.toUpperCase()} PROVIDER</small></div>
            </div>

            <div className="core-display">
              <div className="core-top-label"><span>FIG. 01</span> HOLOGRAPHIC INTERFACE <span>360° SCAN</span></div>
              <HologramCore state={isListening ? 'listening' : sending ? 'thinking' : isSpeaking ? 'speaking' : 'idle'} />
              <div className="core-bottom-label"><span className="status-dot" /> FRIDAY CORE <b>{sending ? 'THINKING' : 'READY'}</b></div>
            </div>

            <div className="data-rail data-rail-right">
              <div className="data-panel"><span className="panel-index">MEM / 03</span><BrainCircuit size={17} /><b>CONTEXT WINDOW</b><strong>{conversationCount.toString().padStart(2, '0')} MSG</strong><small>Current chat session</small></div>
              <div className="data-panel"><span className="panel-index">USR / 04</span><ShieldCheck size={17} /><b>OPERATOR LINK</b><strong>VERIFIED</strong><small>Secure session active</small></div>
            </div>
          </div>

          <div className="stage-bottomline"><span>COORDINATES: PERSONAL WORKSPACE</span><span>VISUAL INTERFACE // BUILD 0.1</span><span>ALL SYSTEMS MONITORED</span></div>
        </section>

        <section className="quick-readouts">
          <article className="readout"><span>01 / TASK QUEUE</span><strong>{String(tasks.length).padStart(2, '0')}</strong><small>Items in your workspace</small><div className="readout-bar"><i style={{ width: `${Math.min(tasks.length * 12, 100)}%` }} /></div></article>
          <article className="readout"><span>02 / AI CONNECTION</span><strong className="readout-word">{apiStatus === 'connected' ? 'LINKED' : apiStatus === 'checking' ? 'SCANNING' : 'CHECK'}</strong><small>{provider.toUpperCase()} · {apiStatus === 'connected' ? 'Provider configured' : 'Connection status'}</small><div className="readout-bar"><i style={{ width: apiStatus === 'connected' ? '100%' : '38%' }} /></div></article>
          <article className="readout"><span>03 / ACTIVE MODULES</span><strong>05</strong><small>Personal skill systems</small><div className="readout-bar"><i style={{ width: '76%' }} /></div></article>
        </section>

        {agentActivity.length > 0 && (
          <section className="hud-section agent-command-centre" aria-live="polite">
            <div className="section-heading"><div><span className="eyebrow-line" /><span className="section-code">COORDINATION / {String(agentActivity.length).padStart(2, '0')}</span><h2>Agent command centre</h2><p>Specialists selected for the latest Operator request. Handoffs are coordinated by FRIDAY.</p></div><span className="section-side-note">{agentActivity.every((agent) => ['completed', 'ready', 'failed'].includes(agent.status)) ? 'TEAM REPORT RECEIVED' : 'TEAM IN PROGRESS'}</span></div>
            <div className="agent-array">
              {agentActivity.map((agent) => (
                <article className={`agent-card agent-${agent.status}`} key={agent.id}>
                  <div className="agent-card-top"><span>{agent.id.toUpperCase()}</span><span className="agent-status"><i /> {agent.status.toUpperCase()}</span></div>
                  <h3>{agent.name}</h3><p>{agent.specialty}</p>
                  {agent.error && <small>{agent.error}</small>}
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="hud-section" id="modules">
          <div className="section-heading"><div><span className="eyebrow-line" /><span className="section-code">MODULE ARRAY / 05</span><h2>Specialist systems</h2><p>Dedicated capabilities for the areas that move you forward.</p></div><span className="section-side-note">SELECT A MODULE <ChevronRight size={14} /></span></div>
          <div className="module-array">
            {modules.map(({ name, description, Icon, code, state }) => (
              <article className="hud-module" key={name}>
                <div className="module-top"><span>{code}</span><span className="module-state"><i className="status-dot" /> {state}</span></div>
                <div className="module-icon"><Icon size={22} strokeWidth={1.5} /></div>
                <h3>{name}</h3><p>{description}</p>
                <div className="module-bottom"><span>OPEN SYSTEM</span><ChevronRight size={15} /></div>
              </article>
            ))}
          </div>
        </section>

        <section className="workspace-grid">
          <article className="hud-panel" id="tasks">
            <div className="panel-heading"><div><span className="section-code">PERSONAL QUEUE / 02</span><h2>Mission tasks</h2></div><span className="panel-count">{String(tasks.length).padStart(2, '0')} ITEMS</span></div>
            <form className="task-entry" onSubmit={(event) => { event.preventDefault(); if (draft.trim()) { setTasks((current) => [...current, draft.trim()]); setDraft('') } }}>
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Add a task to your queue…" />
              <button type="submit" aria-label="Add task"><Plus size={17} /></button>
            </form>
            <div className="task-list">{tasks.map((task, index) => <label className="hud-task" key={`${task}-${index}`}><input type="checkbox" /><span>{task}</span><small>{String(index + 1).padStart(2, '0')}</small></label>)}</div>
          </article>

          <article className="hud-panel chat-panel" id="chat">
            <div className="panel-heading"><div><span className="section-code">DIRECT LINK / 04</span><h2>Communicate with FRIDAY</h2></div><button className="new-chat" type="button" onClick={clearConversation} disabled={sending}><RotateCcw size={14} /> RESET</button></div>
            <div className="chat-state"><span className={`status-dot${isListening ? ' voice-active-dot' : ''}`} /> ENCRYPTED CHANNEL <span>·</span> {wakeWordEnabled ? (wakeCommandPending ? 'WAKE PHRASE HEARD — AWAITING COMMAND' : isListening ? 'HEY FRIDAY LISTENING' : 'HEY FRIDAY PAUSED') : isListening ? 'LISTENING' : isSpeaking ? 'FRIDAY IS SPEAKING' : sending ? 'FRIDAY IS PROCESSING' : 'READY FOR INPUT'}</div>
            <div className="voice-language-row">
              <button type="button" className={wakeWordEnabled ? 'voice-control listening' : 'voice-control'} onClick={wakeWordEnabled ? disableWakeWord : enableWakeWord} aria-pressed={wakeWordEnabled} title={wakeWordEnabled ? 'Pause Hey FRIDAY wake-word listening' : 'Enable Hey FRIDAY wake-word listening'}>{wakeWordEnabled ? <MicOff size={14} /> : <Mic size={14} />} {wakeWordEnabled ? 'HEY FRIDAY ON' : 'ENABLE HEY FRIDAY'}</button>
              <label htmlFor="voice-language">INPUT LANGUAGE</label>
              <select id="voice-language" value={voiceLanguage} onChange={(event) => setVoiceLanguage(event.target.value)}>
                <option value="en-IN">English (India)</option>
                <option value="te-IN">తెలుగు</option>
              </select>
              <span className="voice-privacy-note">FRIDAY VOICE: LOCAL NEURAL FEMALE · ENGLISH + తెలుగు · AUTO-DETECT</span>
              <button type="button" className="voice-control" onClick={() => void speakReply("Hello, I'm FRIDAY. I'm here and ready to help you.")} aria-label="Preview FRIDAY's voice" title="Preview FRIDAY voice"><Volume2 size={14} /></button>
            </div>
            <p className="voice-privacy-note">Speech output uses the local Piper engine. The spoken text is processed on the machine running the FRIDAY backend; no paid TTS API is used.</p>
            {greetingNeedsTap && greetingText && (
              <button type="button" className="greeting-replay" onClick={() => speakReply(greetingText)}><Volume2 size={14} /> PLAY FRIDAY'S WELCOME GREETING</button>
            )}
            <div className="hud-chat" aria-live="polite">
              {chat.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><span className="message-tag">{message.role === 'user' ? 'OPERATOR' : 'FRIDAY / AI'}</span><p>{message.content}</p></div>)}
              {chatNotice && <div className="chat-message assistant chat-notice" role="status"><span className="message-tag">SYSTEM NOTICE</span><p>{chatNotice}</p></div>}
              {sending && <div className="chat-message assistant"><span className="message-tag">FRIDAY / AI</span><p className="thinking-dots"><i /><i /><i /></p></div>}
            </div>
            <form className="command-input" onSubmit={sendMessage}>
              <span className="input-prompt">›</span>
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder={isListening ? 'Listening to your voice…' : 'Transmit a command to FRIDAY…'} disabled={sending} />
              <button
                type="button"
                className={`voice-control${isListening ? ' listening' : ''}`}
                onClick={isListening ? stopListening : startListening}
                disabled={sending}
                aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                title={isListening ? 'Stop listening' : 'Speak to FRIDAY'}
              >
                {isListening ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
              {isSpeaking && (
                <button type="button" className="voice-control" onClick={stopSpeaking} aria-label="Stop FRIDAY speaking" title="Stop FRIDAY speaking">
                  <VolumeX size={16} />
                </button>
              )}
              <button type="submit" aria-label="Send message" disabled={sending || !input.trim()}><Send size={17} /></button>
            </form>
            {voiceError && <p className="voice-feedback" role="status">{voiceError}</p>}
            <p className="voice-privacy-note">{wakeWordEnabled ? 'HEY FRIDAY MODE IS ACTIVE WHILE THIS TAB IS OPEN. SAY “HEY FRIDAY” FOLLOWED BY YOUR REQUEST, OR PAUSE LISTENING AT ANY TIME.' : 'MICROPHONE IS OFF UNTIL YOU ENABLE HEY FRIDAY OR PRESS THE MIC BUTTON.'} {speechSupported ? "VOICE INPUT CAN BE PROCESSED BY YOUR BROWSER'S SPEECH SERVICE." : "VOICE INPUT IS NOT AVAILABLE IN THIS BROWSER. TRY A RECENT VERSION OF CHROME OR EDGE."} DO NOT SPEAK PASSWORDS OR PAYMENT CREDENTIALS.</p>
            <div className="chat-foot"><span>CONTEXT: LAST 20 MESSAGES</span><span>{conversationCount} MESSAGES IN SESSION</span></div>
          </article>
        </section>

        <section className="workspace-grid memory-feedback-grid">
          <article className="hud-panel" id="memory">
            <div className="panel-heading"><div><span className="section-code">OPERATOR CONTROL / 05</span><h2>Saved memory</h2></div><span className="panel-count">{memories.length} / 100</span></div>
            <p className="voice-privacy-note">Only save details you explicitly choose. FRIDAY does not automatically create memories. Saved items may be sent to your selected AI provider during chats to personalize replies. You can edit or delete them at any time.</p>
            <form className="memory-entry" onSubmit={saveMemory}>
              <input value={memoryTitle} onChange={(event) => setMemoryTitle(event.target.value)} placeholder="Memory title" maxLength={120} required />
              <select value={memoryCategory} onChange={(event) => setMemoryCategory(event.target.value)} aria-label="Memory category"><option value="general">General</option><option value="work">Work</option><option value="preferences">Preferences</option><option value="goals">Goals</option><option value="creative">Creative</option></select>
              <textarea value={memoryContent} onChange={(event) => setMemoryContent(event.target.value)} placeholder="What would you like FRIDAY to remember?" maxLength={2000} rows={3} required />
              <button className="new-chat" type="submit" disabled={memorySaving || !memoryTitle.trim() || !memoryContent.trim()}>{memorySaving ? 'SAVING…' : 'SAVE MEMORY'}</button>
            </form>
            {memoryStatus && <p className="voice-feedback" role="status">{memoryStatus}</p>}
            <div className="memory-list">
              {memories.length === 0 ? <p className="voice-privacy-note">No saved memories yet.</p> : memories.map((memory) => <article className="memory-item" key={memory.id}><div><b>{memory.title}</b><small>{memory.category.toUpperCase()}</small><p>{memory.content}</p></div><div className="memory-actions"><button className="new-chat" type="button" onClick={() => void editMemory(memory)}>EDIT</button><button className="new-chat" type="button" onClick={() => void deleteMemory(memory.id)}>DELETE</button></div></article>)}
            </div>
          </article>
          <article className="hud-panel" id="feedback">
            <div className="panel-heading"><div><span className="section-code">QUALITY SIGNAL / 06</span><h2>Response feedback</h2></div></div>
            <p className="voice-privacy-note">Help improve FRIDAY by rating a response. Feedback is stored privately with your account and is not used to automatically create memories.</p>
            <form className="feedback-entry" onSubmit={submitFeedback}>
              <label htmlFor="feedback-rating">How helpful was FRIDAY's latest response?</label>
              <select id="feedback-rating" value={feedbackRating} onChange={(event) => setFeedbackRating(Number(event.target.value))}><option value={5}>5 — Very helpful</option><option value={4}>4 — Helpful</option><option value={3}>3 — Okay</option><option value={2}>2 — Not helpful</option><option value={1}>1 — Poor</option></select>
              <textarea value={feedbackComment} onChange={(event) => setFeedbackComment(event.target.value)} placeholder="Optional: tell FRIDAY what could be better…" maxLength={1000} rows={4} />
              <button className="new-chat" type="submit" disabled={feedbackSaving}>{feedbackSaving ? 'SENDING…' : 'SUBMIT FEEDBACK'}</button>
            </form>
            {feedbackStatus && <p className="voice-feedback" role="status">{feedbackStatus}</p>}
          </article>
        </section>

        <section className="hud-section" id="devices">
          <article className="hud-panel device-panel">
            <div className="panel-heading"><div><span className="section-code">SECURE ACCESS / 07</span><h2>Approved devices</h2></div><span className="panel-count">{devices.filter((device) => !device.revokedAt).length} ACTIVE</span></div>
            <p className="voice-privacy-note">Create a short-lived code from this approved laptop, then enter it on your own phone while both devices are connected to your private VPN. The code is single-use and expires after five minutes. Never share it.</p>
            <form className="device-entry" onSubmit={createDeviceCode}>
              <input value={deviceName} onChange={(event) => setDeviceName(event.target.value)} placeholder="Device name, e.g. My Android phone" maxLength={80} required />
              <button className="new-chat" type="submit" disabled={deviceSaving}>{deviceSaving ? 'CREATING…' : 'GENERATE PHONE PAIRING CODE'}</button>
            </form>
            {deviceCode && <div className="device-code"><span>ONE-TIME CODE · EXPIRES IN 5 MINUTES</span><code>{deviceCode}</code><small>Enter this code on the phone's FRIDAY pairing screen. Do not send it in chat.</small></div>}
            {deviceStatus && <p className="voice-feedback" role="status">{deviceStatus}</p>}
            <div className="device-list">
              {devices.length === 0 ? <p className="voice-privacy-note">No mobile devices have been paired yet.</p> : devices.map((device) => <article className="device-item" key={device.id}><div><b>{device.name}</b><small>{device.revokedAt ? 'REVOKED' : 'APPROVED'} · Added {new Date(device.createdAt).toLocaleDateString()}</small></div>{!device.revokedAt && <button className="new-chat" type="button" onClick={() => void revokeDevice(device.id)}>REVOKE</button>}</article>)}
            </div>
            <p className="voice-privacy-note">Mobile access is not available over ordinary Wi-Fi or the public internet. First configure Tailscale on the laptop and phone, then expose the local preview through Tailscale Serve with HTTPS. Do not change the backend bind address to 0.0.0.0.</p>
          </article>
        </section>

        <section className="hud-section" id="history">
          <div className="section-heading"><div><span className="eyebrow-line" /><span className="section-code">PRIVATE ARCHIVE / 08</span><h2>Saved conversations</h2><p>Return to earlier conversations stored in your private database.</p></div><span className="section-side-note">{conversationHistory.length} RECENT</span></div>
          <div className="conversation-history-list">
            {conversationHistory.length === 0 ? <p className="voice-privacy-note">Your saved conversations will appear here after your first message.</p> : conversationHistory.map((item) => <button className={conversationId === item.id ? 'history-item active' : 'history-item'} type="button" key={item.id} onClick={() => void loadConversation(item.id)} disabled={sending}><span><b>{item.title || 'New conversation'}</b><small>{item.messageCount ?? 0} messages · {new Date(item.updatedAt).toLocaleString()}</small></span><ChevronRight size={16} /></button>)}
          </div>
        </section>

        <footer className="hud-footer"><span><ShieldCheck size={14} /> PRIVATE OPERATOR WORKSPACE</span><span>FRIDAY INTELLIGENCE SYSTEMS <i /> BUILD 0.1</span><span>DESIGNED TO WORK WITH YOU</span></footer>
      </main>
    </div>
  )
}
