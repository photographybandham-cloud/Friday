-- One-time, short-lived pairing codes for the local owner workstation.
CREATE TABLE "LocalPairingCode" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "usedAt" TIMESTAMPTZ(3),
    CONSTRAINT "LocalPairingCode_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LocalPairingCode_tokenHash_key" ON "LocalPairingCode"("tokenHash");
CREATE INDEX "LocalPairingCode_userId_expiresAt_idx" ON "LocalPairingCode"("userId", "expiresAt");

ALTER TABLE "LocalPairingCode"
  ADD CONSTRAINT "LocalPairingCode_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
