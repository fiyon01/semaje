import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ConnectDirectory from "@/components/ConnectDirectory";
export const metadata = { title: "Connect | SEMAJE", description: "Discover people and shared interests on SEMAJE." };
export default async function ConnectPage() {
  const supabase=await createClient();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user) redirect("/login");
  const [{data:members},{data:growth}] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,headline,bio,location,avatar_url,public_interests").neq("id",user.id).not("username","is",null).order("full_name",{ascending:true}).limit(60),
    supabase.from("profile_private").select("interests,onboarding_completed").eq("user_id",user.id).maybeSingle()
  ]);
  if(!growth||!growth.onboarding_completed) redirect("/app/onboarding");
  const ids=(members||[]).map(person=>person.id);
  let interestsById={};
  if(ids.length) {
    const {data:growthRows}=await supabase.from("profile_private").select("user_id,interests").in("user_id",ids);
    interestsById=Object.fromEntries((growthRows||[]).map(row=>[row.user_id,row.interests||[]]));
  }
  const visibleMembers=(members||[]).map(person=>({...person,interests:interestsById[person.id]||[]}));
  return <ConnectDirectory members={visibleMembers} myInterests={growth.interests||[]}/>;
}