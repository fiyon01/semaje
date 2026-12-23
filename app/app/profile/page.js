import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProfileEditor from "@/components/ProfileEditor";
export const metadata = { title: "Your growth identity | SEMAJE" };
export default async function ProfilePage() {
  const supabase=await createClient();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user) redirect("/login");
  const [{data:profile},{data:privateProfile}]=await Promise.all([
    supabase.from("profiles").select("full_name,username,headline,bio,location,languages,avatar_url,avatar_preset").eq("id",user.id).maybeSingle(),
    supabase.from("profile_private").select("interests,passions,goals,skills,learning_preferences,aspirations").eq("user_id",user.id).maybeSingle()
  ]);
  return <ProfileEditor user={{id:user.id,email:user.email,user_metadata:user.user_metadata}} profile={profile||{}} privateProfile={privateProfile||{}}/>;
}
