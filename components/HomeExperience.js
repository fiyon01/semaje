"use client";

import Link from "next/link";
import { useState } from "react";
import { House, Compass, Users, Clapperboard, Settings, UserRound, Search, Plus, Sparkles } from "lucide-react";
import SignOutButton from "@/components/SignOutButton";
import SemaFeed from "@/components/SemaFeed";
import PingsRail from "@/components/PingsRail";

const navigation = [
  { href: "/app", label: "Home", icon: House },
  { href: "/app/discover", label: "Discover", icon: Compass },
  { href: "/app/connect", label: "Connect", icon: Users },
  { href: "/app/circle", label: "My Circle", icon: UserRound },
  { href: "/app/pings", label: "Pings", icon: Clapperboard },
];

export default function HomeExperience({
  profile, firstName, interests = [], initialPosts, feedUnavailable,
  initialPings, pingsUnavailable, initialSemaCards, cardsUnavailable,
  currentUserId, suggestedPeople = [], connectionAvailable = true,
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const avatar = profile?.avatar_url;
  const initials = firstName?.slice(0, 1)?.toUpperCase() || "S";

  return (
    <main className="semaje-home sh-redesign sh-home-rebuilt">
      <header className="sh-global-header">
        <div className="sh-global-header-inner">
          <Link href="/app" className="sh-global-brand"><span className="sh-logo-mark">s<span>.</span></span><b>semaje</b></Link>
          <nav className="sh-global-nav" aria-label="Main navigation">
            {navigation.map(({href,label,icon:Icon}) => <Link key={href} href={href} className={href === "/app" ? "active" : ""}><Icon size={16}/><span>{label}</span></Link>)}
          </nav>
          <div className="sh-global-actions">
            <Link href="/app/discover" className="sh-global-search" aria-label="Explore"><Search size={17}/></Link>
            <button type="button" className="sh-story-trigger" onClick={() => setCreateOpen(true)}><Plus size={16}/><span>Story yako</span></button>
            <Link href="/app/settings" className="sh-global-settings" aria-label="Settings"><Settings size={17}/></Link>
            <Link href="/app/profile" className="sh-global-avatar" aria-label="Your profile">{avatar ? <img src={avatar} alt=""/> : initials}</Link>
            <SignOutButton/>
          </div>
        </div>
      </header>

      <div className="sh-home-wrap">
        <section className="sh-home-intro">
          <div><span className="sh-home-eyebrow"><i/> YOUR SPACE, YOUR PACE</span><h1>Good to see you, {firstName}<span>.</span></h1><p>What’s happening around you today?</p></div>
          <Link href="/app/connect" className="sh-home-discover"><Sparkles size={15}/> Find people to follow</Link>
        </section>

        <section className="sh-home-pings">
          <div className="sh-home-section-head"><div><span>QUICK MOMENTS</span><h2>Catch up on Pings</h2></div><Link href="/app/pings">See all Pings <span>↗</span></Link></div>
          <PingsRail initialPings={initialPings || []} initialSemaCards={initialSemaCards || []} unavailable={pingsUnavailable} cardsUnavailable={cardsUnavailable} currentAuthor={profile}/>
        </section>

        <section className="sh-home-stream">
          <div className="sh-home-section-head"><div><span>THE COMMUNITY</span><h2>The Sema stream</h2><p>Thoughts, questions, lessons and little wins from people on SEMAJE.</p></div><span className="sh-home-live"><i/> LIVE CONVERSATIONS</span></div>
          <SemaFeed initialPosts={initialPosts} currentUserId={currentUserId} currentAuthor={profile} feedUnavailable={feedUnavailable} suggestedPeople={suggestedPeople} connectionAvailable={connectionAvailable} createOpen={createOpen} onCreateClose={() => setCreateOpen(false)} />
        </section>
      </div>

      <nav className="sh-home-mobile-nav" aria-label="Mobile navigation">
        <Link href="/app"><House size={18}/><span>Home</span></Link>
        <Link href="/app/discover"><Compass size={18}/><span>Discover</span></Link>
        <Link href="/app/connect"><Users size={18}/><span>Connect</span></Link>
        <Link href="/app/circle"><UserRound size={18}/><span>Circle</span></Link>
        <Link href="/app/settings"><Settings size={18}/><span>Settings</span></Link>
      </nav>
    </main>
  );
}
