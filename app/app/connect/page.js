import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConnectDirectory from "@/components/ConnectDirectory";
export const metadata = { title: "Connect | SEMAJE", description: "Discover people and shared interests on SEMAJE." };
export default async function ConnectPage() {
  const supabase=await createClient();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user) redirect("/login");
  const [{data:members, error:membersError},{data:growth, error:growthError}] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,headline,bio,location,avatar_url,public_interests").neq("id",user.id).not("username","is",null).order("full_name",{ascending:true}).limit(60),
    supabase.from("profile_private").select("interests,onboarding_completed").eq("user_id",user.id).maybeSingle()
  ]);
  if(growthError||!growth||!growth.onboarding_completed) redirect("/app/onboarding");
  if(membersError) throw new Error("Unable to load the SEMAJE community right now.");
  const visibleMembers=(members||[]).map(person=>({...person,interests:person.public_interests||[]}));
  return <ConnectDirectory members={visibleMembers} myInterests={growth.interests||[]}/>;
}
