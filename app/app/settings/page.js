import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import SettingsExperience from "@/components/SettingsExperience";
export const metadata={title:"Settings | SEMAJE",description:"Manage your SEMAJE account and security."};
export default async function SettingsPage(){
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect("/login");
 const {data:profile}=await supabase.from("profiles").select("full_name,username,avatar_url").eq("id",user.id).maybeSingle();
 return <SettingsExperience email={user.email||""} profile={profile||{}}/>;
}
