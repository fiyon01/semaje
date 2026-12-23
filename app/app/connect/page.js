import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConnectExperience from "@/components/ConnectExperience";

export const metadata = {
  title: "Connect | SEMAJE",
  description: "Find people, follow ideas and grow your circle on SEMAJE.",
};

export default async function ConnectPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const { data: growth } = await supabase
    .from("profile_private")
    .select("onboarding_completed")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!growth?.onboarding_completed) redirect("/app/onboarding");

  const [{ data: people }, { data: follows, error: followsError }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id,full_name,username,headline,bio,avatar_url,location")
      .neq("id", user.id)
      .order("created_at", { ascending: false })
      .limit(36),
    supabase
      .from("semaje_follows")
      .select("following_id")
      .eq("follower_id", user.id)
      .order("created_at", { ascending: false })
      .limit(200),
  ]);

  const followingIds = (follows || []).map(item => item.following_id);
  let followingPeople = [];
  if (followingIds.length) {
    const { data } = await supabase
      .from("profiles")
      .select("id,full_name,username,headline,bio,avatar_url,location")
      .in("id", followingIds);
    followingPeople = data || [];
  }

  return (
    <ConnectExperience
      userId={user.id}
      initialPeople={people || []}
      initialFollowingIds={followingIds}
      initialFollowingPeople={followingPeople}
      connectionAvailable={!followsError}
    />
  );
}
