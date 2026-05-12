import { redirect } from "next/navigation";
import { getOptionalUser } from "@/lib/supabase/auth";

export default async function HomePage() {
  const user = await getOptionalUser();
  redirect(user ? `/${user.role}` : "/login");
}
