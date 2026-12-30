"use client";

import { useEffect, useRef, useState } from "react";

const ASSETS = "/cards/muslim-card1";
const LAST_FRAME = 48;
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

function frameUrl(frame: number) {
  return `${ASSETS}/opening/ribbon/${String(frame).padStart(2, "0")}.jpg`;
}

function Ornament() {
  return <div className="ornament" aria-hidden="true"><span/><b>✧</b><span/></div>;
}

function RibbonPanel({ frame }: { frame: number }) {
  return <div className="ribbon-panel" aria-hidden="true">
    {/* The supplied ribbon animation is reused frame-for-frame; the original
        printed lettering is covered by a matching paper-texture title layer. */}
    <img className="opening-image" src={frameUrl(frame)} alt="" draggable={false} />
    <div className="ribbon-correction">
      <div className="ribbon-names"><span>Huzaifa</span><i>&amp;</i><em>Kulsum</em></div>
      <div className="ribbon-date">8 January 2027</div>
    </div>
  </div>;
}

function RevealPanel() {
  return <div className="reveal-panel" role="img" aria-label="Nikah invitation of Huzaifa and Kulsum, 8 January 2027">
    <img className="opening-image" src={`${ASSETS}/opening/reveal.jpg`} alt="" draggable={false}/>
    <div className="reveal-names"><span>Huzaifa</span><i>&amp;</i><em>Kulsum</em></div>
    <div className="reveal-date">8 JANUARY 2027</div>
  </div>;
}

function Opening({ onOpen }: { onOpen: () => void }) {
  const [frame, setFrame] = useState(1);
  const [phase, setPhase] = useState<"closed" | "untying" | "opening">("closed");
  const drag = useRef<{ y: number; frame: number } | null>(null);
  const frameRef = useRef(1);
  const raf = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openingRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const images = Array.from({ length: LAST_FRAME }, (_, i) => {
      const img = new Image(); img.src = frameUrl(i + 1); return img;
    });
    const reveal = new Image(); reveal.src = `${ASSETS}/opening/reveal.jpg`; const curtain = new Image(); curtain.src = `${ASSETS}/opening/curtain-closed.png`;
    return () => { cancelAnimationFrame(raf.current); if (timer.current) clearTimeout(timer.current); void images; };
  }, []);

  function updateFrame(n: number) { frameRef.current = n; setFrame(n); }

  function finish() {
    if (openingRef.current) return;
    openingRef.current = true;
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
      {phase !== "opening" ? <RibbonPanel frame={frame} /> : <>
        <div className="door door-left"><img className="opening-image" src={`${ASSETS}/opening/curtain-closed.png`} alt=""/></div>
        <div className="door door-right"><img className="opening-image" src={`${ASSETS}/opening/curtain-closed.png`} alt=""/></div><div className="ribbon-dismiss"><RibbonPanel frame={LAST_FRAME}/></div>
      </>}
      <button ref={buttonRef} className="pull-zone" type="button" aria-label="Pull the lantern or tap to open the invitation"
        disabled={phase !== "closed"}
        onPointerDown={e => { drag.current = { y: e.clientY, frame: frameRef.current }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => {
          if (!drag.current || openingRef.current) return;
          const delta = Math.max(0, e.clientY - drag.current.y);
          const stageHeight = e.currentTarget.closest(".intro-stage")?.getBoundingClientRect().height || 700;
          updateFrame(Math.max(1, Math.min(LAST_FRAME, Math.round(drag.current.frame + delta / (stageHeight * .26) * 47))));
        }}
        onPointerUp={e => { if (drag.current) { drag.current = null; e.currentTarget.releasePointerCapture(e.pointerId); finish(); } }}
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
  return <div className="countdown" aria-label="Countdown to 8 January 2027">
    <img src={`${ASSETS}/countdown-frame.png`} alt=""/>
    <div className="countdown-units">{units.map(([n, label]) => <div key={label}><strong>{String(n).padStart(2,"0")}</strong><span>{label}</span></div>)}</div>
  </div>;
}

function EventSection({ event }: { event: typeof events[number] }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue}, ${event.address}`)}`;
  return <section className={`paper-section event-section ${event.kind} ${event.image ? "with-couple" : "without-couple"}`}>
    <div className="event-content animate-in">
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
      <section className="hero-section"><RevealPanel/><div className="scroll-hint" aria-hidden="true">Scroll to explore <span>⌄</span></div></section>
      <section className="paper-section welcome-section">
        <div className="welcome-content animate-in">
          <p className="bismillah" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
          <p className="invite-line">In sha Allah</p>
          <p className="invite-copy">With the blessings of Allah, we cordially invite you to the Nikah ceremony of</p>
          <h1>Mohammed Huzaifa<br/>Ansari</h1>
          <p className="parent">Son of Mohammed Umar Ansari</p>
          <div className="name-and">&amp;</div>
          <h2 className="bride-name">Kulsum</h2>
          <p className="parent">Daughter of Syed Maqsood Ali Sahab</p>
          <Ornament/>
          <p className="invite-copy">Kindly grace the occasion with your presence and blessings.</p>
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

