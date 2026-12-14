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
  // Verified locally against the project's JWT signing keys (no network call).
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return null;

  // One round-trip: the profile plus its student / teacher / parent link.
  // The !fk hints are needed because profiles↔students is also reachable
  // through parent_students, which would make the embed ambiguous.
  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "id, name, email, role," +
        " students!students_profile_id_fkey(id)," +
        " teachers!teachers_profile_id_fkey(id)," +
        " parent_students!parent_students_parent_profile_id_fkey(student_id)"
    )
    .eq("id", userId)
    .single();

  // PGRST116 = no profile row, which really means "not signed up properly".
  // Anything else (usually a dropped connection) must not look like being logged
  // out — throw so the error page offers a retry instead of bouncing to /login.
  if (error && error.code !== "PGRST116") {
    throw new Error(`Couldn't load your account: ${error.message}`);
  }
  if (!profile) return null;
  const typed = profile as unknown as {
    id: string;
    name: string;
    email: string;
    role: Role;
    students: { id: string }[];
    teachers: { id: string }[];
    parent_students: { student_id: string }[];
  };

  let profileId: string | undefined;
  if (typed.role === "student") profileId = typed.students[0]?.id;
  else if (typed.role === "teacher") profileId = typed.teachers[0]?.id;
  else if (typed.role === "parent") profileId = typed.parent_students[0]?.student_id;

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

/** For pages/actions shared by several roles (e.g. the library desk: admin + librarian). */
export async function requireAnyRole(roles: readonly Role[]): Promise<SessionUser> {
  const user = await loadCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect(`/${user.role}`);
  return user;
}
