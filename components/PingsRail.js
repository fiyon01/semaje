"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, Clapperboard, Play, Plus } from "lucide-react";

function initials(name) {
  return (name || "S").trim().slice(0, 1).toUpperCase();
}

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
    try {
      video.currentTime = 0.08;
    } catch {}
  }

  return (
    <Link
      href={`/app/pings?ping=${encodeURIComponent(ping.id)}`}
      className="sh-ping-card"
      aria-label={`Watch Ping by ${authorName}`}
      onMouseEnter={preview}
      onMouseLeave={stopPreview}
      onFocus={preview}
      onBlur={stopPreview}
    >
      <video
        ref={videoRef}
        className="sh-ping-card-video"
        src={ping.video_url}
        muted
        playsInline
        loop
        preload={index < 4 ? "metadata" : "none"}
        aria-hidden="true"
        onLoadedData={event => {
          const video = event.currentTarget;
          if (video.paused && video.currentTime === 0) {
            try { video.currentTime = 0.08; } catch {}
          }
        }}
      />
      <span className="sh-ping-card-shade" />
      <span className="sh-ping-card-top">
        <span className="sh-ping-card-label"><Clapperboard size={11} /> PING</span>
        <span className="sh-ping-card-index">{String(index + 1).padStart(2, "0")}</span>
      </span>
      <span className="sh-ping-card-play"><Play size={17} fill="currentColor" /></span>
      <span className="sh-ping-card-bottom">
        <span className="sh-ping-card-author">
          {ping.author?.avatar_url
            ? <img src={ping.author.avatar_url} alt="" />
            : <b>{initials(authorName)}</b>}
          <span>{authorName}</span>
        </span>
        <strong>{ping.caption?.trim() || "A moment worth sharing."}</strong>
      </span>
    </Link>
  );
}

export default function PingsRail({ initialPings = [], unavailable = false, currentAuthor }) {
  const authorName = currentAuthor?.full_name || "You";

  return (
    <section className="sh-pings" aria-labelledby="sh-pings-heading">
      <div className="sh-pings-heading">
        <div>
          <span className="sh-overline">QUICK MOMENTS · BIG PERSONALITY</span>
          <h2 id="sh-pings-heading">Pings <span>✳</span></h2>
          <p>Little things happening across SEMAJE.</p>
        </div>
        <Link href="/app/pings" className="sh-pings-view-all">View all <ArrowRight size={14} /></Link>
      </div>

      <div className="sh-pings-rail">
        <Link href="/app/pings?create=1" className="sh-ping-create-card" aria-label="Create a Ping">
          <span className="sh-ping-create-orbit sh-ping-create-orbit-one" />
          <span className="sh-ping-create-orbit sh-ping-create-orbit-two" />
          <span className="sh-ping-create-plus"><Plus size={23} /></span>
          <span className="sh-ping-create-copy">
            <b>Your moment.</b>
            <span>Make the first move, {authorName.split(/\s+/)[0]}.</span>
          </span>
          <span className="sh-ping-create-cta">Create a Ping <ArrowRight size={13} /></span>
        </Link>

        {unavailable ? (
          <div className="sh-ping-rail-state">
            <Clapperboard size={20} />
            <b>Pings are being set up</b>
            <span>Video moments will appear here once Pings are enabled.</span>
          </div>
        ) : initialPings.length ? (
          initialPings.map((ping, index) => <PingCard key={ping.id} ping={ping} index={index} />)
        ) : (
          <div className="sh-ping-rail-state">
            <Clapperboard size={20} />
            <b>The stream is waiting</b>
            <span>Be one of the first to share a moment.</span>
          </div>
        )}
      </div>
    </section>
  );
}
