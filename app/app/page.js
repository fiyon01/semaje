import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HomeExperience from "@/components/HomeExperience";

export const metadata = {
  title: "Home | SEMAJE",
  description: "Your space to discover ideas, people and possibilities on SEMAJE.",
};

export default async function AppHomePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: profile }, { data: growth }] = await Promise.all([
    supabase.from("profiles").select("full_name,avatar_url").eq("id", user.id).maybeSingle(),
    supabase.from("profile_private").select("interests,onboarding_completed").eq("user_id", user.id).maybeSingle(),
  ]);

  if (!growth || !growth.onboarding_completed) redirect("/app/onboarding");

  const fullName = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "there";
  const firstName = fullName.trim().split(/\s+/)[0] || "there";

  return <HomeExperience profile={profile || {}} firstName={firstName} interests={growth.interests || []}/>;
}
