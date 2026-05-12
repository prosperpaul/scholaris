-- Add Paystack payment reference to fees.
-- This lets us tie a fee row to a specific Paystack transaction
-- and verify payments on the callback / via webhook.
alter table fees add column if not exists payment_reference text;
create index if not exists idx_fees_payment_reference on fees(payment_reference);
