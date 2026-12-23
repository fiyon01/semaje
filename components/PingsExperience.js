"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, ArrowUpRight, Clapperboard, Heart, LoaderCircle, Plus, Volume2, VolumeX, X, Play, Pause, Sparkles, Video, UploadCloud, Type, Palette, Check } from "lucide-react";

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


const CARD_THEMES = [
  { id: "midnight", label: "Midnight", preview: "linear-gradient(145deg,#22203b,#11101b)" },
  { id: "aurora", label: "Aurora", preview: "linear-gradient(135deg,#244c55,#7356a9,#d17a9b)" },
  { id: "sunset", label: "Sunset", preview: "linear-gradient(135deg,#542b50,#c65e58,#f2b36c)" },
  { id: "paper", label: "Paper", preview: "linear-gradient(135deg,#f5ead5,#e9d7b8)" },
  { id: "ocean", label: "Ocean", preview: "linear-gradient(135deg,#102d4c,#176f85,#62b9b0)" },
  { id: "citrus", label: "Citrus", preview: "linear-gradient(135deg,#243b28,#839a39,#d6e96b)" },
];
const CARD_FONTS = [{id:"modern",label:"Modern"},{id:"serif",label:"Editorial"},{id:"bold",label:"Bold"},{id:"mono",label:"Mono"}];

async function trimVideoFile(file, start, end, onProgress) {
  const video = document.createElement("video");
  const sourceUrl = URL.createObjectURL(file);
  video.preload = "auto";
  video.playsInline = true;
  video.src = sourceUrl;
  let stream = null;
  let recorder = null;
  try {
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = () => reject(new Error("This video could not be opened for trimming."));
    });
    const capture = video.captureStream || video.mozCaptureStream;
    if (!capture || typeof MediaRecorder === "undefined") {
      throw new Error("Video trimming is not supported by this browser yet. Please use Chrome or Firefox, or select a video that is already 60 seconds or shorter.");
    }
    await new Promise((resolve, reject) => {
      video.onseeked = resolve;
      video.onerror = () => reject(new Error("Could not seek to the selected start point."));
      video.currentTime = start;
    });
    stream = capture.call(video);
    const mimeType = ["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"].find(type => MediaRecorder.isTypeSupported(type));
    if (!mimeType) throw new Error("This browser cannot export the trimmed clip. Try Chrome or Firefox.");
    recorder = new MediaRecorder(stream, { mimeType });
    const chunks = [];
    const finished = new Promise((resolve, reject) => {
      recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
      recorder.onerror = () => reject(new Error("The trimmed video could not be prepared. Please try again."));
      recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
    });
    recorder.start(250);
    await video.play();
    onProgress?.("Preparing your trimmed video…");
    await new Promise(resolve => {
      const check = () => {
        if (video.currentTime >= end || video.ended) resolve();
        else requestAnimationFrame(check);
      };
      check();
    });
    video.pause();
    recorder.stop();
    const blob = await finished;
    if (!blob.size) throw new Error("The trimmed clip was empty. Please adjust the trim points and try again.");
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + "-trimmed.webm", { type: "video/webm", lastModified: Date.now() });
  } finally {
    video.pause();
    if (recorder && recorder.state !== "inactive") recorder.stop();
    stream?.getTracks().forEach(track => track.stop());
    video.src = "";
    URL.revokeObjectURL(sourceUrl);
  }
}

export default function PingsExperience({ initialPings, initialSemaCards = [], currentUserId, currentAuthor, feedUnavailable, cardsUnavailable, selectedPingId, selectedCardId, startWithComposer, startWithCardComposer }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [pings, setPings] = useState(initialPings || []);
  const [semaCards, setSemaCards] = useState(initialSemaCards || []);
  const [activeId, setActiveId] = useState(selectedPingId && initialPings?.some(ping => ping.id === selectedPingId) ? selectedPingId : (initialPings?.[0]?.id || null));
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [showComposer, setShowComposer] = useState(Boolean(startWithComposer || startWithCardComposer));
  const [composerMode, setComposerMode] = useState(startWithCardComposer ? "card" : "video");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [caption, setCaption] = useState("");
  const [videoDuration, setVideoDuration] = useState(0);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(60);
  const [cardBody, setCardBody] = useState("");
  const [cardTheme, setCardTheme] = useState("midnight");
  const [cardFont, setCardFont] = useState("modern");
  const [cardMotion, setCardMotion] = useState("float");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [resonating, setResonating] = useState({});
  const viewerRef = useRef(null);
  const videoRefs = useRef(new Map());

  useEffect(() => {
    setPings(initialPings || []);
    setSemaCards(initialSemaCards || []);
    setActiveId(selectedPingId && initialPings?.some(ping => ping.id === selectedPingId) ? selectedPingId : (initialPings?.[0]?.id || null));
  }, [initialPings, initialSemaCards, selectedPingId]);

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
  }, [selectedPingId, pings.length]);


  useEffect(() => {
    if (!selectedCardId) return;
    const frame = requestAnimationFrame(() => {
      const target = Array.from(document.querySelectorAll("[data-card-id]")).find(node => node.dataset.cardId === selectedCardId);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [selectedCardId, semaCards]);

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
      setNotice("Choose an MP4, WebM or MOV video."); event.target.value = ""; return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setNotice("Your video must be 50 MB or smaller."); event.target.value = ""; return;
    }
    const url = URL.createObjectURL(selected);
    const probe = document.createElement("video");
    probe.preload = "metadata"; probe.src = url;
    try {
      const duration = await new Promise((resolve, reject) => {
        probe.onloadedmetadata = () => resolve(probe.duration);
        probe.onerror = () => reject(new Error("We could not read that video. Try another file."));
      });
      if (!Number.isFinite(duration) || duration <= 0) throw new Error("This video has an invalid duration.");
      setFile(selected);
      setVideoDuration(duration);
      setTrimStart(0);
      setTrimEnd(Math.min(duration, 60));
      setShowComposer(true);
      setComposerMode("video");
    } catch (error) { setNotice(error.message); event.target.value = ""; }
    finally { URL.revokeObjectURL(url); probe.removeAttribute("src"); probe.load(); }
  }

  function updateTrimStart(value) {
    const next = Math.min(Number(value), Math.max(0, videoDuration - 1));
    setTrimStart(next);
    if (trimEnd <= next) setTrimEnd(Math.min(videoDuration, next + 60));
  }
  function updateTrimEnd(value) {
    const next = Number(value);
    setTrimEnd(Math.max(trimStart + 1, Math.min(next, videoDuration, trimStart + 60)));
  }

  async function publish(event) {
    event.preventDefault();
    if (uploading) return;
    if (composerMode === "card") {
      if (!cardBody.trim()) return;
      setUploading(true); setNotice("");
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user || user.id !== currentUserId) throw new Error("Your session needs refreshing. Please sign in again.");
        const { data, error } = await supabase.from("semaje_sema_cards").insert({
          author_id: user.id, body: cardBody.trim(), theme: cardTheme, font_style: cardFont, motion: cardMotion,
        }).select("id,author_id,body,theme,font_style,motion,created_at").single();
        if (error) throw error;
        setSemaCards(current => [{ ...data, author: currentAuthor }, ...current]);
        setCardBody(""); setShowComposer(false); setNotice("Your Sema Card is live. Give that thought some room.");
        router.refresh();
      } catch (error) { setNotice(error.message || "Could not publish your Sema Card."); }
      finally { setUploading(false); }
      return;
    }
    if (!file) return;
    setUploading(true); setNotice("");
    let uploadedPath = null;
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user || user.id !== currentUserId) throw new Error("Your session needs refreshing. Please sign in again.");
      let uploadFile = file;
      const needsTrim = trimStart > 0.05 || trimEnd < videoDuration - 0.1;
      if (needsTrim) uploadFile = await trimVideoFile(file, trimStart, trimEnd, setNotice);
      if (uploadFile.size > 50 * 1024 * 1024) throw new Error("The trimmed video is still over 50 MB. Choose a shorter or smaller video.");
      const extension = uploadFile.type === "video/webm" ? "webm" : uploadFile.type === "video/quicktime" ? "mov" : "mp4";
      uploadedPath = user.id + "/" + crypto.randomUUID() + "." + extension;
      const { error: uploadError } = await supabase.storage.from("semaje-ping-media").upload(uploadedPath, uploadFile, { contentType: uploadFile.type, upsert: false });
      if (uploadError) throw uploadError;
      const videoUrl = supabase.storage.from("semaje-ping-media").getPublicUrl(uploadedPath).data.publicUrl;
      const { data, error } = await supabase.from("semaje_pings").insert({ author_id: user.id, caption: caption.trim(), video_url: videoUrl }).select("id,author_id,caption,video_url,created_at").single();
      if (error) throw error;
      setPings(current => [{ ...data, author: currentAuthor, resonance_count: 0, resonated: false }, ...current]);
      setActiveId(data.id); setFile(null); setCaption(""); setVideoDuration(0); setTrimStart(0); setTrimEnd(60);
      setShowComposer(false); setNotice("Your Ping is live. Let the room see it."); router.refresh();
      requestAnimationFrame(() => viewerRef.current?.scrollTo({ top: 0, behavior: "smooth" }));
    } catch (error) {
      if (uploadedPath) await supabase.storage.from("semaje-ping-media").remove([uploadedPath]);
      setNotice(error.message || "Could not publish your Ping. Please try again.");
    } finally { setUploading(false); }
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

  const selectedPing = selectedPingId ? pings.find(item => item.id === selectedPingId) : null;
  const selectedCard = selectedCardId ? semaCards.find(item => item.id === selectedCardId) : null;

  useEffect(() => {
    if (!selectedPingId) return;
    const video = videoRefs.current.get(selectedPingId);
    if (!video) return;
    video.muted = muted;
    video.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    return () => video.pause();
  }, [selectedPingId, muted]);

  if (feedUnavailable) {
    return <main className="pg-page"><header className="pg-topbar"><Link href="/app" className="pg-back"><ArrowLeft size={17}/> Home</Link><b>pings<span>.</span></b></header><section className="pg-setup"><Clapperboard size={30}/><h1>Pings are almost ready.</h1><p>Run the Pings database migration in your Supabase project to turn on video publishing.</p></section></main>;
  }

  if (selectedCard) {
    return (
      <main className="pg-page pg-detail-page">
        <header className="pg-topbar pg-detail-topbar">
          <Link href="/app/pings" className="pg-back"><ArrowLeft size={17}/> Back to Pings</Link>
          <Link href="/app" className="pg-wordmark">semaje<span>.</span></Link>
          <Link href="/app" className="pg-detail-home">Home <ArrowUpRight size={14}/></Link>
        </header>
        <section className="pg-card-detail">
          <span className="pg-detail-kicker"><Sparkles size={14}/> A THOUGHT WORTH KEEPING</span>
          <article className={`pg-card-detail-canvas pg-sema-card theme-${selectedCard.theme || "midnight"} font-${selectedCard.font_style || "modern"} motion-${selectedCard.motion || "none"}`}>
            <span className="pg-sema-card-label">✳ SEMA CARD</span>
            <strong>{selectedCard.body}</strong>
            <footer>
              <span className="pg-detail-author"><Avatar author={selectedCard.author}/><span><b>{selectedCard.author?.full_name || "SEMAJE member"}</b><small>{selectedCard.author?.username ? "@" + selectedCard.author.username : "SEMAJE creator"}</small></span></span>
              <time>{timeLabel(selectedCard.created_at)}</time>
            </footer>
          </article>
          <div className="pg-card-detail-bottom">
            <p>One thought can start a whole conversation. What does this bring to mind?</p>
            <Link href="/app/pings" className="pg-detail-explore">Explore more Pings and Sema Cards <ArrowUpRight size={15}/></Link>
          </div>
        </section>
      </main>
    );
  }

  if (selectedPing) {
    return (
      <main className="pg-page pg-detail-page">
        <header className="pg-topbar pg-detail-topbar">
          <Link href="/app/pings" className="pg-back"><ArrowLeft size={17}/> Back to Pings</Link>
          <Link href="/app" className="pg-wordmark">semaje<span>.</span></Link>
          <Link href="/app" className="pg-detail-home">Home <ArrowUpRight size={14}/></Link>
        </header>
        <section className="pg-ping-detail">
          <div className="pg-ping-detail-copy">
            <span className="pg-detail-kicker"><Clapperboard size={14}/> A MOMENT FROM THE COMMUNITY</span>
            <div className="pg-detail-author pg-ping-author"><Avatar author={selectedPing.author}/><span><b>{selectedPing.author?.full_name || "SEMAJE member"}</b><small>{selectedPing.author?.username ? "@" + selectedPing.author.username + " · " : ""}{timeLabel(selectedPing.created_at)}</small></span></div>
            {selectedPing.caption && <p className="pg-detail-caption">{selectedPing.caption}</p>}
            <div className="pg-detail-ping-actions">
              <button type="button" className={selectedPing.resonated ? "is-on" : ""} onClick={() => toggleResonance(selectedPing)} disabled={resonating[selectedPing.id]}>
                <Heart size={19} fill={selectedPing.resonated ? "currentColor" : "none"}/> <b>{selectedPing.resonance_count || 0}</b> Resonate
              </button>
              <button type="button" onClick={() => setMuted(value => !value)}>{muted ? <VolumeX size={18}/> : <Volume2 size={18}/>} {muted ? "Sound off" : "Sound on"}</button>
            </div>
            <Link href="/app/pings" className="pg-detail-explore">Explore more Pings <ArrowUpRight size={15}/></Link>
          </div>
          <div className="pg-ping-detail-media">
            <video
              ref={node => { if (node) videoRefs.current.set(selectedPing.id, node); else videoRefs.current.delete(selectedPing.id); }}
              src={selectedPing.video_url}
              autoPlay
              playsInline
              loop
              muted={muted}
              controls
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              aria-label={selectedPing.caption || "SEMAJE Ping video"}
            />
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="pg-page">
      <header className="pg-topbar">
        <Link href="/app" className="pg-back"><ArrowLeft size={17}/> Home</Link>
        <Link href="/app/pings" className="pg-wordmark">pings<span>.</span></Link>
        <button type="button" className="pg-create" onClick={() => { setComposerMode("video"); setShowComposer(true); }}><Plus size={17}/> Create a Ping</button>
      </header>

      <section className="pg-intro">
        <div><span className="pg-kicker"><i/> QUICK MOMENTS · REAL PEOPLE</span><h1>Little moments.<br/><em>Big energy.</em></h1><p>Show something. Teach a little. Let people see what makes you, you.</p></div>
        <div className="pg-intro-stamp"><Sparkles size={22}/><span>YOUR MOMENT<br/><b>UP TO 60 SECONDS</b></span></div>
      </section>

      {notice && <p className="pg-notice" role="status">{notice}</p>}
      {cardsUnavailable && <p className="pg-card-setup-note">Sema Cards are not enabled yet. Run <code>supabase/sema-cards.sql</code> in your Supabase SQL Editor to publish and display them.</p>}

      {semaCards.length > 0 && (
        <section className="pg-cards-section">
          <div className="pg-stage-heading"><div><span>WORDS THAT STAY WITH YOU</span><h2>Sema Cards</h2></div><span>THOUGHTS · LESSONS · QUESTIONS</span></div>
          <div className="pg-cards-grid">{semaCards.map(card=><article key={card.id} data-card-id={card.id} className={`pg-sema-card theme-${card.theme} font-${card.font_style} motion-${card.motion}`}><span className="pg-sema-card-label">✳ SEMA CARD</span><strong>{card.body}</strong><footer><span>{card.author?.full_name || "SEMAJE member"}</span><span>{timeLabel(card.created_at)}</span></footer></article>)}</div>
        </section>
      )}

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
          <button type="button" className="pg-create pg-empty-button" onClick={() => { setComposerMode("video"); setShowComposer(true); }}><Video size={17}/> Create the first Ping</button>
        </section>
      )}

      {showComposer && (
        <div className="pg-modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !uploading) setShowComposer(false); }}>
          <form className="pg-composer pg-composer-wide" onSubmit={publish}>
            <div className="pg-composer-head"><div><span>MAKE SOMETHING WORTH SHARING</span><h2>Create on SEMAJE</h2></div><button type="button" onClick={() => { if (!uploading) setShowComposer(false); }} aria-label="Close"><X size={19}/></button></div>
            <div className="pg-composer-tabs">
              <button type="button" className={composerMode === "video" ? "active" : ""} onClick={() => { setComposerMode("video"); setNotice(""); }}><Video size={16}/> Video Ping <small>UP TO 60 SEC</small></button>
              <button type="button" className={composerMode === "card" ? "active" : ""} onClick={() => { setComposerMode("card"); setNotice(""); }}><Type size={16}/> Sema Card <small>WORDS WITH STYLE</small></button>
            </div>
            {composerMode === "video" ? (
              <>
                {preview && file ? <div className="pg-preview"><video src={preview} controls playsInline onLoadedMetadata={event => { event.currentTarget.currentTime = trimStart; }} onTimeUpdate={event => { if (event.currentTarget.currentTime >= trimEnd) event.currentTarget.currentTime = trimStart; }}/><button type="button" onClick={() => { setFile(null); setVideoDuration(0); }} aria-label="Remove selected video"><X size={16}/></button></div> : <label className="pg-dropzone"><UploadCloud size={28}/><b>Choose a video</b><span>MP4, WebM or MOV · up to 50 MB · trim to 60 seconds</span><input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={chooseVideo}/></label>}
                {file && videoDuration > 0 && <div className="pg-trim-panel"><div className="pg-trim-heading"><div><b>Trim your Ping</b><span>Choose the best 60 seconds or less.</span></div><strong>{Math.max(0,trimEnd-trimStart).toFixed(1)}s <small>/ 60s</small></strong></div><div className="pg-trim-control"><label>START <b>{trimStart.toFixed(1)}s</b><input type="range" min="0" max={Math.max(0,videoDuration-1)} step="0.1" value={trimStart} onChange={event => updateTrimStart(event.target.value)}/></label><label>END <b>{trimEnd.toFixed(1)}s</b><input type="range" min={Math.min(videoDuration,trimStart+1)} max={videoDuration} step="0.1" value={trimEnd} onChange={event => updateTrimEnd(event.target.value)}/></label><div className="pg-trim-hint"><span>Original video: {videoDuration.toFixed(1)} seconds</span><span>{trimEnd-trimStart > 60.01 ? "Choose a shorter clip" : "Your selected clip is ready"}</span></div></div></div>}
                <label className="pg-caption-label">Add a caption <span>OPTIONAL · {caption.length}/240</span><textarea value={caption} onChange={event => setCaption(event.target.value.slice(0, 240))} maxLength={240} rows={3} placeholder="What’s happening in this moment?"/></label>
              </>
            ) : (
              <div className="pg-card-maker">
                <label className="pg-card-text-label">Your words <span>{cardBody.length}/500</span><textarea value={cardBody} onChange={event => setCardBody(event.target.value.slice(0,500))} maxLength={500} rows={4} placeholder="A thought. A lesson. A question. Something worth remembering…"/></label>
                <div className={`pg-card-live-preview theme-${cardTheme} font-${cardFont} motion-${cardMotion}`}><span>✳ SEMA CARD</span><strong>{cardBody.trim() || "Your words deserve a beautiful canvas."}</strong><small>SEMAJE · MAKE IT MATTER</small></div>
                <div className="pg-style-section"><b><Palette size={14}/> BACKGROUND</b><div className="pg-theme-options">{CARD_THEMES.map(theme=><button type="button" key={theme.id} className={cardTheme===theme.id?"selected":""} onClick={()=>setCardTheme(theme.id)}><i style={{background:theme.preview}}/>{theme.label}{cardTheme===theme.id&&<Check size={12}/>}</button>)}</div></div>
                <div className="pg-style-row"><div className="pg-style-section"><b>TYPE STYLE</b><div className="pg-font-options">{CARD_FONTS.map(font=><button type="button" key={font.id} className={cardFont===font.id?"selected":""} onClick={()=>setCardFont(font.id)}>{font.label}</button>)}</div></div><div className="pg-style-section"><b>MOTION</b><div className="pg-font-options"><button type="button" className={cardMotion==="float"?"selected":""} onClick={()=>setCardMotion("float")}>Float</button><button type="button" className={cardMotion==="glow"?"selected":""} onClick={()=>setCardMotion("glow")}>Glow</button><button type="button" className={cardMotion==="none"?"selected":""} onClick={()=>setCardMotion("none")}>Still</button></div></div></div>
              </div>
            )}
            {notice && <p className="pg-notice" role="alert">{notice}</p>}
            <div className="pg-composer-footer"><span>Keep it yours. Keep it kind.</span><button type="submit" disabled={uploading || (composerMode==="video" ? !file || trimEnd-trimStart>60.01 : !cardBody.trim())}>{uploading ? <><LoaderCircle className="pg-spin" size={16}/> {notice.includes("Preparing") ? "Preparing…" : "Publishing…"}</> : composerMode==="video" ? <><Clapperboard size={16}/> Publish Ping</> : <><Sparkles size={16}/> Publish Sema Card</>}</button></div>
          </form>
        </div>
      )}
    </main>
  );
}
