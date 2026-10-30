# May — First Prototype

A responsive React + TypeScript + Vite front-end prototype for the May personal assistant concept.

## Included in this repository
- Dashboard for Personal Finance, Career & Work, Photography Growth, Daily Planning, and Research
- Demo chat UI (responses are scripted; no real AI provider is connected)
- Task list UI
- Responsive styling

## Important limitations
- No real AI model/API, authentication, cloud database, remote laptop access, email sending, online purchases, or local-app control is connected.
- Tasks in this prototype are demonstration data; do not enter passwords, bank credentials, or other sensitive information.

## Run locally
Requires Node.js 20+ and npm.

1. Clone this private repository.
2. Open a terminal in the repository folder.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL shown in the terminal.

API keys must never be placed in browser code. Secure integrations should be implemented through a backend with authentication and explicit approval for sensitive actions.

## May AI backend foundation

The `server/` directory contains a Node.js API with an explicit provider selector for OpenAI or Gemini.

### Backend setup

1. Install dependencies from the project root:
   `npm install`
2. Copy `server/.env.example` to `server/.env`.
3. Set `AI_PROVIDER=openai` or `AI_PROVIDER=gemini`.
4. Add the matching provider key to `server/.env`. Keep this file private and never commit it.
5. Start the API with `npm run dev:server`. It listens on `http://localhost:8787`.

### API endpoints

- `GET /api/health` reports whether the selected provider key is configured (it never returns the key).
- `POST /api/chat` accepts a `messages` array containing user and assistant text messages.

The backend uses Helmet security headers, a localhost-only default CORS origin, JSON body limits, request rate limiting, and request validation. It does not store chat messages. Only the selected provider is called; there is no silent provider fallback.

### Current limitations

This is the backend foundation only. The existing browser chat UI is not yet connected to it. API keys are not included. Real provider requests require a valid key and may incur provider charges. This prototype does not yet include user authentication, persistent chat storage, production deployment controls, or authorization for laptop actions.
