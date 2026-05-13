import { cache } from "react";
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
 * Internal: loads the current user's profile + linked record.
 *
 * Wrapped with React.cache so multiple callers in the same request
 * (e.g., layout + page) share one round-trip instead of fetching twice.
 */
const loadCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name, email, role")
    .eq("id", auth.user.id)
    .single();

  if (!profile) return null;
  const typed = profile as { id: string; name: string; email: string; role: Role };

  let profileId: string | undefined;
  if (typed.role === "student") {
    const { data: student } = await supabase
      .from("students")
      .select("id")
      .eq("profile_id", typed.id)
      .maybeSingle();
    profileId = (student as { id: string } | null)?.id;
  } else if (typed.role === "teacher") {
    const { data: teacher } = await supabase
      .from("teachers")
      .select("id")
      .eq("profile_id", typed.id)
      .maybeSingle();
    profileId = (teacher as { id: string } | null)?.id;
  } else if (typed.role === "parent") {
    const { data: link } = await supabase
      .from("parent_students")
      .select("student_id")
      .eq("parent_profile_id", typed.id)
      .limit(1)
      .maybeSingle();
    profileId = (link as { student_id: string } | null)?.student_id;
  }

  return {
    id: typed.id,
    email: typed.email,
    name: typed.name,
    role: typed.role,
    profileId,
  };
});

/**
 * Returns the signed-in user's profile, joined with their student/teacher/parent link.
 * Redirects to /login if not signed in or the profile row is missing.
 * Optionally enforces a role and redirects to the user's own portal on mismatch.
 */
export async function requireUser(role?: Role): Promise<SessionUser> {
  const user = await loadCurrentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect(`/${user.role}`);
  return user;
}

/** Same as requireUser() but returns null instead of redirecting. */
export async function getOptionalUser(): Promise<SessionUser | null> {
  return loadCurrentUser();
}
