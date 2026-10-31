import { useEffect, useState } from 'react'
import { Sparkles, Wallet, BriefcaseBusiness, Image, Compass, BrainCircuit, Plus, Send, ShieldCheck, RotateCcw } from 'lucide-react'

const modules = [
  ['Personal Finance', 'Plan, track and build better money habits.', Wallet],
  ['Career & Work', 'Organise tasks, skills and career goals.', BriefcaseBusiness],
  ['Photography Growth', 'Ideas, content planning and client outreach.', Image],
  ['Daily Planning', 'Turn priorities into a manageable day.', Compass],
  ['Research Lab', 'Collect ideas and structure your next steps.', BrainCircuit],
] as const

type Message = { role: 'user' | 'assistant'; content: string }

const welcomeMessage: Message = {
  role: 'assistant',
  content: 'Hi! I’m May. My backend connection is being checked. Send me a message when it is ready.',
}

export default function App() {
  const [tasks, setTasks] = useState(['Review today’s priorities', 'Plan one photography post'])
  const [draft, setDraft] = useState('')
  const [input, setInput] = useState('')
  const [chat, setChat] = useState<Message[]>([welcomeMessage])
  const [apiStatus, setApiStatus] = useState<'checking' | 'connected' | 'key-missing' | 'offline'>('checking')
  const [provider, setProvider] = useState('unknown')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    fetch('/api/health')
      .then(async (response) => {
        if (!response.ok) throw new Error('Backend unavailable')
        return response.json()
      })
      .then((data) => {
        setProvider(data.provider || 'unknown')
        setApiStatus(data.configured ? 'connected' : 'key-missing')
      })
      .catch(() => setApiStatus('offline'))
  }, [])

  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = input.trim()
    if (!content || sending) return

    const nextMessages: Message[] = [...chat, { role: 'user', content }]
    setChat(nextMessages)
    setInput('')
    setSending(true)

    // Keep the welcome message in the UI, but don't send it as conversation context.
    // The API receives only the latest 20 actual conversation messages.
    const conversation = nextMessages.filter((message, index) => !(index === 0 && message === welcomeMessage)).slice(-20)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'May could not respond. Please try again.')
      setChat((current) => [...current, { role: 'assistant', content: data.reply }])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not reach May backend.'
      setChat((current) => [...current, { role: 'assistant', content: `Connection notice: ${message}` }])
    } finally {
      setSending(false)
    }
  }

  function clearConversation() {
    if (sending) return
    setChat([{
      role: 'assistant',
      content: 'Conversation cleared. I’m ready for a fresh start. What would you like to work on?',
    }])
  }

  const statusText = apiStatus === 'checking'
    ? 'CHECKING BACKEND'
    : apiStatus === 'connected'
      ? `${provider.toUpperCase()} CONNECTED`
      : apiStatus === 'key-missing'
        ? `${provider.toUpperCase()} KEY NEEDED`
        : 'BACKEND OFFLINE'

  const conversationCount = chat.filter((message) => message !== welcomeMessage).length

  return <div className="app">
    <aside>
      <div className="brand"><Sparkles/> <b>may<span>.</span></b></div>
      <p>PERSONAL WORKSPACE</p>
      <a href="#overview">Overview</a><a href="#tasks">My tasks</a><a href="#modules">My modules</a><a href="#chat">Talk to May</a>
      <div className="safe"><ShieldCheck/><b>Your space, your control</b><small>Conversation stays in this browser session and is not saved to a database.</small></div>
    </aside>
    <main id="overview">
      <header>Workspace / Overview <span>{statusText}</span></header>
      <section className="hero"><div><small>✦ YOUR PERSONAL WORKSPACE</small><h1>A little more clarity.<br/><em>A lot more possibility.</em></h1><p>One calm space to organise your money, work, creative goals, and everyday plans.</p><a className="button" href="#chat">Talk to May ↗</a></div><div className="orb">✦</div></section>
      <section className="cards">
        <article><small>MY TASKS</small><h2>{tasks.length}</h2><small>Items in your list</small></article>
        <article><small>AI CONNECTION</small><h2>{apiStatus === 'connected' ? 'Ready' : apiStatus === 'checking' ? 'Checking' : 'Setup needed'}</h2><small>{apiStatus === 'key-missing' ? 'Backend is running; add the provider key' : apiStatus === 'offline' ? 'Start the May backend server' : apiStatus === 'connected' ? `${provider} API key detected` : 'Checking local backend'}</small></article>
      </section>
      <section id="modules"><small className="label">YOUR TOOLKIT</small><h2>Modules built around you</h2><div className="grid">{modules.map(([name, desc, Icon]) => <article className="module" key={name}><Icon/><h3>{name}</h3><p>{desc}</p></article>)}</div></section>
      <section className="work">
        <article id="tasks" className="panel"><h2>Today’s tasks</h2><form onSubmit={(event) => { event.preventDefault(); if (draft.trim()) { setTasks((current) => [...current, draft.trim()]); setDraft('') } }}><input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Add a task…"/><button type="submit" aria-label="Add task"><Plus/></button></form>{tasks.map((task, index) => <label className="task" key={index}><input type="checkbox"/><span>{task}</span></label>)}</article>
        <article id="chat" className="panel"><div className="chat-heading"><h2>Talk to May</h2><button type="button" className="clear-chat" onClick={clearConversation} disabled={sending}><RotateCcw size={15}/> New chat</button></div><div className="chat" aria-live="polite">{chat.map((message, index) => <p key={index}><b>{message.role === 'user' ? 'You' : 'May'}:</b> {message.content}</p>)}</div><form onSubmit={sendMessage}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask May…" disabled={sending}/><button type="submit" aria-label="Send message" disabled={sending || !input.trim()}><Send/></button></form><small>{sending ? 'May is thinking…' : apiStatus === 'key-missing' ? 'Backend connected. Add an API key on the server to enable AI replies.' : apiStatus === 'offline' ? 'Backend is offline. Start it with npm run dev:server.' : `May can use the latest 20 messages in this chat for context. ${conversationCount} messages in this session. This chat is not saved.`}</small></article>
      </section>
      <footer><ShieldCheck/> Avoid entering passwords, bank details, or other sensitive information.</footer>
    </main>
  </div>
}
