import { redirect } from "next/navigation";
import { createClient } from "./server";
import type { Role } from "@/lib/types";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  /** Linked profile id (student_id, teacher_id, or — for parents — child student_id). */
  profileId?: string;
}

/**
 * Returns the signed-in user's profile, joined with their student/teacher/parent link.
 * Redirects to /login if not signed in or the profile row is missing.
 * Optionally enforces a role and redirects to the user's own portal on mismatch.
 */
export async function requireUser(role?: Role): Promise<SessionUser> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, email, role")
    .eq("id", auth.user.id)
    .single();

  if (!profile) redirect("/login?error=missing_profile");

  if (role && profile.role !== role) {
    redirect(`/${profile.role}`);
  }

  let profileId: string | undefined;
  if (profile.role === "student") {
    const { data: student } = await supabase
      .from("students")
      .select("id")
      .eq("profile_id", profile.id)
      .maybeSingle();
    profileId = student?.id;
  } else if (profile.role === "teacher") {
    const { data: teacher } = await supabase
      .from("teachers")
      .select("id")
      .eq("profile_id", profile.id)
      .maybeSingle();
    profileId = teacher?.id;
  } else if (profile.role === "parent") {
    const { data: link } = await supabase
      .from("parent_students")
      .select("student_id")
      .eq("parent_profile_id", profile.id)
      .limit(1)
      .maybeSingle();
    profileId = link?.student_id;
  }

  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    role: profile.role as Role,
    profileId,
  };
}

/** Same as requireUser() but returns null instead of redirecting. */
export async function getOptionalUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, email, role")
    .eq("id", auth.user.id)
    .single();
  if (!profile) return null;
  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    role: profile.role as Role,
  };
}
