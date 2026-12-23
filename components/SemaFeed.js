"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import PeopleSuggestions from "@/components/PeopleSuggestions";
import { MessageCircle, Sparkles, Bookmark, ImagePlus, X, Send, CircleHelp, Lightbulb, TrendingUp, LoaderCircle, ArrowUpRight } from "lucide-react";

const FORMATS = [
  { id: "thought", label: "A thought", hint: "Something on your mind", icon: Sparkles, color: "violet" },
  { id: "question", label: "Ask the room", hint: "Invite different perspectives", icon: CircleHelp, color: "peach" },
  { id: "lesson", label: "Teach a little", hint: "Share something useful", icon: Lightbulb, color: "lime" },
  { id: "progress", label: "A small win", hint: "Show how you're growing", icon: TrendingUp, color: "blue" },
];
const FILTERS = [{id:"all",label:"All semas"},{id:"question",label:"Questions"},{id:"lesson",label:"Learn something"},{id:"progress",label:"Small wins"}];
const kindInfo = Object.fromEntries(FORMATS.map(item => [item.id,item]));

function timeLabel(value) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (seconds < 60) return "just now";
  if (seconds < 3600) return Math.floor(seconds / 60) + "m ago";
  if (seconds < 86400) return Math.floor(seconds / 3600) + "h ago";
  if (seconds < 604800) return Math.floor(seconds / 86400) + "d ago";
  return new Date(value).toLocaleDateString(undefined,{month:"short",day:"numeric"});
}

function Avatar({author}) {
  const name = author?.full_name || "SEMAJE member";
  return <span className="sf-avatar">{author?.avatar_url ? <img src={author.avatar_url} alt=""/> : name.slice(0,1).toUpperCase()}</span>;
}

export default function SemaFeed({ initialPosts, currentUserId, currentAuthor, feedUnavailable, suggestedPeople = [], connectionAvailable = true, createOpen = false, onCreateClose = () => {} }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [posts,setPosts] = useState(initialPosts || []);
  const [filter,setFilter] = useState("all");
  const [kind,setKind] = useState("thought");
  const [body,setBody] = useState("");
  const [media,setMedia] = useState(null);
  const [preview,setPreview] = useState("");
  const [publishing,setPublishing] = useState(false);
  const [notice,setNotice] = useState("");
  const [openReplies,setOpenReplies] = useState({});
  const [replies,setReplies] = useState({});
  const [replyDrafts,setReplyDrafts] = useState({});
  const [replyBusy,setReplyBusy] = useState({});

  useEffect(() => {
    if (!media) { setPreview(""); return; }
    const url = URL.createObjectURL(media);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  },[media]);

  useEffect(() => { setPosts(initialPosts || []); },[initialPosts]);

  const visiblePosts = posts.filter(post => filter === "all" || post.kind === filter);
  const peopleSuggestions = <PeopleSuggestions people={suggestedPeople} currentUserId={currentUserId} connectionAvailable={connectionAvailable}/>;

  async function publish(event) {
    event.preventDefault();
    const clean = body.trim();
    if (!clean) return;
    if (clean.length > 1800) { setNotice("Keep your sema under 1,800 characters."); return; }
    setPublishing(true); setNotice("");
    let uploadedPath = null;
    try {
      const { data:{user}, error:authError } = await supabase.auth.getUser();
      if (authError || !user || user.id !== currentUserId) throw new Error("Your session needs refreshing. Please sign in again.");
      let mediaUrl = null;
      if (media) {
        if (!["image/jpeg","image/png","image/webp"].includes(media.type)) throw new Error("Choose a JPG, PNG or WebP image.");
        if (media.size > 8 * 1024 * 1024) throw new Error("Images must be 8 MB or smaller.");
        const extension = media.type === "image/jpeg" ? "jpg" : media.type.split("/")[1];
        uploadedPath = user.id + "/" + crypto.randomUUID() + "." + extension;
        const {error:uploadError} = await supabase.storage.from("semaje-post-media").upload(uploadedPath,media,{contentType:media.type,upsert:false});
        if (uploadError) throw uploadError;
        mediaUrl = supabase.storage.from("semaje-post-media").getPublicUrl(uploadedPath).data.publicUrl;
      }
      const {error:insertError} = await supabase.from("semaje_posts").insert({author_id:user.id,kind,body:clean,media_url:mediaUrl}).select("id").single();
      if (insertError) throw insertError;
      setBody(""); setMedia(null); setKind("thought"); setNotice("Your sema is out in the world.");
      router.refresh();
    } catch (error) {
      if (uploadedPath) await supabase.storage.from("semaje-post-media").remove([uploadedPath]);
      setNotice(error.message || "Could not publish your sema. Please try again.");
    } finally { setPublishing(false); }
  }

  async function toggleResonance(post) {
    const wasOn = post.resonated;
    setPosts(current => current.map(item => item.id===post.id ? {...item,resonated:!wasOn,resonance_count:Math.max(0,item.resonance_count+(wasOn?-1:1))}:item));
    const result = wasOn
      ? await supabase.from("semaje_resonances").delete().eq("post_id",post.id).eq("user_id",currentUserId)
      : await supabase.from("semaje_resonances").insert({post_id:post.id,user_id:currentUserId});
    if (result.error) {
      setPosts(current => current.map(item => item.id===post.id ? {...item,resonated:wasOn,resonance_count:Math.max(0,item.resonance_count+(wasOn?1:-1))}:item));
      setNotice(result.error.message || "That resonance did not save.");
    }
  }

  async function toggleKeep(post) {
    const wasOn = post.kept;
    setPosts(current => current.map(item => item.id===post.id ? {...item,kept:!wasOn}:item));
    const result = wasOn
      ? await supabase.from("semaje_keeps").delete().eq("post_id",post.id).eq("user_id",currentUserId)
      : await supabase.from("semaje_keeps").insert({post_id:post.id,user_id:currentUserId});
    if (result.error) {
      setPosts(current => current.map(item => item.id===post.id ? {...item,kept:wasOn}:item));
      setNotice(result.error.message || "Could not update your Keeps.");
    }
  }

  async function loadReplies(postId) {
    if (openReplies[postId]) { setOpenReplies(current=>({...current,[postId]:false})); return; }
    setOpenReplies(current=>({...current,[postId]:true}));
    if (replies[postId]) return;
    const {data,error} = await supabase.from("semaje_replies").select("id,author_id,body,created_at").eq("post_id",postId).order("created_at",{ascending:true}).limit(60);
    if (error) { setNotice(error.message); return; }
    const ids=[...new Set((data||[]).map(row=>row.author_id))];
    const {data:people}=ids.length ? await supabase.from("profiles").select("id,full_name,avatar_url,username").in("id",ids) : {data:[]};
    const byId=Object.fromEntries((people||[]).map(person=>[person.id,person]));
    setReplies(current=>({...current,[postId]:(data||[]).map(row=>({...row,author:byId[row.author_id]||{}}))}));
  }

  async function sendReply(post) {
    const text=(replyDrafts[post.id]||"").trim();
    if (!text || text.length>700) return;
    setReplyBusy(current=>({...current,[post.id]:true}));
    const {data,error}=await supabase.from("semaje_replies").insert({post_id:post.id,author_id:currentUserId,body:text}).select("id,author_id,body,created_at").single();
    if (error) setNotice(error.message || "Could not add your voice.");
    else {
      setReplies(current=>({...current,[post.id]:[...(current[post.id]||[]),{...data,author:currentAuthor}]}));
      setPosts(current=>current.map(item=>item.id===post.id?{...item,reply_count:item.reply_count+1}:item));
      setReplyDrafts(current=>({...current,[post.id]:""}));
    }
    setReplyBusy(current=>({...current,[post.id]:false}));
  }

  if (feedUnavailable) return <section className="sh-feed-area"><div className="sf-setup"><Sparkles/><h3>Your Sema space is almost ready.</h3><p>The feed database setup has not been completed yet. Run the Sema Feed SQL migration in your Supabase project to switch publishing on.</p></div></section>;

  return <section className="sh-feed-area sf-area">
    <div className="sh-feed-heading"><div><span className="sh-overline">THE SEMAS PEOPLE ARE SHARING</span><h2>The Sema stream<span>.</span></h2><p>Share a thought. Ask the room. Pass something useful on.</p></div><span className="sf-live-mark">SHARE · RESPOND · KEEP</span></div>
    {createOpen ? <div className="sf-create-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !publishing) onCreateClose(); }}><section className="sf-create-modal" role="dialog" aria-modal="true" aria-labelledby="sf-create-title"><header><div><span>YOUR VOICE BELONGS HERE</span><h2 id="sf-create-title">Story yako.</h2><p>Share a thought, ask a question, teach something or celebrate a small win.</p></div><button type="button" onClick={onCreateClose} disabled={publishing} aria-label="Close composer"><X size={19}/></button></header><form className="sf-composer" onSubmit={publish}>
      <div className="sf-composer-top"><Avatar author={currentAuthor}/><div><b>What’s on your mind?</b><span>Make it a sema. Give the room something to respond to.</span></div><span className="sf-composer-mark">S<span>.</span></span></div>
      <div className="sf-format-grid">
        {FORMATS.map(({id,label,hint,icon:Icon,color})=><button key={id} type="button" className={"sf-format "+(kind===id?"selected":"")} onClick={()=>setKind(id)}><span className={"sf-format-icon "+color}><Icon size={15}/></span><span><b>{label}</b><small>{hint}</small></span></button>)}
      </div>
      <textarea value={body} onChange={event=>setBody(event.target.value)} maxLength={1800} placeholder={kind==="question"?"What would you like the room to help you think through?":kind==="lesson"?"Share a useful idea, skill or lesson…":kind==="progress"?"What small step or win are you proud of?":"Put a thought into words…"} aria-label="Write your sema"/>
      {preview && <div className="sf-image-preview"><img src={preview} alt="Image preview"/><button type="button" onClick={()=>setMedia(null)} aria-label="Remove image"><X size={16}/></button></div>}
      <div className="sf-composer-bottom"><label className="sf-add-image"><ImagePlus size={16}/> Add a photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>setMedia(event.target.files?.[0]||null)}/></label><span>{body.length}/1800</span><button type="submit" disabled={publishing||!body.trim()}>{publishing?<LoaderCircle className="sf-spin" size={15}/>:<Send size={15}/>} {publishing?"Sharing…":"Share your sema"}</button></div>
      {notice && <p className="sf-notice" role="status">{notice}</p>}
    </form></section></div> : null}

    <div className="sf-stream-head"><div><span className="sh-overline">PICK UP A THREAD</span><h3>What’s being said</h3></div><span className="sf-count">{visiblePosts.length} {visiblePosts.length===1?"sema":"semas"}</span></div>
    <div className="sf-filters" role="tablist" aria-label="Filter semas">
      {FILTERS.map(item=><button key={item.id} type="button" role="tab" aria-selected={filter===item.id} className={filter===item.id?"active":""} onClick={()=>setFilter(item.id)}>{item.label}</button>)}
    </div>
    {visiblePosts.length ? <div className="sf-post-list">{visiblePosts.map((post,index)=>{
      const info=kindInfo[post.kind]||kindInfo.thought;
      const Icon=info.icon;
      return <Fragment key={post.id}><article className={"sf-post sf-post-"+post.kind}>
        <div className="sf-post-top"><Link href={"/app/members/"+encodeURIComponent(post.author?.username||post.author?.id||"")} className="sf-post-person"><Avatar author={post.author}/></Link><div className="sf-author"><Link href={"/app/members/"+encodeURIComponent(post.author?.username||post.author?.id||"")}>{post.author?.full_name||"SEMAJE member"}</Link><span>{post.author?.username?"@"+post.author.username+" · ":""}{timeLabel(post.created_at)}</span></div><span className={"sf-kind "+info.color}><Icon size={12}/>{info.label}</span></div>
        <p className="sf-post-body">{post.body}</p>
        {post.media_url&&<img className="sf-post-image" src={post.media_url} alt={post.media_alt||"Photo shared on SEMAJE"}/>}
        <div className="sf-post-actions">
          <button type="button" className={post.resonated?"is-on":""} onClick={()=>toggleResonance(post)}><Sparkles size={16}/><span>Resonate</span><b>{post.resonance_count||0}</b></button>
          <button type="button" className={openReplies[post.id]?"is-on":""} onClick={()=>loadReplies(post.id)}><MessageCircle size={16}/><span>Add your voice</span><b>{post.reply_count||0}</b></button>
          <button type="button" className={"sf-keep "+(post.kept?"is-on":"")} onClick={()=>toggleKeep(post)} aria-label={post.kept?"Remove from Keeps":"Keep this sema"}><Bookmark size={16} fill={post.kept?"currentColor":"none"}/><span>{post.kept?"Kept":"Keep"}</span></button>
        </div>
        {openReplies[post.id]&&<div className="sf-replies">
          {(replies[post.id]||[]).map(reply=><div className="sf-reply" key={reply.id}><Avatar author={reply.author}/><div><b>{reply.author?.full_name||"Member"}</b><p>{reply.body}</p><small>{timeLabel(reply.created_at)}</small></div></div>)}
          <form className="sf-reply-form" onSubmit={event=>{event.preventDefault();sendReply(post);}}><input value={replyDrafts[post.id]||""} maxLength={700} onChange={event=>setReplyDrafts(current=>({...current,[post.id]:event.target.value}))} placeholder="Add something thoughtful…"/><button type="submit" disabled={replyBusy[post.id]||!(replyDrafts[post.id]||"").trim()} aria-label="Send reply"><Send size={15}/></button></form>
        </div>}
      </article>{index===3?peopleSuggestions:null}</Fragment>;
    })}{visiblePosts.length<4?peopleSuggestions:null}</div> : <div className="sf-empty"><div className="sf-empty-glyph">S<span>.</span></div><h3>{filter==="all"?"The room is quiet. Start the first sema.": "No "+FILTERS.find(item=>item.id===filter)?.label.toLowerCase()+" yet."}</h3><p>{filter==="all"?"Your thought could be the first thread someone joins. Ask a question, share a lesson or celebrate a small win.":"Try another stream, or be the first to add one."}</p><button type="button" onClick={()=>{setFilter("all");document.querySelector(".sf-composer")?.scrollIntoView({behavior:"smooth",block:"center"});}}>Start the conversation <ArrowUpRight size={15}/></button></div>}
  </section>;
}
