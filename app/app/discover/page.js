import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DiscoverFeed from "@/components/DiscoverFeed";
export const metadata={title:"Discover | SEMAJE",description:"Explore interests, ideas and new directions on SEMAJE."};
export default async function DiscoverPage(){const supabase=await createClient();const {data:{user},error}=await supabase.auth.getUser();if(error||!user)redirect("/login");const {data:growth}=await supabase.from("profile_private").select("interests,onboarding_completed").eq("user_id",user.id).maybeSingle();if(!growth||!growth.onboarding_completed)redirect("/app/onboarding");return <DiscoverFeed interests={growth.interests||[]}/>;}
