"use client";

import { useEffect, useRef, useState } from "react";

import { RotateCcw, ChevronDown } from "lucide-react";

const ASSETS = "/cards/muslim-card1";

const DUA = "بارك الله لكما وبارك عليكما وجمع بينكما بخير";
const EVENT_DATE = new Date("2027-01-08T00:00:00+05:30").getTime();
const MUSIC_SRC: string | null = null; // Set to /music.mp3 once the client's song is provided.

const events = [
  {
    title: "Nikah", day: "Friday", date: "8th January 2027", time: "After Namaz-e-Asar",
    venue: "Masjid-e-Qutab Shahi", address: "Bagh-e-Aam, Public Garden, Nampally, Hyderabad",
    image: "nikah-couple.png", kind: "nikah",
  },
  {
    title: "Vidai", day: "Saturday", date: "9th January 2027", time: "9:00 PM",
    venue: "Officer’s Mess Function Hall", address: "Gov. Press Road, Hyderabad",
    image: null, kind: "vidai",
  },
  {
    title: "Valima Dinner", day: "Monday", date: "11th January 2027", time: "9:00 PM",
    venue: "Royal Hyatt Convention", address: "Pillar No. 211, Upperpally, Hyderabad",
    image: "reception-couple.png", kind: "valima",
  },
];

function Ornament() {
  return <div className="ornament" aria-hidden="true"><span /><b>✧</b><span /></div>;
}


const frames = Array.from({ length: 48 }, (_, i) =>
  ASSETS + "/opening/ribbon/" + String(i + 1).padStart(2, "0") + ".jpg"
);

function Opening({ onOpen }: { onOpen: () => void }) {
  const [phase, setPhase] = useState<"ready" | "pull" | "split" | "reveal" | "still">("ready");
  const cover = useRef<HTMLDivElement>(null);
  const reveal = useRef<HTMLVideoElement>(null);
  const images = useRef<HTMLImageElement[]>([]);
  const origin = useRef<number | null>(null);

  useEffect(() => {
    images.current = frames.map(src => {
      const image = new Image();
      image.src = src;
      return image;
    });
  }, []);

  useEffect(() => {
    if (phase === "pull") {
      const start = performance.now();
      let id: number;
      let last = -1;
      const animate = (now: number) => {
        const elapsed = now - start;
        const index = Math.min(47, Math.floor(elapsed / 1000 * 48));
        for (let i = index; i > last; i--) {
          if (images.current[i].naturalWidth) {
            cover.current?.style.setProperty("--frame", "url(" + frames[i] + ")");
            last = i;
            break;
          }
        }
        if (elapsed >= 1200) setPhase("split");
        else id = requestAnimationFrame(animate);
      };
      id = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(id);
    }
    if (phase === "split") {
      const timeout = window.setTimeout(() => setPhase("reveal"), 560);
      return () => window.clearTimeout(timeout);
    }
    if (phase === "reveal") {
      const film = reveal.current!;
      film.playbackRate = 1.9;
      let cancelled = false;
      film.play().catch(() => {
        if (!cancelled) setPhase("still");
      });
      return () => { cancelled = true; };
    }
  }, [phase]);

  function start() {
    setPhase(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "still" : "pull");
  }
  const showing = phase === "reveal" || phase === "still";
  return <div className="intro-overlay">
    <div className="intro-stage">
      {phase === "still" ? <img className="opening-image" src="/reveal.jpg" alt="Huzaifa and Kulsum, 8 January 2027" /> :
        <video ref={reveal} className="opening-image" muted playsInline preload="auto"
          poster={ASSETS + "/opening/curtain-closed.png"} src="/reveal.mp4"
          onEnded={() => setPhase("still")} />}
      {!showing && <div ref={cover} className={"cover " + phase} aria-hidden="true">
        <div className="leaf left" /><div className="leaf right" />
      </div>}
      {phase === "ready" && <button type="button" className="pull-zone" aria-label="Pull the lantern or tap to open the invitation"
        onPointerDown={e => { origin.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => { if (origin.current !== null && e.clientY - origin.current > 22) start(); }}
        onPointerCancel={() => { origin.current = null; }}
        onClick={start} />}
      {showing && <>
        <button className="replay" aria-label="Replay invitation" onClick={() => { origin.current = null; cover.current?.style.setProperty("--frame", "url(" + frames[0] + ")"); reveal.current?.load(); setPhase("ready"); }}><RotateCcw /></button>
        <button className="continue" onClick={onOpen}>Continue <ChevronDown /></button>
      </>}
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
  return <div className="countdown" aria-label="Countdown to 8 January 2027">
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
  function open() { setIsOpen(true); window.scrollTo({ top: 0, behavior: "instant" }); }
  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().then(() => setIsPlaying(true)).catch(() => { });
    else { audio.pause(); setIsPlaying(false); }
  }
  return <>
    {!isOpen && <Opening onOpen={open} />}
    <main className="invitation" aria-hidden={!isOpen} inert={!isOpen}>
      <section className="hero-section" aria-label="Huzaifa and Kulsum, 8 January 2027">
        <img className="hero-image" src="/reveal.jpg" alt="Huzaifa and Kulsum, 8 January 2027" />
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
          <h1>Mohammed Huzaifa Ansari</h1>
          <p className="parent">Son of Mohammed Umar Ansari</p>
          <div className="name-and">&amp;</div>
          <h2 className="bride-name">Kulsum</h2>
          <p className="parent">Daughter of Syed Maqsood Ali Sahab</p>
        </div>
      </section>
      <section className="paper-section countdown-section">
        <div className="countdown-content animate-in">
          <h2>Save the Date</h2>
          <Ornament />
          <p className="date-hero">8 January 2027</p>
          <p className="countdown-caption">Counting down to our Nikah</p>
          <Countdown />
        </div>
      </section>
      {events.map(event => <EventSection key={event.kind} event={event} />)}
      <section className="paper-section closing-section">
        <div className="closing-content animate-in">
          <h2>With Love &amp; Duas</h2>
          <Ornament />
          <p className="dua" lang="ar" dir="rtl">{DUA}</p>
          <p className="dua-meaning">May Allah bless you both, shower His blessings upon you both, and unite you in goodness.</p>
          <Ornament />
          <p className="closing-copy">We look forward to celebrating this blessed occasion with you.</p>
          <p className="family">From Ansari's family</p>
        </div>
      </section>
    </main>
    {MUSIC_SRC && <><audio ref={audioRef} src={MUSIC_SRC} loop preload="none" /><button className="music-toggle" onClick={toggleMusic} aria-label={isPlaying ? "Pause music" : "Play music"}>{isPlaying ? "Ⅱ" : "♪"}</button></>}
  </>;
}

