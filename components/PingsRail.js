"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, Clapperboard, Play, Plus, Sparkles, Type } from "lucide-react";

function initials(name) {
  return (name || "S").trim().slice(0, 1).toUpperCase();
}

const themeLabels = {
  midnight: "MIDNIGHT", aurora: "AURORA", sunset: "SUNSET",
  paper: "PAPER", ocean: "OCEAN", citrus: "CITRUS",
};

function PingCard({ ping, index }) {
  const videoRef = useRef(null);
  const authorName = ping.author?.full_name || "SEMAJE member";
  function preview() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.play().catch(() => {});
  }
  function stopPreview() {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    try { video.currentTime = 0.08; } catch {}
  }
  return (
    <Link href={`/app/pings?ping=${encodeURIComponent(ping.id)}`} className="sh-ping-card" aria-label={`Watch Ping by ${authorName}`} onMouseEnter={preview} onMouseLeave={stopPreview} onFocus={preview} onBlur={stopPreview}>
      <video ref={videoRef} className="sh-ping-card-video" src={ping.video_url} muted playsInline loop preload={index < 4 ? "metadata" : "none"} aria-hidden="true" onLoadedData={event => { const video = event.currentTarget; if (video.paused && video.currentTime === 0) { try { video.currentTime = 0.08; } catch {} } }} />
      <span className="sh-ping-card-shade" />
      <span className="sh-ping-card-top"><span className="sh-ping-card-label"><Clapperboard size={11}/> PING</span><span className="sh-ping-card-index">{String(index + 1).padStart(2, "0")}</span></span>
      <span className="sh-ping-card-play"><Play size={17} fill="currentColor"/></span>
      <span className="sh-ping-card-bottom">
        <span className="sh-ping-card-author">{ping.author?.avatar_url ? <img src={ping.author.avatar_url} alt=""/> : <b>{initials(authorName)}</b>}<span>{authorName}</span></span>
        <strong>{ping.caption?.trim() || "A moment worth sharing."}</strong>
      </span>
    </Link>
  );
}

function SemaCardTile({ card }) {
  const authorName = card.author?.full_name || "SEMAJE member";
  return (
    <Link href={`/app/pings?card=${encodeURIComponent(card.id)}`} className={`sh-sema-card-tile theme-${card.theme || "midnight"} font-${card.font_style || "modern"} motion-${card.motion || "float"}`} aria-label={`Read Sema Card by ${authorName}`}>
      <span className="sh-sema-card-top"><span><Sparkles size={11}/> SEMA CARD</span><small>{themeLabels[card.theme] || "ORIGINAL"}</small></span>
      <strong>{card.body}</strong>
      <span className="sh-sema-card-footer"><span>{card.author?.avatar_url ? <img src={card.author.avatar_url} alt=""/> : <b>{initials(authorName)}</b>}{authorName}</span><span>OPEN ↗</span></span>
    </Link>
  );
}

export default function PingsRail({ initialPings = [], initialSemaCards = [], unavailable = false, cardsUnavailable = false, currentAuthor }) {
  const authorName = currentAuthor?.full_name || "You";
  const items = [
    ...initialPings.map(ping => ({ ...ping, contentType: "ping" })),
    ...initialSemaCards.map(card => ({ ...card, contentType: "card" })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return (
    <section className="sh-pings" aria-labelledby="sh-pings-heading">
      <div className="sh-pings-heading">
        <div><span className="sh-overline">QUICK MOMENTS · BIG PERSONALITY</span><h2 id="sh-pings-heading">Pings <span>✳</span></h2><p>Watch a moment. Save a thought. Share something worth passing on.</p></div>
        <Link href="/app/pings" className="sh-pings-view-all">Explore all <ArrowRight size={14}/></Link>
      </div>
      <div className="sh-pings-rail">
        <Link href="/app/pings?create=1" className="sh-ping-create-card" aria-label="Create a Ping">
          <span className="sh-ping-create-orbit sh-ping-create-orbit-one"/><span className="sh-ping-create-orbit sh-ping-create-orbit-two"/>
          <span className="sh-ping-create-plus"><Plus size={23}/></span>
          <span className="sh-ping-create-copy"><b>Make a moment.</b><span>Record or share a short video, {authorName.split(/\s+/)[0]}.</span></span>
          <span className="sh-ping-create-cta">Create a Ping <ArrowRight size={13}/></span>
        </Link>
        <Link href="/app/pings?create=card" className="sh-sema-create-card" aria-label="Create a Sema Card">
          <span className="sh-sema-create-icon"><Type size={22}/></span><span className="sh-sema-create-copy"><b>Put it into words.</b><span>Turn a thought into a beautiful Sema Card.</span></span><span className="sh-sema-create-cta">Create a Sema Card <ArrowRight size={13}/></span>
        </Link>
        {items.map((item,index) => item.contentType === "ping"
          ? <PingCard key={item.id} ping={item} index={index}/>
          : <SemaCardTile key={item.id} card={item}/>)} 
        {unavailable && cardsUnavailable && <div className="sh-ping-rail-state"><Clapperboard size={20}/><b>Creator moments are being set up</b><span>Videos and Sema Cards will appear here.</span></div>}
        {!unavailable && !cardsUnavailable && !initialPings.length && !initialSemaCards.length && <div className="sh-ping-rail-state"><Clapperboard size={20}/><b>The stream is waiting</b><span>Be among the first to share a moment or a thought.</span></div>}
      </div>
    </section>
  );
}
