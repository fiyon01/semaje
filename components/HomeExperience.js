"use client";

import Link from "next/link";
import { House, Compass, UserRound, Sparkles, ArrowUpRight, Search, Users, GraduationCap, Radio, Store, Clapperboard } from "lucide-react";
import SignOutButton from "@/components/SignOutButton";
import SemaFeed from "@/components/SemaFeed";
import PingsRail from "@/components/PingsRail";

const soonItems = [
  { label: "Learning", icon: GraduationCap },
  { label: "Live", icon: Radio },
  { label: "Marketplace", icon: Store },
];

export default function HomeExperience({ profile, firstName, interests, initialPosts, feedUnavailable, initialPings, pingsUnavailable, initialSemaCards, cardsUnavailable, currentUserId, suggestedPeople = [], connectionAvailable = true }) {
  const avatar = profile?.avatar_url;
  const initials = firstName?.slice(0, 1)?.toUpperCase() || "S";

  return (
    <main className="semaje-home">
      <aside className="sh-sidebar">
        <Link href="/" className="sh-wordmark"><span className="sh-logo-mark">s<span>.</span></span> semaje</Link>
        <div className="sh-nav-caption">YOUR WORLD</div>
        <nav className="sh-nav" aria-label="Main navigation">
          <Link href="/app" className="is-current"><House size={18} strokeWidth={2.2}/> <span>Home</span><i/></Link>
          <Link href="/app/discover"><Compass size={18}/> <span>Discover</span></Link>
          <Link href="/app/connect"><Users size={18}/> <span>Connect</span></Link>
          <Link href="/app/pings"><Clapperboard size={18}/> <span>Pings</span></Link>
          <Link href="/app/profile"><UserRound size={18}/> <span>Your profile</span></Link>
        </nav>
        <div className="sh-nav-caption sh-nav-caption-spaced">MORE TO COME</div>
        <div className="sh-nav sh-nav-soon">
          {soonItems.map(({label,icon:Icon}) => <div className="sh-soon-link" key={label}><Icon size={18}/><span>{label}</span><small>SOON</small></div>)}
        </div>
        <div className="sh-sidebar-bottom">
          <div className="sh-sidebar-note"><span className="sh-note-spark">✳</span><b>Stay curious.</b><p>There’s always another idea, person or possibility to find.</p></div>
          <div className="sh-account-row">
            <Link href="/app/profile" className="sh-account-avatar">{avatar ? <img src={avatar} alt=""/> : initials}</Link>
            <div className="sh-account-copy"><b>{firstName}</b><span>Your SEMAJE space</span></div>
            <SignOutButton/>
          </div>
        </div>
      </aside>

      <section className="sh-main">
        <header className="sh-topbar">
          <div className="sh-mobile-brand"><span className="sh-logo-mark">s<span>.</span></span> semaje</div>
          <div className="sh-breadcrumb"><span>YOUR WORLD</span><i>/</i> HOME</div>
          <div className="sh-top-actions">
            <Link href="/app/discover" className="sh-search-link"><Search size={16}/><span>Explore SEMAJE</span><kbd>↗</kbd></Link>
            <Link href="/app/profile" className="sh-top-avatar">{avatar ? <img src={avatar} alt=""/> : initials}</Link>
          </div>
        </header>

        <div className="sh-content">
          <section className="sh-hello">
            <div>
              <span className="sh-eyebrow"><i/> YOUR DAY, YOUR WAY</span>
              <h1>Hey, {firstName}<span className="sh-hello-dot">.</span> <span className="sh-wave">✳</span></h1>
              <p>Good things happen when curiosity meets connection. See where yours takes you.</p>
            </div>
            <Link href="/app/discover" className="sh-discover-pill">Find your next spark <ArrowUpRight size={16}/></Link>
          </section>

          <PingsRail initialPings={initialPings || []} initialSemaCards={initialSemaCards || []} unavailable={pingsUnavailable} cardsUnavailable={cardsUnavailable} currentAuthor={profile} />

          <SemaFeed initialPosts={initialPosts} currentUserId={currentUserId} currentAuthor={profile} feedUnavailable={feedUnavailable} suggestedPeople={suggestedPeople} connectionAvailable={connectionAvailable}/>

          <footer className="sh-footer"><span className="sh-footer-logo">semaje<span>.</span></span><span>MAKE ROOM FOR WHAT’S NEXT.</span><Link href="/app/profile">Keep growing, at your pace ↗</Link></footer>
        </div>
      </section>

      <aside className="sh-right-rail">
        <div className="sh-rail-top"><span>YOUR LITTLE CORNER</span><span className="sh-online-dot"/></div>
        <div className="sh-rail-card sh-interest-card">
          <div className="sh-rail-icon"><Sparkles size={17}/></div>
          <span className="sh-overline">THINGS YOU&apos;RE INTO</span>
          <h3>Your curiosity<br/><em>has a home.</em></h3>
          {interests.length ? <div className="sh-interest-tags">{interests.slice(0,7).map(item=><span key={item}>{item}</span>)}</div> : <p>Add a few interests to make discovery feel more like you.</p>}
          <Link href="/app/profile">Shape your interests <ArrowUpRight size={14}/></Link>
        </div>
        <div className="sh-rail-card sh-explore-card">
          <span className="sh-overline">A GOOD PLACE TO START</span><h3>Follow a thread.</h3><p>Pick an interest and see where it leads. You might find a new skill, a fresh perspective or your kind of people.</p>
          <Link href="/app/discover">Go exploring <ArrowUpRight size={14}/></Link>
          <div className="sh-explore-decoration">✳</div>
        </div>
        <div className="sh-rail-bottom"><span>BUILT FOR ALL YOUR SIDES.</span><b>✳</b></div>
      </aside>

      <nav className="sh-mobile-nav" aria-label="Mobile navigation">
        <Link href="/app" className="active"><House size={19}/><span>Home</span></Link>
        <Link href="/app/discover"><Compass size={19}/><span>Discover</span></Link>
        <Link href="/app/connect"><Users size={19}/><span>Connect</span></Link>
        <Link href="/app/pings"><Clapperboard size={19}/><span>Pings</span></Link>
        <Link href="/app/profile"><UserRound size={19}/><span>Profile</span></Link>
      </nav>
    </main>
  );
}
