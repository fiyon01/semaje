import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CircleExperience from "@/components/CircleExperience";

export const metadata={title:"My Circle | SEMAJE",description:"The people you choose to keep close on SEMAJE."};
export default async function CirclePage(){
  const supabase=await createClient();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user)redirect("/login");
  const {data:follows,error:followError}=await supabase.from("semaje_follows").select("following_id,created_at").eq("follower_id",user.id).order("created_at",{ascending:false}).limit(500);
  const ids=(follows||[]).map(row=>row.following_id);
  let people=[];
  if(ids.length){
    const {data}=await supabase.from("profiles").select("id,full_name,username,headline,bio,avatar_url,location").in("id",ids);
    const byId=Object.fromEntries((data||[]).map(person=>[person.id,person]));
    people=ids.map(id=>byId[id]).filter(Boolean);
  }
  return <CircleExperience userId={user.id} initialPeople={people} unavailable={Boolean(followError)}/>;
}
