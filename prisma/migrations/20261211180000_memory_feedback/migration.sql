-- Add explicit, owner-controlled memories and response feedback.
CREATE TABLE "PersonalMemory" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "content" VARCHAR(2000) NOT NULL,
    "category" VARCHAR(40) NOT NULL DEFAULT 'general',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "PersonalMemory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResponseFeedback" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "conversationId" UUID,
    "messageId" UUID,
    "rating" INTEGER NOT NULL,
    "comment" VARCHAR(1000),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ResponseFeedback_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PersonalMemory_userId_updatedAt_idx" ON "PersonalMemory"("userId", "updatedAt");
CREATE INDEX "ResponseFeedback_userId_createdAt_idx" ON "ResponseFeedback"("userId", "createdAt");
CREATE INDEX "ResponseFeedback_conversationId_idx" ON "ResponseFeedback"("conversationId");

ALTER TABLE "PersonalMemory"
  ADD CONSTRAINT "PersonalMemory_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ResponseFeedback"
  ADD CONSTRAINT "ResponseFeedback_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
