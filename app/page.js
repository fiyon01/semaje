"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown, ArrowRight, ArrowUpRight, AudioLines, BookOpen, Check, Compass,
  GraduationCap, Menu, MessageCircle, Mic2, Play, Sparkles, Store, Users, Video, X, Zap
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
  const links = [["Explore", "#explore"], ["How it works", "#how"], ["Modules", "#modules"], ["Why Semaje", "#why"]];
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Brand />
        <nav className={`nav-links ${open ? "nav-open" : ""}`} aria-label="Main navigation">
          {links.map(([label, href]) => <a key={label} href={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a className="mobile-auth" href="/login" onClick={() => setOpen(false)}>Log in <ArrowUpRight size={15} /></a>
          <a className="mobile-cta" href="/signup" onClick={() => setOpen(false)}>Get started <ArrowRight size={16} /></a>
        </nav>
        <div className="nav-actions">
          <a className="login-link" href="/login">Log in</a>
          <a className="button button-dark nav-cta" href="/signup">Join Semaje <ArrowUpRight size={16} /></a>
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


const moduleGuides = [
  { id: "connect", number: "01", label: "CONNECT", title: "Find people who get you.", intro: "Discover communities around your interests, follow people, join conversations and turn a passing hello into a real connection.", steps: ["Choose interests that feel like you", "Explore people, posts and communities", "Follow, join in and start conversations"], icon: Users, tone: "connect" },
  { id: "rooms", number: "02", label: "LIVE ROOMS", title: "Step into the room. Be part of it.", intro: "Join a live room for a class, discussion, workshop or open conversation. Talk, share ideas, collaborate and take part.", steps: ["Browse live rooms or open an invite", "Join with audio, video or chat", "Raise your hand, share and collaborate"], icon: Video, tone: "rooms" },
  { id: "courses", number: "03", label: "CREATE COURSES", title: "Turn what you know into a learning experience.", intro: "Creators and educators build structured courses, add lessons and resources, choose free or paid access and invite learners to enrol.", steps: ["Create a course and describe the outcome", "Add modules, video lessons and resources", "Publish free or paid and track learners"], icon: BookOpen, tone: "courses" },
  { id: "meetings", number: "04", label: "ONLINE MEETINGS", title: "Bring everyone together, without the fuss.", intro: "Start an instant meeting or schedule one for later. Share a link, welcome participants and use the tools you need to get things done.", steps: ["Start now or schedule a meeting", "Share a link or room invitation", "Meet, present, chat and wrap up"], icon: AudioLines, tone: "meetings" },
  { id: "marketplace", number: "05", label: "STORES & MARKETPLACE", title: "Discover it. Buy it. Get it delivered.", intro: "Sellers open digital storefronts and list products. Shoppers discover items across the marketplace, pay securely and follow the order through delivery.", steps: ["Discover a store or search the marketplace", "Choose a product and review its details", "Pay, track the order and receive delivery"], icon: Store, tone: "marketplace" },
];

function ModuleWalkthrough() {
  const [activeSteps, setActiveSteps] = useState({ connect: 0, rooms: 0, courses: 0, meetings: 0, marketplace: 0 });
  const chooseStep = (id, step) => setActiveSteps((current) => ({ ...current, [id]: step }));
  const stepPrompts = {
    connect: ["Your interests shape the people and communities you discover.", "Explore topic-led spaces and conversations that match your interests.", "Join a community and take part in the conversation."],
    rooms: ["Find a live discussion, class or workshop to join.", "Choose how you want to participate: audio, video or chat.", "Use room tools to contribute, ask questions and collaborate."],
    courses: ["Set a clear learning outcome for your course.", "Organise lessons and resources into a useful learning path.", "Choose free or paid access before publishing your course."],
    meetings: ["Start an instant meeting or choose a time to meet.", "Share a room link with the people you want to invite.", "Use meeting tools to talk, present and exchange ideas."],
    marketplace: ["Browse stores and discover products from different sellers.", "Review product details before deciding what to buy.", "A future checkout can connect payment, order updates and delivery tracking."]
  };
  return <section className="module-section section-pad" id="modules">
    <div className="container">
      <SectionIntro kicker="SEE HOW EACH PART WORKS" title={<>Not just features.<br /><em>Here&apos;s how you use them.</em></>} text="Every part of Semaje has a simple journey. Start with what you came for, then move naturally into everything else." />
      <div className="module-guide-list">
        {moduleGuides.map((item, index) => {
          const Icon = item.icon;
          return <motion.article className={`module-guide module-${item.tone}`} key={item.id} variants={rise} initial="hidden" whileInView="visible" viewport={{ once: true, amount: .12 }}>
            <div className="module-copy">
              <div className="module-kicker"><span>{item.number}</span><i />{item.label}</div>
              <h3>{item.title}</h3><p>{item.intro}</p>
              <ol className="module-steps">{item.steps.map((step, i) => <li key={step}><button type="button" className={activeSteps[item.id] === i ? "module-step-button is-active" : "module-step-button"} aria-pressed={activeSteps[item.id] === i} onClick={() => chooseStep(item.id, i)}><span>{i + 1}</span>{step}<ArrowUpRight size={13} /></button></li>)}</ol>
              <a className="module-link" href="/signup">Explore this on Semaje <ArrowUpRight size={16}/></a>
            </div>
            <div className="module-visual" aria-label={`${item.label} product preview`}>
              {item.id === "connect" && <div className="connect-demo">
                <div className="demo-topline"><span>DISCOVER YOUR PEOPLE</span><span className="demo-live-dot">● FOR YOU</span></div>
                <div className="connect-search">⌕ <span>Photography, design, running...</span></div>
                <div className="community-tile community-violet"><div className="community-art">✳</div><div><b>Creative minds</b><small>Design · Ideas · Inspiration</small></div><span>JOIN +</span></div>
                <div className="community-tile community-green"><div className="community-art">◉</div><div><b>Weekend explorers</b><small>Outdoors · Travel · People</small></div><span>JOIN +</span></div>
                <div className="connect-post"><div className="demo-avatar">JM</div><div><b>James Mwangi</b><small>Shared in Creative minds</small><p>What are you working on this week?</p><span>♡ 24&nbsp;&nbsp; ◯ 8 comments&nbsp;&nbsp; ↗ Share</span></div></div>
              </div>}
              {item.id === "rooms" && <div className="room-demo">
                <div className="demo-topline"><span>LIVE NOW</span><span className="demo-live-dot">● 18 IN ROOM</span></div>
                <div className="room-stage"><div className="room-person person-one">A<span>HOST</span></div><div className="room-person person-two">N</div><div className="room-stage-note"><small>THE OPEN CREATIVE ROOM</small><b>Ideas are better<br/>when shared.</b></div></div>
                <div className="room-chat"><span className="chat-bubble">Amina: Love this perspective!</span><span className="chat-bubble chat-reply">You: Let&apos;s build on it ✨</span></div>
                <div className="room-controls"><span>◉ Mic</span><span>▣ Camera</span><span>▤ Share</span><span className="room-leave">Leave room</span></div>
              </div>}
              {item.id === "courses" && <div className="course-demo">
                <div className="demo-topline"><span>COURSE BUILDER</span><span className="draft-pill">DRAFT</span></div>
                <div className="course-cover"><span>CREATOR CLASS</span><b>Build a brand<br/><em>that feels like you.</em></b><small>By Wanjiku N.</small></div>
                <div className="course-meta"><div><b>Course content</b><small>4 modules · 12 lessons</small></div><span className="course-price">KSh 1,500</span></div>
                <div className="lesson-row"><span>01</span><div><b>Start with your why</b><small>Video · 08:24</small></div><span>✓</span></div>
                <div className="lesson-row"><span>02</span><div><b>Know your audience</b><small>Reading · 5 min</small></div><span>↗</span></div>
                <div className="course-publish">Publish course <ArrowUpRight size={14}/></div>
              </div>}
              {item.id === "meetings" && <div className="meeting-demo">
                <div className="demo-topline"><span>YOUR MEETING SPACE</span><span className="demo-live-dot">● READY</span></div>
                <div className="meeting-title"><small>TEAM CATCH-UP · TODAY</small><b>Let&apos;s make progress.</b><span>Invite people with one simple link.</span></div>
                <div className="meeting-people"><div className="meeting-person mp-one">GK</div><div className="meeting-person mp-two">AM</div><div className="meeting-person mp-three">JN</div><div className="meeting-person mp-four">+4</div></div>
                <div className="meeting-link">semaje.com/meet/team-catchup <span>▢</span></div>
                <div className="meeting-tools"><span>◉ Audio</span><span>▣ Video</span><span>▤ Share screen</span><span>☰ Chat</span></div>
              </div>}
              {item.id === "marketplace" && <div className="shop-demo">
                <div className="shop-top"><b>semaje <span>marketplace</span></b><span>⌕ &nbsp;♡ &nbsp;▢</span></div>
                <div className="shop-heading"><small>GOOD FINDS, GREAT PEOPLE</small><b>Something caught<br/>your eye?</b></div>
                <div className="product-row">
                  <div className="product-card product-one"><div className="product-art art-headphones"><span>♫</span></div><b>Studio headphones</b><small>KSh 3,200</small><span className="product-action">View item ↗</span></div>
                  <div className="product-card product-two"><div className="product-art art-bag"><span>◒</span></div><b>Everyday tote</b><small>KSh 950</small><span className="product-action">View item ↗</span></div>
                </div>
                <div className="checkout-flow"><div className="checkout-node"><span>01</span><b>Discover</b><small>Find a store</small></div><i>→</i><div className="checkout-node"><span>02</span><b>Choose</b><small>Pick a product</small></div><i>→</i><div className="checkout-node"><span>03</span><b>Pay</b><small>Checkout</small></div><i>→</i><div className="checkout-node"><span>04</span><b>Receive</b><small>Track delivery</small></div></div>
              </div>}
              <div className="demo-feedback" aria-live="polite"><span>STEP {activeSteps[item.id] + 1} OF 3</span><p>{stepPrompts[item.id][activeSteps[item.id]]}</p></div>
            </div>
          </motion.article>;
        })}
      </div>
    </div>
  </section>;
}

function JoinSection() {
  return <section className="join-section" id="join"><div className="join-pattern" /><div className="container join-inner">
    <div><span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> YOUR WORLD IS WAITING</span><h2>So, what do<br />you <em>say?</em></h2><p>Bring your curiosity. Bring your ideas. Bring your people. There&apos;s room for all of it here.</p></div>
    <div className="join-actions"><a className="button button-lime button-large" href="/signup">Create your account <ArrowUpRight size={19} /></a><span>No pressure. Just possibilities.</span></div>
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
        <motion.div className="hero-actions" variants={rise}><a href="/signup" className="button button-dark button-large">Find your place <ArrowUpRight size={18} /></a><a href="#explore" className="watch-link"><span><Play size={13} fill="currentColor" /></span> Explore the possibilities</a></motion.div>
        <motion.div className="hero-proof" variants={rise}><div className="proof-avatars"><span>K</span><span>N</span><span>T</span><span>+</span></div><p><b>One space. Many ways to belong.</b><br />Built for everything you&apos;re becoming.</p></motion.div>
      </motion.div>
      <motion.div className="hero-art" initial={{ opacity: 0, scale: .94, x: 20 }} animate={{ opacity: 1, scale: 1, x: 0 }} transition={{ duration: .9, delay: .2 }}><HeroVisual /></motion.div>
    </div><a href="#modules" className="scroll-cue"><span>SCROLL TO EXPLORE</span><ArrowDown size={15} /></a></section>

    <section className="ticker" aria-label="What you can do on Semaje"><div className="ticker-track">{Array.from({ length: 2 }).map((_, i) => <div className="ticker-group" key={i}><span>CONNECT</span><b>✳</b><span>LEARN</span><b>✳</b><span>CREATE</span><b>✳</b><span>DISCOVER</span><b>✳</b><span>TRADE</span><b>✳</b><span>GROW</span><b>✳</b></div>)}</div></section>

    <section className="explore-section section-pad" id="explore"><div className="container"><SectionIntro kicker="MORE THAN ONE THING" title={<>Whatever you&apos;re into.<br /><em>There&apos;s a place for it.</em></>} text="The best things in life don't fit into neat little boxes. Neither should the place where you spend your time." /><div className="experience-grid">{experiences.map((item, i) => <ExperienceCard item={item} index={i} key={item.number} />)}</div></div></section>

    <section className="feature-band" id="why"><div className="container feature-grid"><div className="feature-art"><div className="feature-circle circle-back" /><div className="feature-circle circle-front"><span>✳</span><b>MAKE<br />ROOM<br />FOR MORE.</b></div><div className="feature-chip chip-one"><Users size={16} /> Your people</div><div className="feature-chip chip-two"><BookOpen size={16} /> Your next skill</div><div className="feature-chip chip-three"><Store size={16} /> Your next move</div></div><div className="feature-copy"><SectionIntro kicker="WHY SEMAJE" title={<>Because your life<br />isn&apos;t <em>one-dimensional.</em></>} text="Right now, your conversations live in one place. Your classes in another. Your ideas, your business, your communities — scattered everywhere. Semaje brings those parts closer, so moving from one good thing to the next feels natural." /><div className="feature-points"><div><span><Check size={15} /></span> Less app-hopping, more doing</div><div><span><Check size={15} /></span> One home for different interests</div><div><span><Check size={15} /></span> Opportunities to learn, share and earn</div></div></div></div></section>

    <ModuleWalkthrough />\n\n    <HowItWorks />

    <section className="classroom-section section-pad"><div className="container classroom-grid"><div className="classroom-copy"><SectionIntro kicker="LEARNING, WITH THE ROOM ALIVE" title={<>Not another<br /><em>boring online class.</em></>} text="Imagine a classroom where people can talk, write on the same board, solve challenges, split into teams and actually take part. That's the direction we're building towards." /><a href="#join" className="text-link">Be part of what we&apos;re building <ArrowUpRight size={17} /></a></div><div className="classroom-preview"><div className="class-top"><div><span className="class-live"><i /> LIVE CLASSROOM</span><h3>Creative minds, together.</h3></div><span className="class-attendees"><Users size={15} /> 24 here</span></div><div className="class-stage"><div className="stage-avatar">A<span>●</span></div><div className="stage-copy"><span>YOUR TEACHER IS SHARING</span><b>Ideas become<br /><em>real things.</em></b><div className="stage-underline" /></div><div className="stage-spark">✳</div></div><div className="class-tools"><span><Mic2 size={16} /> Audio</span><span><MessageCircle size={16} /> Chat</span><span><BookOpen size={16} /> Board</span><span><Zap size={16} /> Quiz</span><span><Users size={16} /> Teams</span></div><div className="class-footer"><span><span className="online-dot" /> Everyone can participate</span><span>BUILT TOGETHER <Sparkles size={13} /></span></div></div></div></section>

    <section className="closing-strip"><div className="container closing-inner"><span>ONE ACCOUNT. MANY POSSIBILITIES.</span><p>From your first hello to your next big idea.</p><a href="#join">Let&apos;s make it happen <ArrowUpRight size={17} /></a></div></section>
    <JoinSection />
    <footer className="site-footer"><div className="container footer-main"><div><Brand light /><p>Say hello to more of what life has to offer.</p></div><div className="footer-links"><div><b>EXPLORE</b><a href="#explore">The experience</a><a href="#how">How it works</a><a href="#why">Why Semaje</a></div><div><b>GET IN TOUCH</b><a href="mailto:hello@semaje.com">Say hello</a><a href="/signup">Create an account</a></div></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} SEMAJE. MADE FOR WHAT&apos;S NEXT.</span><span>CONNECT. GROW. MAKE IT HAPPEN. <span className="footer-star">✳</span></span></div></footer>
  </main>;
}
