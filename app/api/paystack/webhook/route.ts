import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { verifyWebhookSignature } from "@/lib/paystack";

/**
 * Paystack webhook receiver.
 *
 * Paystack POSTs JSON events here on payment lifecycle changes. We trust the
 * `charge.success` event after verifying the HMAC-SHA512 signature header.
 *
 * Configure in Paystack dashboard:
 *   Settings → API Keys & Webhooks → Webhook URL → https://YOUR_DOMAIN/api/paystack/webhook
 *
 * For local testing, expose your dev server with ngrok:
 *   ngrok http 3000
 * and use the resulting https URL as the webhook target.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  const valid = await verifyWebhookSignature(rawBody, signature);
  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { event?: string; data?: { reference?: string; status?: string; amount?: number; paid_at?: string } };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Bad JSON" }, { status: 400 });
  }

  if (event.event !== "charge.success" || !event.data?.reference) {
    // Acknowledge other events so Paystack doesn't keep retrying.
    return NextResponse.json({ received: true });
  }

  const supabase = await createClient();
  const reference = event.data.reference;

  const { data: fee } = await supabase
    .from("fees")
    .select("id, amount, status")
    .eq("payment_reference", reference)
    .maybeSingle();

  if (!fee) return NextResponse.json({ received: true, note: "no matching fee" });
  const typedFee = fee as { id: string; amount: number | string; status: string };
  if (typedFee.status === "paid") {
    return NextResponse.json({ received: true, note: "already paid" });
  }

  // Amount-tampering check — Paystack reports amount in kobo.
  const expectedKobo = Math.round(Number(typedFee.amount) * 100);
  if (event.data.amount && event.data.amount !== expectedKobo) {
    return NextResponse.json({ error: "amount mismatch" }, { status: 400 });
  }

  await supabase
    .from("fees")
    .update({
      status: "paid",
      paid_at: (event.data.paid_at ?? new Date().toISOString()).slice(0, 10),
    })
    .eq("id", typedFee.id);

  return NextResponse.json({ received: true, marked: true });
}
