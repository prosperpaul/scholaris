"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("email", email)
    .maybeSingle();

  redirect(`/${profile?.role ?? "student"}`);
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const rawRole = String(formData.get("role") ?? "student");

  // Public signup can never grant admin — only existing admins can promote
  // accounts via /admin/users. Anything outside this allowlist falls back to student.
  const allowed = ["student", "teacher", "parent"] as const;
  const role = (allowed as readonly string[]).includes(rawRole) ? rawRole : "student";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name, role } },
  });
  if (error) {
    redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  }

  // If confirmation is OFF, Supabase returns a session immediately — go straight in.
  if (data.session) {
    redirect(`/${role}`);
  }
  // Otherwise the user must confirm via email before signing in.
  redirect("/login?notice=check_email");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
