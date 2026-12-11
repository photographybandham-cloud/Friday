-- Ensure the existing optional Operator nickname field is represented in migration history.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "nickname" VARCHAR(40);
