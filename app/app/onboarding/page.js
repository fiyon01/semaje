import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StoryYako from "@/components/StoryYako";
export const metadata={title:"Story Yako | SEMAJE"};
export default async function OnboardingPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const [{data:profile},{data:privateProfile}]=await Promise.all([
  supabase.from("profiles").select("full_name,username,bio,avatar_url,avatar_preset").eq("id",user.id).maybeSingle(),
  supabase.from("profile_private").select("interests,goals,skills,aspirations").eq("user_id",user.id).maybeSingle()
 ]);
 return <StoryYako user={{id:user.id,user_metadata:user.user_metadata}} profile={profile||{}} privateProfile={privateProfile||{}}/>;
}
