"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/supabase/auth";

export async function updateProfile(formData: FormData) {
  const user = await requireUser();
  const supabase = await createClient();
  const name = String(formData.get("name") ?? "").trim();

  if (!name) return { ok: false, error: "Name is required." };

  const { error } = await supabase.from("profiles").update({ name }).eq("id", user.id);
  if (error) return { ok: false, error: error.message };

  // Also update the user metadata so future signups echo the new name.
  await supabase.auth.updateUser({ data: { name } });

  revalidatePath("/profile");
  revalidatePath(`/${user.role}`);
  return { ok: true };
}

export async function changePassword(formData: FormData) {
  await requireUser();
  const supabase = await createClient();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };
  if (password !== confirm) return { ok: false, error: "Passwords don't match." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signOutAndRedirect() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
