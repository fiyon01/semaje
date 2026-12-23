"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Search, UserPlus, Users, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function initials(person) {
  return (person.full_name || person.username || "S")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase();
}

function PersonCard({ person, following, busy, onToggle }) {
  return (
    <article className="connect-person-card">
      <div className="connect-person-top">
        <Link href={"/app/members/"+encodeURIComponent(person.username||person.id)} className="connect-person-avatar-link"><div className="connect-avatar">
          {person.avatar_url ? <img src={person.avatar_url} alt="" /> : <span>{initials(person)}</span>}
        </div></Link>
        <div className="connect-person-identity">
          <Link href={"/app/members/"+encodeURIComponent(person.username||person.id)}><h3>{person.full_name || person.username || "SEMAJE member"}</h3></Link>
          <span>@{person.username || "member"}</span>
        </div>
        <span className="connect-person-spark" aria-hidden="true">✳</span>
      </div>
      {person.headline ? <p className="connect-person-headline">{person.headline}</p> : null}
      {person.bio ? <p className="connect-person-bio">{person.bio}</p> : <p className="connect-person-bio connect-bio-muted">A member of the SEMAJE community.</p>}
      <div className="connect-person-meta">
        {person.location ? <span>{person.location}</span> : <span>On SEMAJE</span>}
      </div>
      <button
        type="button"
        className={following ? "connect-follow-button following" : "connect-follow-button"}
        disabled={busy}
        onClick={() => onToggle(person)}
      >
        {following ? <><Check size={15} /> Following</> : <><UserPlus size={15} /> Follow</>}
      </button>
    </article>
  );
}

export default function ConnectExperience({ userId, initialPeople = [], initialFollowingIds = [], initialFollowingPeople = [], connectionAvailable = true }) {
  const [supabase] = useState(() => createClient());
  const [people, setPeople] = useState(initialPeople);
  const [followingPeople, setFollowingPeople] = useState(initialFollowingPeople);
  const [followingIds, setFollowingIds] = useState(initialFollowingIds);
  const [activeTab, setActiveTab] = useState("discover");
  const [query, setQuery] = useState("");
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [busyIds, setBusyIds] = useState([]);
  const [notice, setNotice] = useState("");
  const [peopleModalOpen, setPeopleModalOpen] = useState(false);

  useEffect(() => {
    if (!peopleModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKeyDown(event) {
      if (event.key === "Escape") setPeopleModalOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [peopleModalOpen]);

  function openPeopleFinder() {
    setActiveTab("discover");
    setPeopleModalOpen(true);
  }

  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setPeople(initialPeople);
      setSearchError("");
      setLoadingSearch(false);
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setLoadingSearch(true);
      setSearchError("");
      const pattern = `%${term}%`;
      const [nameResult, usernameResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("id,full_name,username,headline,bio,avatar_url,location")
          .neq("id", userId)
          .ilike("full_name", pattern)
          .order("created_at", { ascending: false })
          .limit(36),
        supabase
          .from("profiles")
          .select("id,full_name,username,headline,bio,avatar_url,location")
          .neq("id", userId)
          .ilike("username", pattern)
          .order("created_at", { ascending: false })
          .limit(36),
      ]);
      if (!active) return;
      if (nameResult.error || usernameResult.error) {
        setSearchError("We couldn't complete that search. Please try again.");
      } else {
        const combined = [...(nameResult.data || []), ...(usernameResult.data || [])];
        setPeople([...new Map(combined.map(person => [person.id, person])).values()]);
      }
      setLoadingSearch(false);
    }, 280);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, initialPeople, supabase, userId]);

  const visiblePeople = useMemo(() => {
    if (activeTab === "following") {
      const term = query.trim().toLowerCase();
      return followingPeople.filter(person =>
        !term || [person.full_name, person.username, person.headline, person.bio, person.location]
          .filter(Boolean).join(" ").toLowerCase().includes(term)
      );
    }
    return people;
  }, [activeTab, followingPeople, people, query]);

  async function toggleFollow(person) {
    if (!connectionAvailable || busyIds.includes(person.id)) return;
    const isFollowing = followingIds.includes(person.id);
    setBusyIds(current => [...current, person.id]);
    setNotice("");

    const result = isFollowing
      ? await supabase.from("semaje_follows").delete().eq("follower_id", userId).eq("following_id", person.id)
      : await supabase.from("semaje_follows").insert({ follower_id: userId, following_id: person.id });

    if (result.error) {
      setNotice("That didn't go through. Please try again.");
    } else if (isFollowing) {
      setFollowingIds(current => current.filter(id => id !== person.id));
      setFollowingPeople(current => current.filter(item => item.id !== person.id));
      setNotice(`You unfollowed ${person.full_name || person.username || "this member"}.`);
    } else {
      setFollowingIds(current => [...current, person.id]);
      setFollowingPeople(current => [person, ...current.filter(item => item.id !== person.id)]);
      setNotice(`You're now following ${person.full_name || person.username || "this member"}.`);
    }

    setBusyIds(current => current.filter(id => id !== person.id));
  }

  return (
    <main className="connect-page">
      <header className="connect-header">
        <Link href="/app" className="connect-brand"><span className="connect-brand-mark">s<span>.</span></span> semaje</Link>
        <nav className="connect-header-nav" aria-label="Main navigation">
          <Link href="/app">Home</Link>
          <Link href="/app/discover">Discover</Link>
          <Link href="/app/profile">Your profile ↗</Link>
        </nav>
      </header>

      <section className="connect-hero">
        <div className="connect-hero-copy">
          <span className="connect-kicker"><i /> PEOPLE MAKE THE JOURNEY</span>
          <h1>Good things<br />happen <em>together.</em></h1>
          <p>Find people who share your curiosity, learn from different perspectives and build connections that go somewhere.</p>
          <div className="connect-hero-actions">
            <button type="button" className="connect-primary-action" onClick={openPeopleFinder}>Discover people <ArrowUpRight size={16}/></button>
            <span className="connect-hero-note"><Users size={16} /><span>Start with a follow. Let the conversation grow from there.</span></span>
          </div>
        </div>
        <div className="connect-hero-art" aria-hidden="true">
          <div className="connect-orbit connect-orbit-one" />
          <div className="connect-orbit connect-orbit-two" />
          <div className="connect-orbit-core">✳</div>
          <span className="connect-float connect-float-a">IDEAS</span>
          <span className="connect-float connect-float-b">PEOPLE</span>
          <span className="connect-float connect-float-c">POSSIBILITY</span>
        </div>
      </section>

      <section className="connect-discovery">
        <div className="connect-section-heading">
          <div>
            <span className="connect-overline">YOUR NEXT CONNECTION</span>
            <h2>Find your <em>people.</em></h2>
            <p>Discover members and choose whose journey you want to follow.</p>
          </div>
          <div className="connect-heading-actions">
            <div className="connect-member-count"><Users size={16} /><span>{followingIds.length} following</span></div>
            <button type="button" className="connect-open-finder" onClick={openPeopleFinder}><Search size={15}/> Open people finder</button>
          </div>
        </div>

        <div className="connect-toolbar">
          <div className="connect-tabs" role="tablist" aria-label="People">
            <button type="button" role="tab" aria-selected={activeTab === "discover"} className={activeTab === "discover" ? "active" : ""} onClick={() => setActiveTab("discover")}>Discover people</button>
            <button type="button" role="tab" aria-selected={activeTab === "following"} className={activeTab === "following" ? "active" : ""} onClick={() => setActiveTab("following")}>Following <span>{followingIds.length}</span></button>
          </div>
          <label className="connect-search">
            <Search size={17} />
            <input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search names or usernames…" aria-label="Search people" />
            {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={15} /></button> : null}
          </label>
        </div>

        {!connectionAvailable ? (
          <div className="connect-setup-notice">
            <b>One quick setup step.</b>
            <p>The Connect database migration has not been applied yet. Run <code>supabase/connect.sql</code> in your Supabase SQL Editor to enable following.</p>
          </div>
        ) : null}
        {notice ? <p className="connect-feedback" role="status">{notice}</p> : null}
        {searchError ? <p className="connect-feedback connect-feedback-error" role="status">{searchError}</p> : null}

        {loadingSearch ? <div className="connect-loading">Looking for people<span>…</span></div> : null}
        {!loadingSearch && visiblePeople.length > 0 ? (
          <div className="connect-people-grid">
            {visiblePeople.map(person => (
              <PersonCard key={person.id} person={person} following={followingIds.includes(person.id)} busy={busyIds.includes(person.id)} onToggle={toggleFollow} />
            ))}
          </div>
        ) : null}
        {!loadingSearch && visiblePeople.length === 0 ? (
          <div className="connect-empty">
            <span>✳</span>
            <h3>{activeTab === "following" ? "Your circle starts here." : "No people found just yet."}</h3>
            <p>{activeTab === "following" ? "When you follow someone, they’ll appear here. Explore members and start building your circle." : "Try another name or username. New connections begin with a little curiosity."}</p>
            {activeTab === "following" ? <button type="button" onClick={() => { setActiveTab("discover"); setQuery(""); }}>Find people <ArrowUpRight size={15} /></button> : null}
          </div>
        ) : null}
        <div className="connect-note"><span>✳</span><p><b>Make it meaningful.</b> Follow people whose ideas, work or learning journeys interest you. Your circle can grow at your own pace.</p></div>
      </section>

      <footer className="connect-footer"><Link href="/app">semaje<span>.</span></Link><span>MORE PEOPLE. MORE PERSPECTIVES. MORE POSSIBILITY.</span></footer>

      {peopleModalOpen ? (
        <div className="connect-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setPeopleModalOpen(false); }}>
          <section className="connect-people-modal" role="dialog" aria-modal="true" aria-labelledby="connect-modal-title">
            <header className="connect-modal-header">
              <div>
                <span className="connect-overline">YOUR NEXT CONNECTION</span>
                <h2 id="connect-modal-title">People worth <em>knowing.</em></h2>
                <p>Explore members, learn a little about them and follow the journeys that interest you.</p>
              </div>
              <button type="button" className="connect-modal-close" onClick={() => setPeopleModalOpen(false)} aria-label="Close people finder"><X size={19}/></button>
            </header>
            <label className="connect-modal-search">
              <Search size={17}/>
              <input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Search by name or username…" aria-label="Search people in the people finder"/>
              {query ? <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={15}/></button> : null}
            </label>
            <div className="connect-modal-results-head">
              <span>{activeTab === "following" ? "YOUR CIRCLE" : "MEMBERS TO DISCOVER"}</span>
              <span>{loadingSearch ? "SEARCHING…" : visiblePeople.length + (visiblePeople.length === 1 ? " PERSON" : " PEOPLE")}</span>
            </div>
            <div className="connect-modal-results">
              {loadingSearch ? <div className="connect-modal-empty">Finding people<span>…</span></div> : null}
              {!loadingSearch && visiblePeople.length ? visiblePeople.map(person => (
                <article className="connect-modal-person" key={person.id}>
                  <Link href={"/app/members/"+encodeURIComponent(person.username||person.id)} className="connect-modal-person-main" onClick={() => setPeopleModalOpen(false)}>
                    <span className="connect-avatar">{person.avatar_url ? <img src={person.avatar_url} alt=""/> : <span>{initials(person)}</span>}</span>
                    <span className="connect-modal-person-copy">
                      <b>{person.full_name || person.username || "SEMAJE member"}</b>
                      <small>@{person.username || "member"}{person.location ? " · " + person.location : ""}</small>
                      <span>{person.headline || person.bio || "A member of the SEMAJE community."}</span>
                    </span>
                  </Link>
                  <button type="button" className={followingIds.includes(person.id) ? "connect-follow-button following" : "connect-follow-button"} disabled={!connectionAvailable || busyIds.includes(person.id)} onClick={() => toggleFollow(person)}>
                    {followingIds.includes(person.id) ? <><Check size={14}/> Following</> : <><UserPlus size={14}/> Follow</>}
                  </button>
                </article>
              )) : null}
              {!loadingSearch && !visiblePeople.length ? <div className="connect-modal-empty"><span>✳</span><b>No matches just yet.</b><p>Try a different name or username, or explore the full member list.</p></div> : null}
            </div>
            <footer className="connect-modal-footer"><span>Get to know someone before you follow.</span><button type="button" onClick={() => setPeopleModalOpen(false)}>Done</button></footer>
          </section>
        </div>
      ) : null}
    </main>
  );
}
