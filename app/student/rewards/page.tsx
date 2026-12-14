import { TrophyRoom } from "@/components/rewards/trophy-room";
import { requireUser } from "@/lib/supabase/auth";

export default async function StudentRewardsPage({ searchParams }: { searchParams: Promise<{ term?: string }> }) {
  const user = await requireUser("student");
  if (!user.profileId) return null;
  const { term } = await searchParams;
  return <TrophyRoom studentId={user.profileId} name={user.name.split(" ")[0]} title="My trophy room" termParam={term} />;
}
