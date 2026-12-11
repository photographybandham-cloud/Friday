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
- Explicit owner-controlled memories with edit/delete controls; only approved memories are included in AI context
- Private response feedback stored per owner
- One-time local laptop pairing and expiring mobile device pairing codes with device revocation
- Local task list (in-memory only)
- Provider selection through environment variables
- Optional offline bilingual Piper text-to-speech; speech generation runs on the machine hosting the backend

## Current limitations
- This is a single-owner workspace; public account registration is disabled, and tasks remain in the current browser session
- Local password-free pairing is available using a one-time code generated from the laptop terminal; the existing password login remains as a fallback
- Mobile device pairing is implemented, but mobile access remains unavailable until the owner configures Tailscale Serve and HTTPS
- Operator nickname is stored on the account profile
- No remote laptop access, email sending, online purchasing, or local-app control
- Do not enter passwords, bank credentials, API keys, or other sensitive information in chat

## Run locally

Requires Node.js 20+ and npm.

1. Clone the repository and open its root folder in a terminal.
2. Run `npm install`.
3. Copy `server/.env.example` to a file named `.env` in the repository root.
4. Set `DATABASE_URL` for your PostgreSQL database and `AI_PROVIDER=gemini` or `AI_PROVIDER=openai`, then add the matching API key and model.
5. Synchronize the additive Prisma schema without resetting existing data: `npx prisma db push`.
6. Regenerate Prisma Client: `npx prisma generate`.
7. Start the API in one terminal: `npm run dev:server` (default port 8787).
8. Start the frontend in another terminal: `npm run dev`.
9. Open the Vite URL printed in the frontend terminal.

Never put provider API keys in browser-side files or commit the root `.env` file. The backend reads environment variables from the process working directory.

## Network privacy defaults

- The Vite development and preview servers bind to `127.0.0.1` by default.
- The FRIDAY API also binds to `127.0.0.1` by default. This keeps the app available on the same laptop and avoids exposing it to other devices on the local network.
- `API_HOST` can override the API bind address, but do not set it to `0.0.0.0` or a public interface. Keep the API on loopback.
- Changing CORS origins alone does not make remote access secure.
- The Vite preview server listens on `127.0.0.1:4173` and accepts only Tailscale `*.ts.net` hostnames. Tailscale Serve can proxy it privately with HTTPS; never use Tailscale Funnel.
- Mobile pairing codes are generated only inside an authenticated owner session, expire after five minutes, work once, and create a revocable device session. They are not a substitute for the private VPN.

## Owner pairing and private mobile access

### Pair the laptop without the account password

After the database schema has been synchronized and Prisma Client generated, run `npm run owner:pair` from the repository root. The command asks for the email of the existing FRIDAY owner account, verifies that the account already exists, and prints a random one-time code. It does not create an account or change the password.

Enter that code in the **PAIR THIS LAPTOP** box in the local FRIDAY browser. The code expires after five minutes, is stored only as a hash, and can be used once. Keep the code private. The local pairing endpoint also requires a loopback connection and a localhost origin. The regular password login remains available as a fallback.

### Pair a phone or tablet

Mobile access requires both devices to be signed into the same private Tailscale network. Tailscale Serve keeps the web app available only inside that tailnet and provisions HTTPS; access-control rules on the tailnet still apply. See the [Tailscale Serve documentation](https://tailscale.com/docs/features/tailscale-serve) and [CLI reference](https://tailscale.com/docs/reference/tailscale-cli/serve).

1. Install Tailscale on the FRIDAY laptop and your phone, sign both into your own tailnet, and confirm they can see each other. Enable MagicDNS and HTTPS certificates for the tailnet.
2. Build FRIDAY with `npm run build`.
3. Start the API with `npm run dev:server` and the built frontend with `npm run preview` in separate terminals.
4. In a third terminal, run `tailscale serve --bg 4173`. Tailscale prints a private `https://<device>.<tailnet>.ts.net` address. Confirm it with `tailscale serve status`.
5. Add that exact HTTPS origin to `ALLOWED_ORIGINS` in the private root `.env`, keeping the local origins too. Restart the API. Do not share the URL outside your tailnet.
6. On the laptop, open FRIDAY locally (`http://localhost:5173` for development, or `http://localhost:4173` for preview) and pair/sign in to your existing owner account. In **Approved devices**, enter a name for your phone and generate a one-time code.
7. On your phone, connect Tailscale and open the private HTTPS URL. Enter the code in **PAIR YOUR PHONE OR TABLET**. The API requires the Tailscale Serve identity header as well as the five-minute, single-use code.
8. Manage or revoke paired devices from the laptop's **Approved devices** panel. Revocation deletes that device's active sessions.

Do not expose ports on your router, set `API_HOST=0.0.0.0`, or enable Tailscale Funnel. To stop sharing the preview through Tailscale Serve, run `tailscale serve reset`. The laptop must remain powered on and FRIDAY's API and preview processes must be running.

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
- `/api/memories` supports explicit owner-only memory creation, listing, editing, and deletion. The latest 20 approved memories may be sent to the selected AI provider as chat context.
- `/api/feedback` stores owner-only response ratings and optional comments.
- `/api/auth/local-pair` consumes a five-minute, single-use code generated by `npm run owner:pair` and is restricted to the loopback browser.
- `/api/auth/device-codes` creates a five-minute pairing code from an authenticated owner session; `/api/auth/device-pair` exchanges it for a device-bound session and requires the identity header injected by Tailscale Serve.
- `GET /api/auth/devices` lists approved devices and `DELETE /api/auth/devices/:id` revokes a device and its sessions.
- `PATCH /api/auth/profile` updates the authenticated Operator's optional nickname (maximum 40 characters); send a blank nickname to clear it.
- The backend applies Helmet headers, CORS allowlisting, JSON body limits, rate limiting, and request validation.
- Provider calls are made server-side. There is no silent provider fallback.

If Vite starts on a port other than `5173`, add that exact origin to `ALLOWED_ORIGINS` in the root `.env`, for example `http://localhost:5174`, then restart the backend.

## Tests and build
- Run unit tests: `npm test`
- Run the TypeScript check and production frontend build: `npm run build`

The provider unit tests mock network requests; they do not validate a live provider key, external network connectivity, or Gemini service availability.

## Security before public deployment
FRIDAY is designed for a single-owner private laptop/tailnet setup, not public deployment. Before any wider deployment, complete a security review of authorization, device identity headers, abuse controls, secret management, HTTPS, database access, backup encryption, and deployment-specific CORS/rate-limit settings.