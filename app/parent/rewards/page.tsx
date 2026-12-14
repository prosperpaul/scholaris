import { TrophyRoom } from "@/components/rewards/trophy-room";
import { requireUser } from "@/lib/supabase/auth";
import { getStudent } from "@/lib/supabase/queries";

export default async function ParentRewardsPage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("parent");
  if (!user.profileId) return null;
  const [{ term }, student] = await Promise.all([searchParams, getStudent(user.profileId)]);
  const first = student?.name.split(" ")[0] ?? "Your child";
  return <TrophyRoom studentId={user.profileId} name={first} title={`${first}'s trophy room`} termParam={term} />;
}
