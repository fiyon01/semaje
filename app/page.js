"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown, ArrowRight, ArrowUpRight, AudioLines, BookOpen, BriefcaseBusiness,
  Check, ChevronDown, CirclePlay, Compass, GraduationCap, Menu, MessageCircle,
  Mic2, Play, Radio, Sparkles, Store, Users, Video, X, Zap
} from "lucide-react";

const rise = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

const experiences = [
  { number: "01", icon: MessageCircle, title: "Find your people", text: "Good conversations, shared interests and communities that make the internet feel a little more human.", tag: "CONNECT", tone: "lavender" },
  { number: "02", icon: GraduationCap, title: "Learn something real", text: "Follow a learning path, join a live class, practise a skill and turn curiosity into progress.", tag: "GROW", tone: "lime" },
  { number: "03", icon: Sparkles, title: "Create your thing", text: "Share what you know, build an audience, host experiences and make your ideas count.", tag: "CREATE", tone: "peach" },
  { number: "04", icon: Store, title: "Make business happen", text: "Set up a store, put your work out there and connect with people ready to buy.", tag: "TRADE", tone: "blue" },
];

const steps = [
  ["01", "Show up as you are", "Create your space and tell the community what you’re into."],
  ["02", "Explore what moves you", "Discover people, conversations, classes, ideas and useful finds."],
  ["03", "Take part", "Join in, ask questions, learn together, create or make a purchase."],
  ["04", "Keep becoming", "Build relationships, grow your skills and turn your next idea into action."],
];

function Brand({ light = false }) {
  return <a className={`brand ${light ? "brand-light" : ""}`} href="#top" aria-label="Semaje home"><span className="brand-mark">s<span>.</span></span><span>semaje</span></a>;
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const links = [["Explore", "#explore"], ["How it works", "#how"], ["Why Semaje", "#why"]];
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand />
        <nav className={`nav-links ${open ? "nav-open" : ""}`} aria-label="Main navigation">
          {links.map(([label, href]) => <a key={label} href={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a className="mobile-auth" href="#join" onClick={() => setOpen(false)}>Log in <ArrowUpRight size={15} /></a>
          <a className="mobile-cta" href="#join" onClick={() => setOpen(false)}>Get started <ArrowRight size={16} /></a>
        </nav>
        <div className="nav-actions">
          <a className="login-link" href="#join">Log in</a>
          <a className="button button-dark nav-cta" href="#join">Join Semaje <ArrowUpRight size={16} /></a>
        </div>
        <button className="menu-toggle" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}

function HeroVisual() {
  return (
    <div className="hero-visual" aria-label="A preview of the Semaje community experience">
      <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
      <motion.div className="float-note note-top" animate={{ y: [0, -9, 0], rotate: [2, 0, 2] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
        <span className="note-icon note-purple"><AudioLines size={17} /></span><span><b>Good energy.</b><small>Better conversations.</small></span><span className="note-spark">✳</span>
      </motion.div>
      <motion.div className="float-note note-bottom" animate={{ y: [0, 8, 0] }} transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}>
        <span className="note-icon note-lime"><Zap size={17} /></span><span><b>Small steps.</b><small>Big things ahead.</small></span>
      </motion.div>
      <div className="hero-window">
        <div className="window-top"><div className="window-dots"><i /><i /><i /></div><span>YOUR WORLD, IN ONE PLACE</span><span className="window-live"><i /> LIVE</span></div>
        <div className="window-content">
          <div className="window-greeting"><div><span className="eyebrow">WEDNESDAY, YOUR WAY</span><h3>What are we<br />getting into?</h3></div><div className="avatar-stack"><span>J</span><span>A</span><span>M</span><b>+8</b></div></div>
          <div className="window-search"><Compass size={16} /><span>Find your next thing...</span><span className="search-key">⌘ K</span></div>
          <div className="window-label">A LITTLE BIT OF EVERYTHING <span>VIEW ALL ↗</span></div>
          <div className="mini-cards">
            <div className="mini-card mini-lilac"><div className="mini-art"><MessageCircle size={25} /><span>✳</span></div><b>Good people</b><small>Find your circle</small></div>
            <div className="mini-card mini-yellow"><div className="mini-art"><BookOpen size={25} /><span>↗</span></div><b>New skills</b><small>Learn by doing</small></div>
            <div className="mini-card mini-pink"><div className="mini-art"><Video size={25} /><span>●</span></div><b>Live moments</b><small>Join the room</small></div>
          </div>
          <div className="window-bottom"><span><span className="online-dot" /> YOUR WORLD IS OPEN</span><span>MAKE IT YOURS <ArrowUpRight size={13} /></span></div>
        </div>
      </div>
      <div className="hero-stamp"><span>ONE PLACE.</span><span>MORE POSSIBILITIES.</span><b>✳</b></div>
    </div>
  );
}

function SectionIntro({ kicker, title, text, center = false }) {
  return <motion.div className={`section-intro ${center ? "text-center" : ""}`} variants={rise} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
    <span className="eyebrow"><span className="eyebrow-dot" />{kicker}</span><h2>{title}</h2>{text && <p>{text}</p>}
  </motion.div>;
}

function ExperienceCard({ item, index }) {
  const Icon = item.icon;
  return <motion.article className={`experience-card card-${item.tone}`} variants={rise} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} transition={{ delay: index * 0.08 }}>
    <div className="card-top"><span className="card-number">{item.number}</span><span className="card-tag">{item.tag}</span></div>
    <div className="experience-icon"><Icon size={25} strokeWidth={1.8} /></div>
    <h3>{item.title}</h3><p>{item.text}</p><a href="#join" className="card-arrow" aria-label={`Explore ${item.title}`}><ArrowUpRight size={19} /></a>
  </motion.article>;
}

function HowItWorks() {
  return <section className="how-section section-pad" id="how"><div className="container how-grid">
    <div className="how-left"><SectionIntro kicker="NO COMPLICATED PLAYBOOK" title={<>A few clicks.<br /><em>A whole lot more.</em></>} text="You don't need five different apps and a dozen open tabs to get somewhere. Start with what interests you and let the rest unfold." /><a href="#join" className="text-link">Your next chapter starts here <ArrowUpRight size={17} /></a><div className="how-doodle">✳</div></div>
    <div className="steps-list">{steps.map(([n, title, text]) => <motion.div className="step-row" key={n} variants={rise} initial="hidden" whileInView="visible" viewport={{ once: true }}><span className="step-number">{n}</span><div><h3>{title}</h3><p>{text}</p></div><ArrowUpRight className="step-arrow" size={19} /></motion.div>)}</div>
  </div></section>;
}

function JoinSection() {
  return <section className="join-section" id="join"><div className="join-pattern" /><div className="container join-inner">
    <div><span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> YOUR WORLD IS WAITING</span><h2>So, what do<br />you <em>say?</em></h2><p>Bring your curiosity. Bring your ideas. Bring your people. There's room for all of it here.</p></div>
    <div className="join-actions"><a className="button button-lime button-large" href="mailto:hello@semaje.com?subject=I%20want%20to%20join%20SEMAJE">Get early access <ArrowUpRight size={19} /></a><span>No pressure. Just possibilities.</span></div>
    <div className="join-scribble">semaje<span>✳</span></div>
  </div></section>;
}

export default function HomePage() {
  return <main id="top"><Navbar />
    <section className="hero-section"><div className="container hero-grid">
      <motion.div className="hero-copy" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.12 } } }}>
        <motion.div className="hero-kicker" variants={rise}><span className="hero-kicker-icon">✳</span> A NEW WAY TO DO YOUR THING <span className="kicker-line" /></motion.div>
        <motion.h1 variants={rise}>Life has more<br />than <span>one</span> side.<br /><em>So should</em> your<br />internet.</motion.h1>
        <motion.p className="hero-description" variants={rise}>Meet the place to connect, learn, create, share and make things happen. All your worlds, finally in one.</motion.p>
        <motion.div className="hero-actions" variants={rise}><a href="#join" className="button button-dark button-large">Find your place <ArrowUpRight size={18} /></a><a href="#explore" className="watch-link"><span><Play size={13} fill="currentColor" /></span> Explore the possibilities</a></motion.div>
        <motion.div className="hero-proof" variants={rise}><div className="proof-avatars"><span>K</span><span>N</span><span>T</span><span>+</span></div><p><b>One space. Many ways to belong.</b><br />Built for everything you're becoming.</p></motion.div>
      </motion.div>
      <motion.div className="hero-art" initial={{ opacity: 0, scale: .94, x: 20 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: .9, delay: .2 }}><HeroVisual /></motion.div>
    </div><a href="#explore" className="scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></a></section>

    <section className="ticker" aria-label="What you can do on Semaje"><div className="ticker-track">{Array.from({ length: 2 }).map((_, i) => <div className="ticker-group" key={i}><span>CONNECT</span><b>✳</b><span>LEARN</span><b>✳</b><span>CREATE</span><b>✳</b><span>DISCOVER</span><b>✳</b><span>TRADE</span><b>✳</b><span>GROW</span><b>✳</b></div>)}</div></section>

    <section className="explore-section section-pad" id="explore"><div className="container"><SectionIntro kicker="MORE THAN ONE THING" title={<>Whatever you're into.<br /><em>There's a place for it.</em></>} text="The best things in life don't fit into neat little boxes. Neither should the place where you spend your time." /><div className="experience-grid">{experiences.map((item, i) => <ExperienceCard item={item} index={i} key={item.number} />)}</div></div></section>

    <section className="feature-band" id="why"><div className="container feature-grid"><div className="feature-art"><div className="feature-circle circle-back" /><div className="feature-circle circle-front"><span>✳</span><b>MAKE<br />ROOM<br />FOR MORE.</b></div><div className="feature-chip chip-one"><Users size={16} /> Your people</div><div className="feature-chip chip-two"><BookOpen size={16} /> Your next skill</div><div className="feature-chip chip-three"><Store size={16} /> Your next move</div></div><div className="feature-copy"><SectionIntro kicker="WHY SEMAJE" title={<>Because your life<br />isn't <em>one-dimensional.</em></>} text="Right now, your conversations live in one place. Your classes in another. Your ideas, your business, your communities — scattered everywhere. Semaje brings those parts closer, so moving from one good thing to the next feels natural." /><div className="feature-points"><div><span><Check size={15} /></span> Less app-hopping, more doing</div><div><span><Check size={15} /></span> One home for different interests</div><div><span><Check size={15} /></span> Opportunities to learn, share and earn</div></div></div></div></section>

    <HowItWorks />

    <section className="classroom-section section-pad"><div className="container classroom-grid"><div className="classroom-copy"><SectionIntro kicker="LEARNING, WITH THE ROOM ALIVE" title={<>Not another<br /><em>boring online class.</em></>} text="Imagine a classroom where people can talk, write on the same board, solve challenges, split into teams and actually take part. That's the direction we're building towards." /><a href="#join" className="text-link">Be part of what we're building <ArrowUpRight size={17} /></a></div><div className="classroom-preview"><div className="class-top"><div><span className="class-live"><i /> LIVE CLASSROOM</span><h3>Creative minds, together.</h3></div><span className="class-attendees"><Users size={15} /> 24 here</span></div><div className="class-stage"><div className="stage-avatar">A<span>●</span></div><div className="stage-copy"><span>YOUR TEACHER IS SHARING</span><b>Ideas become<br /><em>real things.</em></b><div className="stage-underline" /></div><div className="stage-spark">✳</div></div><div className="class-tools"><span><Mic2 size={16} /> Audio</span><span><MessageCircle size={16} /> Chat</span><span><BookOpen size={16} /> Board</span><span><Zap size={16} /> Quiz</span><span><Users size={16} /> Teams</span></div><div className="class-footer"><span><span className="online-dot" /> Everyone can participate</span><span>BUILT TOGETHER <Sparkles size={13} /></span></div></div></div></section>

    <section className="closing-strip"><div className="container closing-inner"><span>ONE ACCOUNT. MANY POSSIBILITIES.</span><p>From your first hello to your next big idea.</p><a href="#join">Let's make it happen <ArrowUpRight size={17} /></a></div></section>
    <JoinSection />
    <footer className="site-footer"><div className="container footer-main"><div><Brand light /><p>Say hello to more of what life has to offer.</p></div><div className="footer-links"><div><b>EXPLORE</b><a href="#explore">The experience</a><a href="#how">How it works</a><a href="#why">Why Semaje</a></div><div><b>GET IN TOUCH</b><a href="mailto:hello@semaje.com">Say hello</a><a href="#join">Early access</a></div></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} SEMAJE. MADE FOR WHAT'S NEXT.</span><span>CONNECT. GROW. MAKE IT HAPPEN. <span className="footer-star">✳</span></span></div></footer>
  </main>;
}
