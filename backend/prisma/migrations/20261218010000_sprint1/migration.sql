BEGIN;
-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'BLOCKED', 'DISABLED');

-- CreateEnum
CREATE TYPE "WalletStatus" AS ENUM ('ACTIVE', 'BLOCKED', 'CLOSED');

-- CreateEnum
CREATE TYPE "BatchStatus" AS ENUM ('SUCCESS', 'FAILED');

-- CreateEnum
CREATE TYPE "TxType" AS ENUM ('WELCOME', 'FUNDING', 'WITHDRAWAL', 'TRANSFER');

-- CreateEnum
CREATE TYPE "TxStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED', 'REVERSED');

-- CreateEnum
CREATE TYPE "Direction" AS ENUM ('CREDIT', 'DEBIT');

-- CreateEnum
CREATE TYPE "MailStatus" AS ENUM ('PENDING', 'SENT', 'FAILED');

-- CreateTable
CREATE TABLE "currencies" (
    "code" CHAR(3) NOT NULL,
    "name" TEXT NOT NULL,
    "symbol" TEXT NOT NULL,

    CONSTRAINT "currencies_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "countries" (
    "code" CHAR(2) NOT NULL,
    "name" TEXT NOT NULL,
    "currency_code" CHAR(3) NOT NULL,

    CONSTRAINT "countries_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "first_name" TEXT NOT NULL,
    "last_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "country_code" CHAR(2) NOT NULL,
    "document_type" TEXT NOT NULL,
    "document_number" TEXT NOT NULL,
    "email_verified" BOOLEAN NOT NULL DEFAULT false,
    "status" "UserStatus" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_login_at" TIMESTAMPTZ(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallets" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "currency_code" CHAR(3) NOT NULL,
    "alias" TEXT NOT NULL,
    "cvu" TEXT NOT NULL,
    "balance" DECIMAL(20,2) NOT NULL DEFAULT 0,
    "status" "WalletStatus" NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exchange_rate_providers" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "website" TEXT NOT NULL,
    "priority" INTEGER NOT NULL,

    CONSTRAINT "exchange_rate_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exchange_rate_batches" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "provider_id" UUID NOT NULL,
    "requested_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "BatchStatus" NOT NULL,
    "error_code" TEXT,

    CONSTRAINT "exchange_rate_batches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exchange_rates" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "batch_id" UUID NOT NULL,
    "base_code" CHAR(3) NOT NULL,
    "quote_code" CHAR(3) NOT NULL,
    "rate" DECIMAL(28,12) NOT NULL,
    "quoted_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "exchange_rates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "initiated_by" UUID NOT NULL,
    "type" "TxType" NOT NULL,
    "status" "TxStatus" NOT NULL,
    "currency_code" CHAR(3) NOT NULL,
    "amount" DECIMAL(20,2) NOT NULL,
    "fee" DECIMAL(20,2) NOT NULL DEFAULT 0,
    "fee_currency" CHAR(3) NOT NULL,
    "total_amount" DECIMAL(20,2) NOT NULL,
    "exchange_rate_id" UUID,
    "reference_usd" DECIMAL(20,2),
    "description" TEXT,
    "idempotency_key" TEXT NOT NULL,
    "request_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "failure_reason" TEXT,

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transfers" (
    "transaction_id" UUID NOT NULL,
    "source_wallet_id" UUID NOT NULL,
    "destination_wallet_id" UUID,
    "external_demo" BOOLEAN NOT NULL DEFAULT false,
    "sender_first_name" TEXT NOT NULL,
    "sender_last_name" TEXT NOT NULL,
    "sender_cvu" TEXT NOT NULL,
    "sender_alias" TEXT NOT NULL,
    "sender_bank" TEXT NOT NULL,
    "recipient_first_name" TEXT NOT NULL,
    "recipient_last_name" TEXT NOT NULL,
    "recipient_account" TEXT NOT NULL,
    "recipient_alias" TEXT,
    "recipient_bank" TEXT NOT NULL,

    CONSTRAINT "transfers_pkey" PRIMARY KEY ("transaction_id")
);

-- CreateTable
CREATE TABLE "movements" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "transaction_id" UUID NOT NULL,
    "wallet_id" UUID NOT NULL,
    "direction" "Direction" NOT NULL,
    "amount" DECIMAL(20,2) NOT NULL,
    "balance_before" DECIMAL(20,2) NOT NULL,
    "balance_after" DECIMAL(20,2) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_logs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "transaction_id" UUID,
    "event" TEXT NOT NULL,
    "recipient" TEXT NOT NULL,
    "dedup_key" TEXT NOT NULL,
    "status" "MailStatus" NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "next_retry_at" TIMESTAMPTZ(3),
    "provider_message_id" TEXT,
    "error_code" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sent_at" TIMESTAMPTZ(3),

    CONSTRAINT "email_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_country_code_document_type_document_number_key" ON "users"("country_code", "document_type", "document_number");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_hash_key" ON "sessions"("token_hash");

-- CreateIndex
CREATE INDEX "sessions_user_id_expires_at_idx" ON "sessions"("user_id", "expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_alias_key" ON "wallets"("alias");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_cvu_key" ON "wallets"("cvu");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_user_id_currency_code_key" ON "wallets"("user_id", "currency_code");

-- CreateIndex
CREATE UNIQUE INDEX "exchange_rate_providers_name_key" ON "exchange_rate_providers"("name");

-- CreateIndex
CREATE UNIQUE INDEX "exchange_rate_providers_priority_key" ON "exchange_rate_providers"("priority");

-- CreateIndex
CREATE INDEX "exchange_rate_batches_provider_id_requested_at_idx" ON "exchange_rate_batches"("provider_id", "requested_at");

-- CreateIndex
CREATE INDEX "exchange_rates_base_code_quote_code_quoted_at_idx" ON "exchange_rates"("base_code", "quote_code", "quoted_at");

-- CreateIndex
CREATE UNIQUE INDEX "exchange_rates_batch_id_base_code_quote_code_key" ON "exchange_rates"("batch_id", "base_code", "quote_code");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_initiated_by_idempotency_key_key" ON "transactions"("initiated_by", "idempotency_key");

-- CreateIndex
CREATE INDEX "movements_wallet_id_created_at_id_idx" ON "movements"("wallet_id", "created_at", "id");

-- CreateIndex
CREATE UNIQUE INDEX "movements_transaction_id_wallet_id_key" ON "movements"("transaction_id", "wallet_id");

-- CreateIndex
CREATE UNIQUE INDEX "email_logs_dedup_key_key" ON "email_logs"("dedup_key");

-- CreateIndex
CREATE INDEX "email_logs_status_next_retry_at_idx" ON "email_logs"("status", "next_retry_at");

-- AddForeignKey
ALTER TABLE "countries" ADD CONSTRAINT "countries_currency_code_fkey" FOREIGN KEY ("currency_code") REFERENCES "currencies"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_country_code_fkey" FOREIGN KEY ("country_code") REFERENCES "countries"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_currency_code_fkey" FOREIGN KEY ("currency_code") REFERENCES "currencies"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exchange_rate_batches" ADD CONSTRAINT "exchange_rate_batches_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "exchange_rate_providers"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exchange_rates" ADD CONSTRAINT "exchange_rates_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "exchange_rate_batches"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exchange_rates" ADD CONSTRAINT "exchange_rates_base_code_fkey" FOREIGN KEY ("base_code") REFERENCES "currencies"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "exchange_rates" ADD CONSTRAINT "exchange_rates_quote_code_fkey" FOREIGN KEY ("quote_code") REFERENCES "currencies"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_initiated_by_fkey" FOREIGN KEY ("initiated_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_currency_code_fkey" FOREIGN KEY ("currency_code") REFERENCES "currencies"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_fee_currency_fkey" FOREIGN KEY ("fee_currency") REFERENCES "currencies"("code") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_exchange_rate_id_fkey" FOREIGN KEY ("exchange_rate_id") REFERENCES "exchange_rates"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_source_wallet_id_fkey" FOREIGN KEY ("source_wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "transfers" ADD CONSTRAINT "transfers_destination_wallet_id_fkey" FOREIGN KEY ("destination_wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "movements" ADD CONSTRAINT "movements_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "movements" ADD CONSTRAINT "movements_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "email_logs" ADD CONSTRAINT "email_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "email_logs" ADD CONSTRAINT "email_logs_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;
-- Reglas de integridad adicionales a las relaciones Prisma.
CREATE UNIQUE INDEX users_email_normalized ON users (lower(trim(email)));
CREATE UNIQUE INDEX wallets_alias_normalized ON wallets (lower(trim(alias)));
CREATE UNIQUE INDEX one_welcome_per_user ON transactions (initiated_by)
  WHERE type = 'WELCOME' AND status IN ('PENDING','CONFIRMED','REVERSED');
ALTER TABLE sessions ADD CHECK (expires_at > created_at);
ALTER TABLE wallets ADD CHECK (balance >= 0 AND balance <> 'NaN' AND (status <> 'CLOSED' OR balance = 0)),
  ADD CHECK (cvu ~ '^[0-9]{22}$' AND trim(alias) <> '');
ALTER TABLE exchange_rates ADD CHECK (rate > 0 AND rate <> 'NaN' AND base_code <> quote_code);
ALTER TABLE exchange_rate_providers ADD CHECK (priority IN (1,2));
ALTER TABLE transactions ADD CHECK (amount > 0 AND fee >= 0 AND total_amount = amount + fee
  AND total_amount <> 'NaN' AND currency_code = fee_currency),
  ADD CHECK (type <> 'WELCOME' OR (reference_usd IS NOT NULL AND reference_usd = 1000 AND fee = 0 AND
    ((currency_code = 'USD' AND amount = 1000) OR (currency_code <> 'USD' AND exchange_rate_id IS NOT NULL)))),
  ADD CHECK (status <> 'CONFIRMED' OR completed_at IS NOT NULL);
ALTER TABLE transfers ADD CHECK (external_demo = (destination_wallet_id IS NULL)
  AND source_wallet_id IS DISTINCT FROM destination_wallet_id AND sender_cvu <> recipient_account);
ALTER TABLE movements ADD CHECK (amount > 0 AND balance_before >= 0 AND balance_after >= 0
  AND balance_before <> 'NaN' AND balance_after <> 'NaN'
  AND balance_after = balance_before + CASE WHEN direction = 'CREDIT' THEN amount ELSE -amount END);
ALTER TABLE email_logs ADD CHECK (attempts >= 0);
-- Una operación y las billeteras participantes comparten moneda.
CREATE FUNCTION check_wallet_links() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE tx transactions%ROWTYPE;
BEGIN
  SELECT * INTO STRICT tx FROM transactions WHERE id = NEW.transaction_id;
  IF TG_TABLE_NAME = 'transfers' THEN
    IF tx.type <> 'TRANSFER' OR NOT EXISTS (SELECT FROM wallets WHERE id = NEW.source_wallet_id
      AND user_id = tx.initiated_by AND currency_code = tx.currency_code AND cvu = NEW.sender_cvu)
      OR (NOT NEW.external_demo AND NOT EXISTS (SELECT FROM wallets WHERE id = NEW.destination_wallet_id
      AND currency_code = tx.currency_code AND cvu = NEW.recipient_account)) THEN
      RAISE EXCEPTION 'Transferencia incompatible' USING ERRCODE = '23514';
    END IF;
  ELSE
    IF NOT EXISTS (SELECT FROM wallets WHERE id = NEW.wallet_id AND currency_code = tx.currency_code) THEN
      RAISE EXCEPTION 'Moneda incompatible' USING ERRCODE = '23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER validate_transfer BEFORE INSERT OR UPDATE ON transfers FOR EACH ROW EXECUTE FUNCTION check_wallet_links();
CREATE TRIGGER validate_movement BEFORE INSERT OR UPDATE ON movements FOR EACH ROW EXECUTE FUNCTION check_wallet_links();

INSERT INTO currencies (code,name,symbol) VALUES
('ARS','Peso argentino','$'),('USD','Dólar estadounidense','US$'),('EUR','Euro','€'),('BRL','Real brasileño','R$');
-- EUR es una regla del simulador para toda la UE.
INSERT INTO countries (code,name,currency_code) VALUES
('AR','Argentina','ARS'),
('US','Estados Unidos','USD'),
('BR','Brasil','BRL'),
('DE','Alemania','EUR'),
('AT','Austria','EUR'),
('BE','Bélgica','EUR'),
('BG','Bulgaria','EUR'),
('CY','Chipre','EUR'),
('HR','Croacia','EUR'),
('DK','Dinamarca','EUR'),
('SK','Eslovaquia','EUR'),
('SI','Eslovenia','EUR'),
('ES','España','EUR'),
('EE','Estonia','EUR'),
('FI','Finlandia','EUR'),
('FR','Francia','EUR'),
('GR','Grecia','EUR'),
('HU','Hungría','EUR'),
('IE','Irlanda','EUR'),
('IT','Italia','EUR'),
('LV','Letonia','EUR'),
('LT','Lituania','EUR'),
('LU','Luxemburgo','EUR'),
('MT','Malta','EUR'),
('NL','Países Bajos','EUR'),
('PL','Polonia','EUR'),
('PT','Portugal','EUR'),
('CZ','Chequia','EUR'),
('RO','Rumanía','EUR'),
('SE','Suecia','EUR');
COMMIT;
