"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 6) {
    redirect("/reset-password?error=Password%20must%20be%20at%20least%206%20characters");
  }
  if (password !== confirm) {
    redirect("/reset-password?error=Passwords%20don%27t%20match");
  }

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) {
    // Recovery session expired or never existed — bounce back.
    redirect("/forgot-password?error=Reset%20link%20expired%20%E2%80%94%20request%20a%20new%20one");
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    redirect(`/reset-password?error=${encodeURIComponent(error.message)}`);
  }

  // Look up the role to land them in the right portal.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", auth.user.id)
    .maybeSingle();

  redirect(`/${(profile as { role?: string } | null)?.role ?? "student"}`);
}
