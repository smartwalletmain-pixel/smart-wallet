BEGIN;
ALTER TYPE "UserStatus" ADD VALUE IF NOT EXISTS 'PENDING';
ALTER TABLE users
  ADD COLUMN verification_hash TEXT,
  ADD COLUMN verification_expires_at TIMESTAMPTZ(3),
  ADD COLUMN verification_sent_at TIMESTAMPTZ(3),
  ADD COLUMN verification_attempts INTEGER NOT NULL DEFAULT 0;
COMMIT;
