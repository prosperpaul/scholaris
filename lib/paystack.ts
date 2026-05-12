/**
 * Thin server-side wrapper around the Paystack REST API.
 *
 * Docs: https://paystack.com/docs/api
 *
 * All amounts are in the lowest currency unit (kobo for NGN, cents for USD/ZAR/GHS).
 * Multiply your major-unit amount by 100 before calling.
 */

const PAYSTACK_BASE = "https://api.paystack.co";

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    throw new Error(
      "PAYSTACK_SECRET_KEY missing — add it to .env.local. Get one from paystack.com/dashboard/settings/developers"
    );
  }
  return key;
}

interface InitializeArgs {
  email: string;
  /** Amount in kobo. */
  amount: number;
  reference: string;
  /** Where to redirect after the user completes (or cancels) payment. */
  callbackUrl: string;
  metadata?: Record<string, unknown>;
}

export interface InitializeResult {
  authorization_url: string;
  access_code: string;
  reference: string;
}

export async function initializeTransaction(args: InitializeArgs): Promise<InitializeResult> {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: args.email,
      amount: args.amount,
      reference: args.reference,
      callback_url: args.callbackUrl,
      metadata: args.metadata,
    }),
    cache: "no-store",
  });

  const json = (await res.json()) as {
    status: boolean;
    message: string;
    data?: InitializeResult;
  };

  if (!res.ok || !json.status || !json.data) {
    throw new Error(json.message || `Paystack initialize failed (${res.status})`);
  }
  return json.data;
}

export interface VerifyResult {
  status: "success" | "failed" | "abandoned" | string;
  reference: string;
  amount: number;
  currency: string;
  paid_at: string | null;
  metadata?: Record<string, unknown> | null;
  customer: { email: string };
}

export async function verifyTransaction(reference: string): Promise<VerifyResult> {
  const res = await fetch(`${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secretKey()}` },
    cache: "no-store",
  });

  const json = (await res.json()) as {
    status: boolean;
    message: string;
    data?: VerifyResult;
  };

  if (!res.ok || !json.status || !json.data) {
    throw new Error(json.message || `Paystack verify failed (${res.status})`);
  }
  return json.data;
}

/**
 * Validates a Paystack webhook signature.
 * Paystack signs the raw request body with HMAC-SHA512 using your secret key.
 */
export async function verifyWebhookSignature(rawBody: string, signature: string | null): Promise<boolean> {
  if (!signature) return false;
  const { createHmac } = await import("node:crypto");
  const expected = createHmac("sha512", secretKey()).update(rawBody).digest("hex");
  return expected === signature;
}
