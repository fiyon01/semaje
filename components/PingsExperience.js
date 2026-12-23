"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, Clapperboard, Heart, LoaderCircle, Plus, Volume2, VolumeX, X, Play, Pause, Sparkles, Video, UploadCloud } from "lucide-react";

function timeLabel(value) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  if (seconds < 3600) return Math.floor(seconds / 60) + "m ago";
  if (seconds < 86400) return Math.floor(seconds / 3600) + "h ago";
  if (seconds < 604800) return Math.floor(seconds / 86400) + "d ago";
  return new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function Avatar({ author }) {
  const name = author?.full_name || "SEMAJE member";
  return <span className="pg-avatar">{author?.avatar_url ? <img src={author.avatar_url} alt="" /> : name.slice(0, 1).toUpperCase()}</span>;
}

export default function PingsExperience({ initialPings, currentUserId, currentAuthor, feedUnavailable, selectedPingId, startWithComposer }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [pings, setPings] = useState(initialPings || []);
  const [activeId, setActiveId] = useState(selectedPingId && initialPings?.some(ping => ping.id === selectedPingId) ? selectedPingId : (initialPings?.[0]?.id || null));
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [showComposer, setShowComposer] = useState(Boolean(startWithComposer));
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [resonating, setResonating] = useState({});
  const viewerRef = useRef(null);
  const videoRefs = useRef(new Map());

  useEffect(() => {
    setPings(initialPings || []);
    setActiveId(selectedPingId && initialPings?.some(ping => ping.id === selectedPingId) ? selectedPingId : (initialPings?.[0]?.id || null));
  }, [initialPings, selectedPingId]);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (!selectedPingId || !pings.length || !viewerRef.current) return;
    const frame = requestAnimationFrame(() => {
      const target = Array.from(viewerRef.current?.querySelectorAll("[data-ping-id]") || [])
        .find(node => node.dataset.pingId === selectedPingId);
      if (target && viewerRef.current) {
        setActiveId(selectedPingId);
        viewerRef.current.scrollTo({ top: target.offsetTop, behavior: "auto" });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedPingId]);

  useEffect(() => {
    const root = viewerRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.65) return;
        const id = entry.target.dataset.pingId;
        setActiveId(id);
        videoRefs.current.forEach((video, videoId) => {
          if (videoId === id) {
            video.muted = muted;
            video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
          } else {
            video.pause();
          }
        });
      });
    }, { root, threshold: [0.35, 0.65, 0.85] });
    root.querySelectorAll("[data-ping-id]").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, [pings, muted]);

  async function chooseVideo(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    setNotice("");
    if (!["video/mp4", "video/webm", "video/quicktime"].includes(selected.type)) {
      setNotice("Choose an MP4, WebM or MOV video.");
      event.target.value = "";
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setNotice("Your video must be 50 MB or smaller.");
      event.target.value = "";
      return;
    }
    const url = URL.createObjectURL(selected);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.src = url;
    try {
      const duration = await new Promise((resolve, reject) => {
        probe.onloadedmetadata = () => resolve(probe.duration);
        probe.onerror = () => reject(new Error("We could not read that video. Try another file."));
      });
      if (!Number.isFinite(duration) || duration > 60) {
        setNotice("Pings are up to 60 seconds. Trim your video and try again.");
        URL.revokeObjectURL(url);
        event.target.value = "";
        return;
      }
      setFile(selected);
      setShowComposer(true);
    } catch (error) {
      setNotice(error.message);
      event.target.value = "";
    } finally {
      URL.revokeObjectURL(url);
      probe.removeAttribute("src");
      probe.load();
    }
  }

  async function publish(event) {
    event.preventDefault();
    if (!file || uploading) return;
    setUploading(true);
    setNotice("");
    let uploadedPath = null;
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user || user.id !== currentUserId) throw new Error("Your session needs refreshing. Please sign in again.");
      const extension = file.type === "video/quicktime" ? "mov" : file.type.split("/")[1];
      uploadedPath = user.id + "/" + crypto.randomUUID() + "." + extension;
      const { error: uploadError } = await supabase.storage.from("semaje-ping-media").upload(uploadedPath, file, {
        contentType: file.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;
      const videoUrl = supabase.storage.from("semaje-ping-media").getPublicUrl(uploadedPath).data.publicUrl;
      const { data, error } = await supabase.from("semaje_pings").insert({
        author_id: user.id,
        caption: caption.trim(),
        video_url: videoUrl,
      }).select("id,author_id,caption,video_url,created_at").single();
      if (error) throw error;
      setPings(current => [{ ...data, author: currentAuthor, resonance_count: 0, resonated: false }, ...current]);
      setActiveId(data.id);
      setFile(null);
      setCaption("");
      setShowComposer(false);
      setNotice("Your Ping is live. Let the room see it.");
      router.refresh();
      requestAnimationFrame(() => viewerRef.current?.scrollTo({ top: 0, behavior: "smooth" }));
    } catch (error) {
      if (uploadedPath) await supabase.storage.from("semaje-ping-media").remove([uploadedPath]);
      setNotice(error.message || "Could not publish your Ping. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function toggleResonance(ping) {
    if (resonating[ping.id]) return;
    const wasOn = ping.resonated;
    setResonating(current => ({ ...current, [ping.id]: true }));
    setPings(current => current.map(item => item.id === ping.id
      ? { ...item, resonated: !wasOn, resonance_count: Math.max(0, (item.resonance_count || 0) + (wasOn ? -1 : 1)) }
      : item));
    const result = wasOn
      ? await supabase.from("semaje_ping_resonances").delete().eq("ping_id", ping.id).eq("user_id", currentUserId)
      : await supabase.from("semaje_ping_resonances").insert({ ping_id: ping.id, user_id: currentUserId });
    if (result.error) {
      setPings(current => current.map(item => item.id === ping.id
        ? { ...item, resonated: wasOn, resonance_count: Math.max(0, (item.resonance_count || 0) + (wasOn ? 1 : -1)) }
        : item));
      setNotice("That resonance did not save. Please try again.");
    }
    setResonating(current => ({ ...current, [ping.id]: false }));
  }

  function togglePlayback() {
    const video = videoRefs.current.get(activeId);
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  if (feedUnavailable) {
    return <main className="pg-page"><header className="pg-topbar"><Link href="/app" className="pg-back"><ArrowLeft size={17}/> Home</Link><b>pings<span>.</span></b></header><section className="pg-setup"><Clapperboard size={30}/><h1>Pings are almost ready.</h1><p>Run the Pings database migration in your Supabase project to turn on video publishing.</p></section></main>;
  }

  return (
    <main className="pg-page">
      <header className="pg-topbar">
        <Link href="/app" className="pg-back"><ArrowLeft size={17}/> Home</Link>
        <Link href="/app/pings" className="pg-wordmark">pings<span>.</span></Link>
        <button type="button" className="pg-create" onClick={() => setShowComposer(true)}><Plus size={17}/> Create a Ping</button>
      </header>

      <section className="pg-intro">
        <div><span className="pg-kicker"><i/> QUICK MOMENTS · REAL PEOPLE</span><h1>Little moments.<br/><em>Big energy.</em></h1><p>Show something. Teach a little. Let people see what makes you, you.</p></div>
        <div className="pg-intro-stamp"><Sparkles size={22}/><span>YOUR MOMENT<br/><b>UP TO 60 SECONDS</b></span></div>
      </section>

      {notice && <p className="pg-notice" role="status">{notice}</p>}

      {pings.length ? (
        <section className="pg-stage-wrap">
          <div className="pg-stage-heading"><div><span>THE PING STREAM</span><h2>Watch what’s happening</h2></div><span>SCROLL TO KEEP EXPLORING ↓</span></div>
          <div className="pg-viewer" ref={viewerRef}>
            {pings.map((ping, index) => {
              const isActive = ping.id === activeId;
              return (
                <article className="pg-slide" data-ping-id={ping.id} key={ping.id}>
                  <video
                    ref={node => { if (node) videoRefs.current.set(ping.id, node); else videoRefs.current.delete(ping.id); }}
                    src={ping.video_url}
                    playsInline
                    loop
                    muted={muted}
                    preload={index < 2 ? "metadata" : "none"}
                    onPlay={() => isActive && setPlaying(true)}
                    onPause={() => isActive && setPlaying(false)}
                    aria-label={ping.caption || "SEMAJE Ping video"}
                  />
                  <div className="pg-video-shade"/>
                  <button type="button" className="pg-play-toggle" onClick={togglePlayback} aria-label={playing ? "Pause video" : "Play video"}>{playing ? <Pause size={19}/> : <Play size={19} fill="currentColor"/>}</button>
                  <div className="pg-video-meta">
                    <div className="pg-author-line"><Avatar author={ping.author}/><div><b>{ping.author?.full_name || "SEMAJE member"}</b><span>{ping.author?.username ? "@" + ping.author.username + " · " : ""}{timeLabel(ping.created_at)}</span></div></div>
                    {ping.caption && <p>{ping.caption}</p>}
                    <span className="pg-video-tag"><Clapperboard size={12}/> PING {String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="pg-video-actions">
                    <button type="button" className={ping.resonated ? "is-on" : ""} onClick={() => toggleResonance(ping)} disabled={resonating[ping.id]} aria-label="Resonate with this Ping"><Heart size={22} fill={ping.resonated ? "currentColor" : "none"}/><b>{ping.resonance_count || 0}</b><span>Resonate</span></button>
                    <button type="button" onClick={() => { setMuted(value => !value); }} aria-label={muted ? "Turn sound on" : "Mute video"}>{muted ? <VolumeX size={21}/> : <Volume2 size={21}/>}<span>{muted ? "Sound off" : "Sound on"}</span></button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="pg-empty">
          <div className="pg-empty-art"><div className="pg-empty-ring"/><span>✳</span><i><Play size={22} fill="currentColor"/></i></div>
          <span className="pg-kicker">THE FIRST FRAME IS YOURS</span>
          <h2>No Pings yet. Make the first one.</h2>
          <p>Share a quick lesson, a behind-the-scenes moment, a creative idea or something that made your day.</p>
          <button type="button" className="pg-create pg-empty-button" onClick={() => setShowComposer(true)}><Video size={17}/> Create the first Ping</button>
        </section>
      )}

      {showComposer && (
        <div className="pg-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !uploading) setShowComposer(false); }}>
          <form className="pg-composer" onSubmit={publish}>
            <div className="pg-composer-head"><div><span>YOUR NEXT MOMENT</span><h2>Create a Ping</h2></div><button type="button" onClick={() => { if (!uploading) setShowComposer(false); }} aria-label="Close"><X size={19}/></button></div>
            {preview ? <div className="pg-preview"><video src={preview} controls playsInline/><button type="button" onClick={() => setFile(null)} aria-label="Remove selected video"><X size={16}/></button></div> : <label className="pg-dropzone"><UploadCloud size={28}/><b>Choose a video</b><span>MP4, WebM or MOV · up to 60 seconds · 50 MB max</span><input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={chooseVideo}/></label>}
            <label className="pg-caption-label">Add a caption <span>OPTIONAL · {caption.length}/240</span><textarea value={caption} onChange={event => setCaption(event.target.value.slice(0, 240))} maxLength={240} rows={3} placeholder="What’s happening in this moment?"/></label>
            {notice && <p className="pg-notice" role="alert">{notice}</p>}
            <div className="pg-composer-footer"><span>Keep it yours. Keep it kind.</span><button type="submit" disabled={!file || uploading}>{uploading ? <><LoaderCircle className="pg-spin" size={16}/> Publishing…</> : <><Clapperboard size={16}/> Publish Ping</>}</button></div>
          </form>
        </div>
      )}
    </main>
  );
}
