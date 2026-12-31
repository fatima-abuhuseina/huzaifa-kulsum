"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { RotateCcw } from "lucide-react";

const ASSETS = "/cards/muslim-card1";

const DUA = "بارك الله لكما وبارك عليكما وجمع بينكما بخير";
const EVENT_DATE = new Date("2027-01-11T11:30:00+05:30").getTime();
const MUSIC_SRC: string | null = null;

const events = [
  {
    title: "Nikah", day: "Monday", date: "11 January 2027", time: "11:30 AM",
    venue: "Royal Palace", address: "Vanch Road, Lasalgaon, Tal. Niphad, Dist. Nashik",
    image: "nikah-couple.png", kind: "nikah",
  },
  {
    title: "Reception", day: "Wednesday", date: "13 January 2027", time: "7:00 PM",
    venue: "Lasalgaon", address: "Opp. Nirmala Urdu High School, behind the M.G. Pada Road, Lasalgaon, Tal. Niphad, Dist. Nashik",
    image: "reception-couple.png", kind: "reception",
  },
];

function Ornament() {
  return <div className="ornament" aria-hidden="true"><span /><b>✧</b><span /></div>;
}


const LAST_FRAME = 48;
const frameUrl = (n: number) =>
  `${ASSETS}/opening/ribbon/${String(n).padStart(2, "0")}.jpg`;

function RibbonPanel({ frame, couple, date }: { frame: number; couple: string; date: string }) {
  return <div className="ribbon-panel" aria-hidden="true">
    <img className="opening-image" src={frameUrl(frame)} alt="" draggable={false} />
    <div className="ribbon-card-copy"><p>Nikah Invitation</p><h2>{couple}</h2><p>{date}</p></div>
  </div>;
}

function RevealPanel() {
  return <div className="reveal-panel" role="img" aria-label="Nikah invitation of Radhika and Rashid, 11 January 2027">
    <img className="opening-image" src={`${ASSETS}/section-bg-radhika-rashid.png`} alt="" draggable={false} />
    <div className="intro-card-copy"><p>Nikah Invitation</p><h1>Radhika<span>&amp;</span>Rashid</h1><p>11 & 13 January 2027</p></div>
  </div>;
}

function Opening({ onOpen, onStart }: { onOpen: () => void; onStart: () => void }) {
  const [frame, setFrame] = useState(1);
  const [phase, setPhase] = useState<"closed" | "untying" | "opening">("closed");
  const drag = useRef<{ y: number; frame: number } | null>(null);
  const frameRef = useRef(1);
  const raf = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openingRef = useRef(false);

  useEffect(() => {
    const images = Array.from({ length: LAST_FRAME }, (_, i) => {
      const img = new Image();
      img.src = frameUrl(i + 1);
      return img;
    });
    const curtain = new Image();
    curtain.src = `${ASSETS}/opening/curtain-closed.png`;
    return () => {
      cancelAnimationFrame(raf.current);
      if (timer.current) clearTimeout(timer.current);
      void images;
    };
  }, []);

  function updateFrame(n: number) {
    frameRef.current = n;
    setFrame(n);
  }

  function finish() {
    if (openingRef.current) return;
    openingRef.current = true;
    onStart();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpen();
      return;
    }
    setPhase("untying");
    const start = performance.now();
    const first = frameRef.current;
    const duration = Math.max(250, (LAST_FRAME - first) * 26);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      updateFrame(Math.min(LAST_FRAME, Math.round(first + (LAST_FRAME - first) * progress)));
      if (progress < 1) raf.current = requestAnimationFrame(tick);
      else {
        setPhase("opening");
        timer.current = setTimeout(onOpen, 2850);
      }
    };
    raf.current = requestAnimationFrame(tick);
  }

  return <div className="intro-overlay">
    <div className="intro-stage">
      <RevealPanel />
      {phase !== "opening" ? <RibbonPanel frame={frame} couple="Radhika & Rashid" date="11 & 13 January 2027" /> : <>
        <div className="door door-left"><img className="opening-image" src={`${ASSETS}/opening/curtain-closed.png`} alt="" /></div>
        <div className="door door-right"><img className="opening-image" src={`${ASSETS}/opening/curtain-closed.png`} alt="" /></div>
        <div className="ribbon-dismiss"><RibbonPanel frame={LAST_FRAME} couple="Radhika & Rashid" date="11 & 13 January 2027" /></div>
      </>}
      <button className="pull-zone" type="button" aria-label="Pull the lantern or tap to open the invitation"
        disabled={phase !== "closed"}
        onPointerDown={e => {
          onStart();
          drag.current = { y: e.clientY, frame: frameRef.current };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={e => {
          if (!drag.current || openingRef.current) return;
          const delta = Math.max(0, e.clientY - drag.current.y);
          const stageHeight = e.currentTarget.closest(".intro-stage")?.getBoundingClientRect().height || 700;
          updateFrame(Math.max(1, Math.min(LAST_FRAME, Math.round(drag.current.frame + delta / (stageHeight * .26) * 47))));
        }}
        onPointerUp={e => {
          if (drag.current) {
            drag.current = null;
            e.currentTarget.releasePointerCapture(e.pointerId);
            finish();
          }
        }}
        onPointerCancel={() => { drag.current = null; finish(); }}
        onClick={finish} />
    </div>
  </div>;
}

function Countdown() {
  const [time, setTime] = useState(0);
  useEffect(() => {
    const update = () => setTime(Math.max(0, EVENT_DATE - Date.now()));
    update(); const interval = setInterval(update, 1000); return () => clearInterval(interval);
  }, []);
  const seconds = Math.floor(time / 1000);
  const units = [
    [Math.floor(seconds / 86400), "Days"], [Math.floor(seconds / 3600) % 24, "Hours"],
    [Math.floor(seconds / 60) % 60, "Minutes"], [seconds % 60, "Seconds"],
  ];
  return <div className="countdown" aria-label="Countdown to 11 January 2027">
    <img src={`${ASSETS}/countdown-frame.png`} alt="" />
    <div className="countdown-units">{units.map(([n, label]) => <div key={label}><strong>{String(n).padStart(2, "0")}</strong><span>{label}</span></div>)}</div>
  </div>;
}

function EventSection({ event }: { event: typeof events[number] }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.address}`)}`;
  return <section className={`paper-section event-section ${event.kind} ${event.image ? "with-couple" : "without-couple"}`}>
    <div className="event-content animate-in">
      {event.kind === "nikah" && <p className="invite-line">In sha Allah</p>}
      <h2>{event.title}</h2>
      <Ornament />
      <p className="event-day">{event.day}</p>
      <p className="event-date">{event.date}</p>
      <p className="event-time">{event.time}</p>
      <div className="venue-separator" />
      <p className="venue-label">Venue</p>
      <h3>{event.venue}</h3>
      <p className="venue-address">{event.address}</p>
      <a className="map-link" href={maps} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌖</span> View Location</a>
      {event.image && <img className="event-couple" src={`${ASSETS}/${event.image}`} alt="Illustration of the wedding couple" loading="lazy" />}
    </div>
  </section>;
}

export default function Invitation() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    document.body.style.overflow = isOpen ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    document.querySelectorAll(".animate-in").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [isOpen]);
  const open = useCallback(() => { setIsOpen(true); window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.paused) return;
    audio.play().then(() => setIsPlaying(true)).catch(() => { });
  }, []);
  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().then(() => setIsPlaying(true)).catch(() => { });
    else { audio.pause(); setIsPlaying(false); }
  }
  return <>
    {!isOpen && <Opening onOpen={open} onStart={startMusic} />}
    <main className="invitation" aria-hidden={!isOpen} inert={!isOpen}>
      <section className="hero-section" aria-label="Radhika and Rashid, January 2027">
        <img className="hero-image" src={`${ASSETS}/section-bg-radhika-rashid.png`} alt="" /><div className="hero-copy"><p>Nikah &amp; Reception Invitation</p><h1>Radhika <span>&amp;</span> Rashid</h1><p>11 &amp; 13 January 2027</p></div>
        <button className="replay" aria-label="Replay invitation" onClick={() => { window.scrollTo({ top: 0, behavior: "instant" }); setIsOpen(false); }}><RotateCcw /></button>
        <a className="scroll-hint" href="#verse" aria-label="Scroll down to invitation">Scroll down <span aria-hidden="true">↓</span></a>
      </section>
      <section id="verse" className="paper-section verse-section" aria-label="Surah An-Naba 78:8">
        <div className="verse-content animate-in">
          <p lang="ar" dir="rtl">وَخَلَقْنَاكُمْ أَزْوَاجًا</p>
          <p>And We created you<br /><em>in pairs</em></p>
          <small>Surah An-Naba 78:8</small>
        </div>
      </section>
      <section className="paper-section welcome-section" aria-label="The couple and their families">
        <div className="welcome-content animate-in">
          <p className="family-ribbon">Together with their families</p>
          <h1>Radhika</h1>
          <div className="name-and">&amp;</div>
          <h2 className="bride-name">Rashid</h2>
        </div>
      </section>
      <section className="paper-section countdown-section">
        <div className="countdown-content animate-in">
          <h2>Save the Date</h2>
          <Ornament />
          <p className="date-hero">11 January 2027</p>
          <p className="countdown-caption">Counting down to our Nikah</p>
          <Countdown />
        </div>
      </section>
      <section className="paper-section flow-video-section"><div className="event-content animate-in"><h2>Invitation Film</h2><Ornament /><div className="film-video-wrap"><video src="/flow-intro.mp4" controls playsInline preload="metadata" aria-label="Google Flow wedding invitation film for Radhika and Rashid" /><div className="film-card-copy"><p>Nikah Invitation</p><h3>Radhika <span>&amp;</span> Rashid</h3><p>11 January 2027</p></div></div></div></section>
      {events.map(event => <EventSection key={event.kind} event={event} />)}
      <section className="paper-section closing-section">
        <div className="closing-content animate-in">
          <h2>With Love &amp; Duas</h2>
          <Ornament />
          <p className="dua" lang="ar" dir="rtl">{DUA}</p>
          <p className="dua-meaning">May Allah bless you both, shower His blessings upon you both, and unite you in goodness.</p>
          <Ornament />
          <p className="closing-copy">We look forward to celebrating this blessed occasion with you.</p>
          
        </div>
      </section>
    </main>
    {MUSIC_SRC && <><audio ref={audioRef} src={MUSIC_SRC} loop preload="auto" /><button className="music-toggle" onClick={toggleMusic} aria-label={isPlaying ? "Pause music" : "Play music"}>{isPlaying ? "Ⅱ" : "♪"}</button></>}
  </>;
}

