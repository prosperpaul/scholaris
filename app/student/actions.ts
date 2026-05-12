"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";
import { initializeTransaction, verifyTransaction } from "@/lib/paystack";

/**
 * Starts a Paystack checkout for the given fee row.
 * Returns the authorization URL the client should redirect to.
 */
export async function startFeePayment(formData: FormData) {
  const user = await requireUser();
  if (user.role !== "student" && user.role !== "parent") {
    return { ok: false, error: "Only students or parents can pay fees." };
  }

  const feeId = String(formData.get("feeId") ?? "");
  if (!feeId) return { ok: false, error: "Missing fee id." };

  const supabase = await createClient();
  const { data: fee } = await supabase
    .from("fees")
    .select("id, student_id, amount, description, status")
    .eq("id", feeId)
    .maybeSingle();

  if (!fee) return { ok: false, error: "Fee not found." };
  const typedFee = fee as { id: string; student_id: string; amount: number | string; description: string; status: string };
  if (typedFee.status === "paid") return { ok: false, error: "This fee is already paid." };

  // Build callback URL using the incoming request's host so it works both locally and in prod.
  const h = await headers();
  const origin =
    h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const callbackUrl = `${origin}/payment/callback`;

  const reference = `SCHOLARIS_${typedFee.id.slice(0, 8)}_${Date.now()}`;
  const amountKobo = Math.round(Number(typedFee.amount) * 100);

  let init;
  try {
    init = await initializeTransaction({
      email: user.email,
      amount: amountKobo,
      reference,
      callbackUrl,
      metadata: { fee_id: typedFee.id, user_id: user.id, description: typedFee.description },
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Payment init failed." };
  }

  // Stash the reference so the callback page can find the fee even if metadata is lost.
  await supabase.from("fees").update({ payment_reference: reference }).eq("id", typedFee.id);

  return { ok: true, authorization_url: init.authorization_url };
}

/**
 * Verifies a Paystack transaction and, on success, marks the fee paid.
 * Called from /payment/callback after the user returns from Paystack.
 */
export async function verifyAndMarkPaid(reference: string) {
  const supabase = await createClient();
  let verify;
  try {
    verify = await verifyTransaction(reference);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Verification failed." };
  }

  if (verify.status !== "success") {
    return { ok: false, error: `Payment ${verify.status}.` };
  }

  // Find the fee by stored reference (set at initialize-time).
  const { data: fee } = await supabase
    .from("fees")
    .select("id, amount, status")
    .eq("payment_reference", reference)
    .maybeSingle();

  if (!fee) return { ok: false, error: "Fee not found for this reference." };
  const typedFee = fee as { id: string; amount: number | string; status: string };

  // Idempotent — webhooks can fire after the callback already marked it paid.
  if (typedFee.status === "paid") {
    return { ok: true, alreadyPaid: true };
  }

  // Sanity check the amount Paystack confirmed matches what we charged.
  const expectedKobo = Math.round(Number(typedFee.amount) * 100);
  if (verify.amount !== expectedKobo) {
    return {
      ok: false,
      error: `Amount mismatch — expected ${expectedKobo}, Paystack reported ${verify.amount}.`,
    };
  }

  const { error } = await supabase
    .from("fees")
    .update({
      status: "paid",
      paid_at: (verify.paid_at ?? new Date().toISOString()).slice(0, 10),
    })
    .eq("id", typedFee.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/student/fees");
  revalidatePath("/parent/fees");
  revalidatePath("/admin/fees");
  return { ok: true };
}

/**
 * Kept for compatibility with the old mock flow. Routes to the real Paystack init.
 */
export async function payFee(formData: FormData) {
  const res = await startFeePayment(formData);
  if (!res.ok) return res;
  redirect(res.authorization_url!);
}
