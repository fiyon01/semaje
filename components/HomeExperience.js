"use client";

import Link from "next/link";
import { useState } from "react";
import { House, Compass, UserRound, Sparkles, Play, ArrowUpRight, Search, Users, GraduationCap, Radio, Store, PenLine } from "lucide-react";
import SignOutButton from "@/components/SignOutButton";

const soonItems = [
  { label: "Connect", icon: Users },
  { label: "Learning", icon: GraduationCap },
  { label: "Live", icon: Radio },
  { label: "Marketplace", icon: Store },
];

export default function HomeExperience({ profile, firstName, interests }) {
  const [activeFeed, setActiveFeed] = useState("For you");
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

          <section className="sh-pings">
            <div className="sh-section-title">
              <div><span className="sh-overline">QUICK MOMENTS · BIG PERSONALITY</span><h2>Pings <span>✳</span></h2></div>
              <span className="sh-coming-label">A NEW WAY TO SHARE · COMING SOON</span>
            </div>
            <div className="sh-ping-preview">
              <div className="sh-ping-art" aria-hidden="true">
                <div className="sh-ping-orbit sh-orbit-one"/><div className="sh-ping-orbit sh-orbit-two"/>
                <div className="sh-ping-play"><Play size={20} fill="currentColor"/></div>
                <span className="sh-ping-sticker sticker-a">15–60 SEC</span><span className="sh-ping-sticker sticker-b">YOUR MOMENT</span>
                <span className="sh-ping-star">✳</span>
              </div>
              <div className="sh-ping-copy"><span className="sh-ping-kicker"><span/> SHORT VIDEO. REAL PEOPLE.</span><h3>Little moments.<br/><em>Big energy.</em></h3><p>Pings will bring quick ideas, mini lessons, behind-the-scenes moments and stories from people across SEMAJE.</p><div className="sh-ping-tags"><span>Show something</span><span>Teach a little</span><span>Make us smile</span></div></div>
              <div className="sh-ping-number">01 <i/> THE NEXT WAVE</div>
            </div>
          </section>

          <section className="sh-feed-area">
            <div className="sh-feed-heading">
              <div><span className="sh-overline">THE CONVERSATION STARTS HERE</span><h2>Your feed<span>.</span></h2><p>A home for ideas, questions, progress and everyday moments.</p></div>
              <Link href="/app/discover" className="sh-feed-explore">Explore topics <ArrowUpRight size={15}/></Link>
            </div>
            <div className="sh-feed-tabs" role="tablist" aria-label="Feed view">
              {["For you","Following","Learning","Communities"].map(tab=><button type="button" role="tab" aria-selected={activeFeed===tab} className={activeFeed===tab?"active":""} key={tab} onClick={()=>setActiveFeed(tab)}>{tab}</button>)}
            </div>
            <div className="sh-feed-empty">
              <div className="sh-empty-art" aria-hidden="true"><div className="sh-empty-orbit"/><div className="sh-empty-sun">✳</div><div className="sh-empty-note"><PenLine size={20}/></div><div className="sh-empty-dot dot-one"/><div className="sh-empty-dot dot-two"/></div>
              <span className="sh-empty-kicker">A FRESH PAGE</span>
              <h3>{activeFeed==="For you" ? "Your feed is finding its rhythm." : "Your " + activeFeed.toLowerCase() + " feed starts here."}</h3>
              <p>SEMAJE is just getting its conversations started. Explore a few interests, meet people and help make this space feel alive.</p>
              <Link href="/app/discover" className="sh-empty-action"><Sparkles size={16}/> Find something to talk about <ArrowUpRight size={15}/></Link>
              <span className="sh-empty-footnote">No made-up posts. Just real people and real moments as they arrive.</span>
            </div>
          </section>

          <footer className="sh-footer"><span className="sh-footer-logo">semaje<span>.</span></span><span>MAKE ROOM FOR WHAT’S NEXT.</span><Link href="/app/profile">Keep growing, at your pace ↗</Link></footer>
        </div>
      </section>

      <aside className="sh-right-rail">
        <div className="sh-rail-top"><span>YOUR LITTLE CORNER</span><span className="sh-online-dot"/></div>
        <div className="sh-rail-card sh-interest-card">
          <div className="sh-rail-icon"><Sparkles size={17}/></div>
          <span className="sh-overline">THINGS YOU'RE INTO</span>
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
        <Link href="/app/profile"><UserRound size={19}/><span>Profile</span></Link>
      </nav>
    </main>
  );
}
