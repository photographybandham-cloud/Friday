# May authentication and persistence — implementation plan

Status: Proposed for the `feature/may-foundation-stability` branch.

## Goal

Add secure user accounts and durable conversation storage without exposing provider credentials or personal data to the browser. Keep the existing chat provider interface and frontend experience working.

## Architecture decisions

- Database: PostgreSQL, suitable for local development and a future hosted deployment.
- ORM and migrations: Prisma. Schema and migrations are committed so database changes are reviewable and repeatable.
- Password storage: Argon2id password hashing. Never store or log plaintext passwords.
- Authentication: opaque, cryptographically random server-side sessions in PostgreSQL; browser receives only an HttpOnly, Secure-in-production, SameSite cookie.
- Session safety: rotate session identifiers on login, expire inactive sessions, support logout/revocation, and validate Origin/CSRF protections for state-changing requests.
- Authorization: every conversation query is scoped by the authenticated user ID on the server. Never accept an owner/user ID from the browser as authority.
- Privacy: do not log chat content, passwords, session tokens, provider keys, or database credentials. Keep secrets in server environment variables only.
- Validation: validate all request bodies, enforce message and payload size limits, and rate-limit login and chat routes.
- Tests: unit/integration tests for registration, login, logout, session expiry, unauthorized access, cross-user isolation, and conversation persistence.

## Initial data model

- User: id, normalized unique email, password hash, created/updated timestamps.
- Session: id, user id, hashed session token, created/last-seen/expiry timestamps.
- Conversation: id, user id, title, created/updated timestamps.
- Message: id, conversation id, role, content, created timestamp.

Use database foreign keys and indexes. Deleting a user must not accidentally expose or reassign their conversations.

## Delivery sequence

1. Add Prisma, PostgreSQL schema, environment example, and migration workflow.
2. Add registration/login/logout/current-user endpoints and secure session middleware.
3. Add user-scoped conversation and message persistence endpoints.
4. Update the React app to authenticate and load/save conversations.
5. Add security and isolation tests; run `npm test` and `npm run build`.
6. Document local PostgreSQL setup, migration, and rollback steps.

## Safety and rollout

- Keep all work on `feature/may-foundation-stability`; do not change `main`.
- Do not expose the API publicly until authentication, session protections, HTTPS, production secrets, and deployment-specific CORS/rate limits are reviewed.
- Do not commit `.env`, real credentials, database dumps, or personal conversation data.
- Preserve the existing provider tests and AI provider abstraction.
