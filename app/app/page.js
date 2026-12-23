import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HomeExperience from "@/components/HomeExperience";

export const metadata = {
  title: "Home | SEMAJE",
  description: "Your space to share ideas, learn in public and find your people.",
};

export default async function AppHomePage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");

  const [{ data: profile }, { data: growth }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,username,avatar_url").eq("id", user.id).maybeSingle(),
    supabase.from("profile_private").select("interests,onboarding_completed").eq("user_id", user.id).maybeSingle(),
  ]);
  if (!growth || !growth.onboarding_completed) redirect("/app/onboarding");

  const { data: rows, error: feedError } = await supabase
    .from("semaje_posts")
    .select("id,author_id,kind,body,media_url,media_alt,created_at")
    .order("created_at", { ascending: false })
    .limit(30);

  let initialPosts = [];
  if (!feedError && rows?.length) {
    const postIds = rows.map(row => row.id);
    const authorIds = [...new Set(rows.map(row => row.author_id))];
    const [{ data: people }, { data: resonances }, { data: keeps }, { data: replies }] = await Promise.all([
      supabase.from("profiles").select("id,full_name,username,avatar_url").in("id", authorIds),
      supabase.from("semaje_resonances").select("post_id,user_id").in("post_id", postIds),
      supabase.from("semaje_keeps").select("post_id").eq("user_id", user.id).in("post_id", postIds),
      supabase.from("semaje_replies").select("post_id").in("post_id", postIds),
    ]);
    const peopleById = Object.fromEntries((people || []).map(person => [person.id, person]));
    initialPosts = rows.map(row => ({
      ...row,
      author: peopleById[row.author_id] || {},
      resonance_count: (resonances || []).filter(item => item.post_id === row.id).length,
      resonated: (resonances || []).some(item => item.post_id === row.id && item.user_id === user.id),
      kept: (keeps || []).some(item => item.post_id === row.id),
      reply_count: (replies || []).filter(item => item.post_id === row.id).length,
    }));
  }

  const { data: pingRows, error: pingsError } = await supabase
    .from("semaje_pings")
    .select("id,author_id,caption,video_url,created_at")
    .order("created_at", { ascending: false })
    .limit(10);

  let initialPings = [];
  if (!pingsError && pingRows?.length) {
    const pingAuthorIds = [...new Set(pingRows.map(row => row.author_id))];
    const { data: pingPeople } = await supabase
      .from("profiles")
      .select("id,full_name,username,avatar_url")
      .in("id", pingAuthorIds);
    const pingPeopleById = Object.fromEntries((pingPeople || []).map(person => [person.id, person]));
    initialPings = pingRows.map(row => ({
      ...row,
      author: pingPeopleById[row.author_id] || {},
    }));
  }

  const { data: cardRows, error: cardsError } = await supabase
    .from("semaje_sema_cards")
    .select("id,author_id,body,theme,font_style,motion,created_at")
    .order("created_at", { ascending: false })
    .limit(8);

  let initialSemaCards = [];
  if (!cardsError && cardRows?.length) {
    const cardAuthorIds = [...new Set(cardRows.map(row => row.author_id))];
    const { data: cardPeople } = await supabase
      .from("profiles")
      .select("id,full_name,username,avatar_url")
      .in("id", cardAuthorIds);
    const cardPeopleById = Object.fromEntries((cardPeople || []).map(person => [person.id, person]));
    initialSemaCards = cardRows.map(row => ({ ...row, author: cardPeopleById[row.author_id] || {} }));
  }

  const { data: followRows, error: followError } = await supabase
    .from("semaje_follows")
    .select("following_id")
    .eq("follower_id", user.id)
    .limit(200);
  const followingIds = (followRows || []).map(row => row.following_id);
  const excludedIds = [user.id, ...followingIds];
  let suggestedPeople = [];
  let suggestionsError = Boolean(followError);

  // Prefer second-degree connections: members followed by people this user already follows.
  if (followingIds.length && !followError) {
    const { data: mutualRows, error: mutualError } = await supabase
      .from("semaje_follows")
      .select("following_id")
      .in("follower_id", followingIds)
      .neq("following_id", user.id)
      .limit(800);
    if (!mutualError && mutualRows?.length) {
      const counts = {};
      mutualRows.forEach(row => {
        if (!excludedIds.includes(row.following_id)) counts[row.following_id] = (counts[row.following_id] || 0) + 1;
      });
      const rankedIds = Object.keys(counts).sort((a,b) => counts[b] - counts[a]).slice(0,8);
      if (rankedIds.length) {
        const { data: rankedProfiles, error: rankedError } = await supabase
          .from("profiles")
          .select("id,full_name,username,headline,bio,avatar_url,location")
          .in("id", rankedIds);
        if (!rankedError) {
          const byId = Object.fromEntries((rankedProfiles || []).map(person => [person.id,person]));
          suggestedPeople = rankedIds.filter(id => byId[id]).map(id => ({
            ...byId[id],
            suggestion_reason: counts[id] > 1 ? "Followed by " + counts[id] + " people you follow" : "Followed by someone you follow",
            connection_count: counts[id]
          }));
        }
      }
    }
  }

  // New members keep discovery alive for people who are just starting their circle.
  if (suggestedPeople.length < 4 && !followError) {
    const omitIds = [...excludedIds, ...suggestedPeople.map(person => person.id)];
    const { data: recentProfiles, error: recentError } = await supabase
      .from("profiles")
      .select("id,full_name,username,headline,bio,avatar_url,location")
      .not("id", "in", "(" + omitIds.join(",") + ")")
      .order("created_at", { ascending: false })
      .limit(4 - suggestedPeople.length);
    if (recentError) suggestionsError = true;
    else suggestedPeople = [...suggestedPeople, ...(recentProfiles || []).map(person => ({...person,suggestion_reason:"Recently joined SEMAJE"}))];
  }

  const fullName = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "there";
  const firstName = fullName.trim().split(/\s+/)[0] || "there";

  return (
    <HomeExperience
      profile={profile || {}}
      firstName={firstName}
      interests={growth.interests || []}
      initialPosts={initialPosts}
      feedUnavailable={Boolean(feedError)}
      initialPings={initialPings}
      pingsUnavailable={Boolean(pingsError)}
      initialSemaCards={initialSemaCards}
      cardsUnavailable={Boolean(cardsError)}
      currentUserId={user.id}
      suggestedPeople={suggestionsError?[]:(suggestedPeople||[])} connectionAvailable={!followError}
    />
  );
}
