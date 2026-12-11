# FRIDAY — Personal Assistant Prototype

FRIDAY is a React + TypeScript + Vite workspace with a Node.js API for OpenAI or Gemini chat.

## Included
- Dashboard modules for Personal Finance, Career & Work, Photography Growth, Daily Planning, and Research
- Chat UI connected to the backend API
- Time-aware Operator greeting with a local Piper neural voice (English and Telugu) and replay fallback
- Specialist agent registry and sequential agent-to-agent handoffs coordinated by FRIDAY
- Agent command-centre cards showing real final execution statuses
- Agent architecture and privacy boundaries documented in `docs/agent-architecture.md`
- Owner-scoped conversation history stored in PostgreSQL and restored on sign-in
- Local task list (in-memory only)
- Provider selection through environment variables
- Optional offline bilingual Piper text-to-speech; speech generation runs on the machine hosting the backend

## Current limitations
- Account authentication and secure session handling are implemented; tasks remain in the current browser session
- Operator nickname is stored on the account profile
- No remote laptop access, email sending, online purchasing, or local-app control
- Do not enter passwords, bank credentials, API keys, or other sensitive information in chat

## Run locally

Requires Node.js 20+ and npm.

1. Clone the repository and open its root folder in a terminal.
2. Run `npm install`.
3. Copy `server/.env.example` to a file named `.env` in the repository root.
4. Set `DATABASE_URL` for your PostgreSQL database and `AI_PROVIDER=gemini` or `AI_PROVIDER=openai`, then add the matching API key and model.
5. Apply the additive profile-schema update with `npx prisma db push` (adds an optional `nickname` column; it does not change password hashes).
6. Start the API in one terminal: `npm run dev:server` (default port 8787).
7. Start the frontend in another terminal: `npm run dev`.
8. Open the Vite URL printed in the frontend terminal.

Never put provider API keys in browser-side files or commit the root `.env` file. The backend reads environment variables from the process working directory.

## Network privacy defaults

- The Vite development and preview servers bind to `127.0.0.1` by default.
- The FRIDAY API also binds to `127.0.0.1` by default. This keeps the app available on the same laptop and avoids exposing it to other devices on the local network.
- `API_HOST` can override the API bind address, but do not set it to `0.0.0.0` or a public interface for convenience. Remote/mobile access is not implemented yet and must not be enabled until private-network access, device authorization, TLS, and revocation are implemented and tested.
- Changing CORS origins alone does not make remote access secure.

## Optional free local voice setup (English + Telugu)

FRIDAY can speak using Piper without a paid TTS API. Piper runs on the same machine as the Node backend. For a local development setup, spoken reply text stays on that computer during speech generation. Download the Piper runtime and two female voice model pairs (each model needs both an `.onnx` file and its matching `.onnx.json` config file) once, then keep them on a local drive.

Suggested voices:
- English: Amy, medium quality. [Model](https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx) · [Config](https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_US/amy/medium/en_US-amy-medium.onnx.json)
- Telugu: Maya, medium quality. [Model](https://huggingface.co/rhasspy/piper-voices/resolve/main/te/te_IN/maya/medium/te_IN-maya-medium.onnx) · [Config](https://huggingface.co/rhasspy/piper-voices/resolve/main/te/te_IN/maya/medium/te_IN-maya-medium.onnx.json)

Review the voice model cards and licenses before redistributing the models. Voice quality and speed vary by hardware. FRIDAY routes replies containing Telugu script to the Telugu voice and other replies to English. Hindi can be added later by adding a Hindi model and extending the language allowlist.

Install Piper in a Python environment with `py -m pip install piper-tts`, then verify `piper --help` works in the same terminal used to start the backend. If the command is not on PATH, set `PIPER_COMMAND` to the full path of `piper.exe`. Place the two voice pairs together in a local folder. Set `PIPER_COMMAND`, `PIPER_EN_MODEL`, and `PIPER_TE_MODEL` in the private root `.env`; the example file shows the expected format. Restart `npm run dev:server` after changing `.env`. Never commit model files or `.env`.

For this laptop, use a folder on a drive with enough free space (for example `D:\\FRIDAY\\voice-models`) instead of the nearly full system drive. Each medium model is about 63 MB. The browser still handles microphone speech recognition separately; only FRIDAY's spoken replies use local Piper.

If FRIDAY is deployed to a cloud server later, Piper will run on that server unless a local companion agent is added. Do not assume cloud hosting keeps voice text on your laptop.

## API
- `GET /api/health` reports the selected provider and whether its key is configured. It never returns the key.
- `POST /api/chat` accepts 1–20 user/assistant messages, with the last message from the user.
- `GET /api/conversations?limit=20` lists the authenticated owner's recent conversations.
- `POST /api/conversations` creates a conversation for the authenticated owner.
- `GET /api/conversations/:id/messages` loads only that owner's messages.
- `POST /api/conversations/:id/messages` stores a user or assistant message after verifying conversation ownership.
- `DELETE /api/conversations/:id` deletes only a conversation owned by the authenticated user.
- `PATCH /api/auth/profile` updates the authenticated Operator's optional nickname (maximum 40 characters); send a blank nickname to clear it.
- The backend applies Helmet headers, CORS allowlisting, JSON body limits, rate limiting, and request validation.
- Provider calls are made server-side. There is no silent provider fallback.

If Vite starts on a port other than `5173`, add that exact origin to `ALLOWED_ORIGINS` in the root `.env`, for example `http://localhost:5174`, then restart the backend.

## Tests and build
- Run unit tests: `npm test`
- Run the TypeScript check and production frontend build: `npm run build`

The provider unit tests mock network requests; they do not validate a live provider key, external network connectivity, or Gemini service availability.

## Security before public deployment
Authentication and session isolation are implemented, but public deployment still requires a security review of authorization, abuse controls, secret management, HTTPS, database access, and deployment-specific CORS/rate-limit settings.