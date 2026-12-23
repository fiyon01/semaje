import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MemberProfileExperience from "@/components/MemberProfileExperience";

export async function generateMetadata({params}) {
  const {username}=await params;
  const supabase=await createClient();
  const {data}=await supabase.from("profiles").select("full_name,headline").eq("username",username).maybeSingle();
  return {title:data?((data.full_name||username)+" | SEMAJE"):"Member | SEMAJE",description:data?.headline||"Meet a member of the SEMAJE community."};
}

export default async function MemberProfilePage({params}) {
  const {username}=await params;
  const supabase=await createClient();
  const {data:{user},error}=await supabase.auth.getUser();
  if(error||!user) redirect("/login");
  const {data:person}=await supabase.from("profiles").select("id,full_name,username,headline,bio,location,languages,avatar_url,avatar_preset,created_at").eq("username",username).maybeSingle();
  if(!person) notFound();

  const [{data:followRows,error:followError},{data:posts},{data:pings},{data:cards}]=await Promise.all([
    supabase.from("semaje_follows").select("follower_id,following_id").or("follower_id.eq."+person.id+",following_id.eq."+person.id),
    supabase.from("semaje_posts").select("id,kind,body,media_url,created_at").eq("author_id",person.id).order("created_at",{ascending:false}).limit(12),
    supabase.from("semaje_pings").select("id,caption,video_url,created_at").eq("author_id",person.id).order("created_at",{ascending:false}).limit(6),
    supabase.from("semaje_sema_cards").select("id,body,theme,font_style,motion,created_at").eq("author_id",person.id).order("created_at",{ascending:false}).limit(6)
  ]);
  const {data:myFollow}=await supabase.from("semaje_follows").select("following_id").eq("follower_id",user.id).eq("following_id",person.id).maybeSingle();
  const relationships=followRows||[];
  return <MemberProfileExperience person={person} currentUserId={user.id} isSelf={user.id===person.id} isFollowing={Boolean(myFollow)} followers={relationships.filter(row=>row.following_id===person.id).length} following={relationships.filter(row=>row.follower_id===person.id).length} posts={posts||[]} pings={pings||[]} cards={cards||[]} followsAvailable={!followError}/>;
}
