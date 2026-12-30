"use client";

import { useEffect, useRef, useState } from "react";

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
  return <div className="ornament" aria-hidden="true"><span/><b>✧</b><span/></div>;
}


function Opening({ onOpen }: { onOpen: () => void }) {
  const ribbon = useRef<HTMLVideoElement>(null);
  const reveal = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<"ready" | "ribbon" | "reveal">("ready");
  const [retry, setRetry] = useState(false);
  const started = useRef(false);

  function play(video: HTMLVideoElement | null) {
    setRetry(false);
    video?.play().catch(() => setRetry(true));
  }
  function start() {
    if (started.current) return;
    started.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onOpen();
    setPhase("ribbon");
    play(ribbon.current);
  }
  function next() {
    setPhase("reveal");
    play(reveal.current);
  }
  return <div className="intro-overlay">
    <div className="intro-stage">
      <video ref={reveal} className="opening-image" muted playsInline preload="auto"
        src="/reveal.mp4" onEnded={onOpen} onError={() => { if (reveal.current?.error && started.current) setRetry(true); }} />
      {phase !== "reveal" && <video ref={ribbon} className="opening-image ribbon-film" muted playsInline
        preload="auto" poster="/ribbon.jpg" src="/ribbon.mp4" onEnded={next}
        onError={() => { if (started.current) setRetry(true); }} />}
      {phase === "ready" && <button type="button" className="pull-zone" aria-label="Pull the lantern or tap to open the invitation"
        onPointerUp={start} onClick={start} />}
      {retry && <button className="resume-film" onClick={() => play(phase === "reveal" ? reveal.current : ribbon.current)}>Continue</button>}
      {phase !== "ready" && <button className="skip-film" onClick={onOpen}>Skip intro</button>}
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
    <img src={`${ASSETS}/countdown-frame.png`} alt=""/>
    <div className="countdown-units">{units.map(([n, label]) => <div key={label}><strong>{String(n).padStart(2,"0")}</strong><span>{label}</span></div>)}</div>
  </div>;
}

function EventSection({ event }: { event: typeof events[number] }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.address}`)}`;
  return <section className={`paper-section event-section ${event.kind} ${event.image ? "with-couple" : "without-couple"}`}>
    <div className="event-content animate-in">
      {event.kind === "nikah" && <p className="invite-line">In sha Allah</p>}
      <h2>{event.title}</h2>
      <Ornament/>
      <p className="event-day">{event.day}</p>
      <p className="event-date">{event.date}</p>
      <p className="event-time">{event.time}</p>
      <div className="venue-separator"/>
      <p className="venue-label">Venue</p>
      <h3>{event.venue}</h3>
      <p className="venue-address">{event.address}</p>
      <a className="map-link" href={maps} target="_blank" rel="noopener noreferrer"><span aria-hidden="true">⌖</span> View Location</a>
      {event.image && <img className="event-couple" src={`${ASSETS}/${event.image}`} alt="Illustration of the wedding couple" loading="lazy"/>}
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
  function open() { setIsOpen(true); window.scrollTo(0, 0); }
  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().then(() => setIsPlaying(true)).catch(() => {});
    else { audio.pause(); setIsPlaying(false); }
  }
  return <>
    {!isOpen && <Opening onOpen={open} />}
    <main className="invitation" aria-hidden={!isOpen} inert={!isOpen}>
      <section className="hero-section"><img className="opening-image" src="/reveal.jpg" alt="Huzaifa and Kulsum, Friday 8 January 2027"/><div className="scroll-hint" aria-hidden="true">Scroll to explore <span>⌄</span></div></section>
      <section className="paper-section verse-section" aria-label="Surah An-Naba 78:8">
        <div className="verse-content animate-in">
          <p lang="ar" dir="rtl">وَخَلَقْنَاكُمْ أَزْوَاجًا</p>
          <p>And We created you<br/><em>in pairs</em></p>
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
          <Ornament/>
          <p className="date-hero">8 January 2027</p>
          <p className="countdown-caption">Counting down to our Nikah</p>
          <Countdown/>
        </div>
      </section>
      {events.map(event => <EventSection key={event.kind} event={event} />)}
      <section className="paper-section closing-section">
        <div className="closing-content animate-in">
          <h2>With Love &amp; Duas</h2>
          <Ornament/>
          <p className="dua" lang="ar" dir="rtl">{DUA}</p>
          <p className="dua-meaning">May Allah bless you both, shower His blessings upon you both, and unite you in goodness.</p>
          <Ornament/>
          <p className="closing-copy">We look forward to celebrating this blessed occasion with you.</p>
          <p className="family">From Ansari's family</p>
        </div>
      </section>
    </main>
    {MUSIC_SRC && <><audio ref={audioRef} src={MUSIC_SRC} loop preload="none"/><button className="music-toggle" onClick={toggleMusic} aria-label={isPlaying ? "Pause music" : "Play music"}>{isPlaying ? "Ⅱ" : "♪"}</button></>}
  </>;
}

