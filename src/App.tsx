import { useEffect, useState, type FormEvent } from 'react'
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
  Orbit,
  Plus,
  Radar,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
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
type User = { id: string; email: string; createdAt?: string }
type ApiStatus = 'checking' | 'connected' | 'key-missing' | 'offline'

const welcomeMessage: Message = {
  role: 'assistant',
  content: "Hello. I'm May, your personal intelligence system. All core interfaces are standing by. What shall we work on?",
}

function HologramCore({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`holo-core${compact ? ' holo-core-compact' : ''}`} aria-label="Animated holographic May AI core">
      <div className="core-aura" />
      <div className="core-grid" />
      <div className="core-ring ring-outer"><i /><i /><i /><i /></div>
      <div className="core-ring ring-middle"><i /><i /><i /></div>
      <div className="core-ring ring-inner"><i /><i /></div>
      <div className="core-crosshair" />
      <div className="core-center">
        <div className="core-center-glow" />
        <Orbit size={compact ? 27 : 38} strokeWidth={1.15} />
        <span>MAY</span>
      </div>
      <div className="core-scan" />
      <div className="core-particle particle-one" />
      <div className="core-particle particle-two" />
      <div className="core-particle particle-three" />
      <div className="core-particle particle-four" />
    </div>
  )
}

function AuthScreen({
  authMode,
  setAuthMode,
  email,
  setEmail,
  password,
  setPassword,
  authError,
  authSending,
  handleAuth,
}: {
  authMode: 'login' | 'register'
  setAuthMode: (mode: 'login' | 'register') => void
  email: string
  setEmail: (value: string) => void
  password: string
  setPassword: (value: string) => void
  authError: string
  authSending: boolean
  handleAuth: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <div className="auth-shell">
      <div className="auth-ambient ambient-one" />
      <div className="auth-ambient ambient-two" />
      <header className="auth-topline">
        <div className="may-wordmark"><Sparkles size={19} /> MAY<span> / PERSONAL AI</span></div>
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
          <h2>{authMode === 'login' ? 'Welcome back' : 'Initialize your account'}</h2>
          <p className="auth-subtitle">{authMode === 'login' ? 'Authenticate to enter your personal workspace.' : 'Create a secure access profile for May.'}</p>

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
              autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={12}
              maxLength={128}
              required
            />
            {authError && <p className="auth-error" role="alert">{authError}</p>}
            <button className="auth-submit" type="submit" disabled={authSending}>
              <span>{authSending ? 'AUTHENTICATING…' : authMode === 'login' ? 'ENTER MAY' : 'CREATE ACCESS'}</span>
              <ChevronRight size={17} />
            </button>
          </form>

          <p className="auth-switch">
            {authMode === 'login' ? "New to May?" : 'Already have access?'}{' '}
            <button type="button" onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>
              {authMode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
          <div className="auth-console-foot"><LockKeyhole size={14} /> ENCRYPTED SESSION · ARGON2 PASSWORD PROTECTION</div>
        </section>
      </main>
      <footer className="auth-footer"><span>MAY INTELLIGENCE</span><span>DESIGNED FOR YOUR NEXT MOVE</span><span>V. 0.1</span></footer>
    </div>
  )
}

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [authSending, setAuthSending] = useState(false)

  const [tasks, setTasks] = useState(['Review today’s priorities', 'Plan one photography post'])
  const [draft, setDraft] = useState('')
  const [input, setInput] = useState('')
  const [chat, setChat] = useState<Message[]>([welcomeMessage])
  const [chatNotice, setChatNotice] = useState('')
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking')
  const [provider, setProvider] = useState('unknown')
  const [sending, setSending] = useState(false)
  const [activeSection, setActiveSection] = useState('overview')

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
          if (active && data?.user) setUser(data.user)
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

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (authSending) return
    setAuthError('')
    setAuthSending(true)

    try {
      const response = await fetch(`/api/auth/${authMode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Authentication failed. Please try again.')
      setUser(data.user)
      setPassword('')
      setEmail('')
      setAuthError('')
      setChat([welcomeMessage])
      setChatNotice('')
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Unable to connect to May. Please try again.')
    } finally {
      setAuthSending(false)
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
      if (!response.ok) throw new Error('Unable to log out. Please try again.')
      setUser(null)
      setChat([welcomeMessage])
      setChatNotice('')
      setInput('')
      setPassword('')
      setAuthMode('login')
      setAuthError('')
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Logout failed.')
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = input.trim()
    if (!content || sending || !user) return

    const nextMessages: Message[] = [...chat, { role: 'user', content }]
    setChat(nextMessages)
    setChatNotice('')
    setInput('')
    setSending(true)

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
        setAuthMode('login')
        setAuthError('Your session has expired. Please log in again.')
        return
      }
      if (!response.ok) throw new Error(data.error || 'May could not respond. Please try again.')

      setChat((current) => [...current, { role: 'assistant', content: data.reply }])
      setChatNotice('')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not reach May backend.'
      setChatNotice(`Connection notice: ${message}`)
    } finally {
      setSending(false)
    }
  }

  function clearConversation() {
    if (sending) return
    setChat([])
    setChatNotice('Conversation cleared. I’m ready for a fresh start. What would you like to work on?')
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
        <HologramCore />
        <p>ESTABLISHING SECURE CONNECTION</p>
      </div>
    )
  }

  if (!user) {
    return (
      <AuthScreen
        authMode={authMode}
        setAuthMode={setAuthMode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        authError={authError}
        authSending={authSending}
        handleAuth={handleAuth}
      />
    )
  }

  return (
    <div className="may-interface">
      <div className="interface-noise" />
      <aside className="hud-sidebar">
        <div className="sidebar-brand"><div className="brand-mark"><Orbit size={21} /></div><div><b>MAY</b><span>PERSONAL INTELLIGENCE</span></div></div>
        <div className="sidebar-divider" />
        <p className="side-label">COMMAND DECK</p>
        <a className={activeSection === 'overview' ? 'side-link active' : 'side-link'} href="#overview" onClick={() => setActiveSection('overview')}><Radar size={17} /> Overview <span>01</span></a>
        <a className={activeSection === 'tasks' ? 'side-link active' : 'side-link'} href="#tasks" onClick={() => setActiveSection('tasks')}><Activity size={17} /> Tasks <span>02</span></a>
        <a className={activeSection === 'modules' ? 'side-link active' : 'side-link'} href="#modules" onClick={() => setActiveSection('modules')}><Cpu size={17} /> Skill modules <span>03</span></a>
        <a className={activeSection === 'chat' ? 'side-link active' : 'side-link'} href="#chat" onClick={() => setActiveSection('chat')}><AudioLines size={17} /> Interface <span>04</span></a>
        <div className="sidebar-system">
          <div className="system-orbit"><Orbit size={22} /></div>
          <span className="side-label">CORE STATUS</span>
          <b><i className={apiStatus === 'connected' ? 'status-dot' : 'status-dot status-warn'} /> {apiStatus === 'connected' ? 'ONLINE' : apiStatus === 'checking' ? 'CHECKING' : 'ATTENTION'}</b>
          <small>{statusText}</small>
        </div>
        <div className="sidebar-user"><div className="user-avatar">{user.email.slice(0, 1).toUpperCase()}</div><div className="user-details"><b>OPERATOR</b><span>{user.email}</span></div><button type="button" onClick={handleLogout} title="Sign out" aria-label="Sign out"><LogOut size={16} /></button></div>
      </aside>

      <main className="hud-main" id="overview">
        <header className="hud-topbar">
          <div><span className="topbar-kicker">PERSONAL INTELLIGENCE /</span><b> COMMAND CENTER</b></div>
          <div className="topbar-right"><span className="live-indicator"><i className="status-dot" /> SYSTEM {apiStatus === 'connected' ? 'ONLINE' : 'STANDBY'}</span><span className="topbar-time"><Clock3 size={14} /> LOCAL WORKSPACE</span></div>
        </header>

        <section className="command-stage">
          <div className="stage-grid" />
          <div className="stage-heading">
            <div className="eyebrow"><span className="eyebrow-line" /> MAY INTELLIGENCE SYSTEM <span className="eyebrow-code">MI-001 / ACTIVE</span></div>
            <h1>Good to have you back, <span>Operator.</span></h1>
            <p>Your personal command environment is ready. Select a system or give May a command.</p>
          </div>

          <div className="stage-content">
            <div className="data-rail data-rail-left">
              <div className="data-panel"><span className="panel-index">SYS / 01</span><Activity size={17} /><b>CORE ACTIVITY</b><strong>{sending ? 'PROCESSING' : 'STANDBY'}</strong><small>{sending ? 'Generating response' : 'Awaiting instruction'}</small></div>
              <div className="data-panel"><span className="panel-index">NET / 02</span><Zap size={17} /><b>AI LINK</b><strong>{apiStatus === 'connected' ? 'ESTABLISHED' : 'PENDING'}</strong><small>{provider.toUpperCase()} PROVIDER</small></div>
            </div>

            <div className="core-display">
              <div className="core-top-label"><span>FIG. 01</span> HOLOGRAPHIC INTERFACE <span>360° SCAN</span></div>
              <HologramCore />
              <div className="core-bottom-label"><span className="status-dot" /> MAY CORE <b>{sending ? 'THINKING' : 'READY'}</b></div>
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
            <div className="panel-heading"><div><span className="section-code">DIRECT LINK / 04</span><h2>Communicate with May</h2></div><button className="new-chat" type="button" onClick={clearConversation} disabled={sending}><RotateCcw size={14} /> RESET</button></div>
            <div className="chat-state"><span className="status-dot" /> ENCRYPTED CHANNEL <span>·</span> {sending ? 'MAY IS PROCESSING' : 'READY FOR INPUT'}</div>
            <div className="hud-chat" aria-live="polite">
              {chat.map((message, index) => <div className={`chat-message ${message.role}`} key={index}><span className="message-tag">{message.role === 'user' ? 'OPERATOR' : 'MAY / AI'}</span><p>{message.content}</p></div>)}
              {chatNotice && <div className="chat-message assistant chat-notice" role="status"><span className="message-tag">SYSTEM NOTICE</span><p>{chatNotice}</p></div>}
              {sending && <div className="chat-message assistant"><span className="message-tag">MAY / AI</span><p className="thinking-dots"><i /><i /><i /></p></div>}
            </div>
            <form className="command-input" onSubmit={sendMessage}>
              <span className="input-prompt">›</span>
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Transmit a command to May…" disabled={sending} />
              <button type="submit" aria-label="Send message" disabled={sending || !input.trim()}><Send size={17} /></button>
            </form>
            <div className="chat-foot"><span>CONTEXT: LAST 20 MESSAGES</span><span>{conversationCount} MESSAGES IN SESSION</span></div>
          </article>
        </section>

        <footer className="hud-footer"><span><ShieldCheck size={14} /> PRIVATE OPERATOR WORKSPACE</span><span>MAY INTELLIGENCE SYSTEMS <i /> BUILD 0.1</span><span>DESIGNED TO WORK WITH YOU</span></footer>
      </main>
    </div>
  )
}
