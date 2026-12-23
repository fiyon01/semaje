import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PingsExperience from "@/components/PingsExperience";

export const metadata = {
  title: "Pings | SEMAJE",
  description: "Short videos, quick ideas and real moments from the SEMAJE community.",
};

export default async function PingsPage({ searchParams }) {
  const params = await searchParams;
  const selectedPingId = typeof params?.ping === "string" ? params.ping : null;
  const startWithComposer = params?.create === "1";
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: profile }, { data: growth }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,avatar_url").eq("id", user.id).maybeSingle(),
    supabase.from("profile_private").select("onboarding_completed").eq("user_id", user.id).maybeSingle(),
  ]);
  if (!growth?.onboarding_completed) redirect("/app/onboarding");

  const { data: rows, error: pingsError } = await supabase
    .from("semaje_pings")
    .select("id,author_id,caption,video_url,created_at")
    .order("created_at", { ascending: false })
    .limit(20);

  let initialPings = [];
  if (!pingsError && rows?.length) {
    const ids = rows.map(row => row.id);
    const authorIds = [...new Set(rows.map(row => row.author_id))];
    const [{ data: people }, { data: resonances }] = await Promise.all([
      supabase.from("profiles").select("id,full_name,username,avatar_url").in("id", authorIds),
      supabase.from("semaje_ping_resonances").select("ping_id,user_id").in("ping_id", ids),
    ]);
    const peopleById = Object.fromEntries((people || []).map(person => [person.id, person]));
    initialPings = rows.map(row => ({
      ...row,
      author: peopleById[row.author_id] || {},
      resonance_count: (resonances || []).filter(item => item.ping_id === row.id).length,
      resonated: (resonances || []).some(item => item.ping_id === row.id && item.user_id === user.id),
    }));
  }

  return <PingsExperience initialPings={initialPings} currentUserId={user.id} currentAuthor={profile || {}} feedUnavailable={Boolean(pingsError)} selectedPingId={selectedPingId} startWithComposer={startWithComposer} />;
}
