import { useEffect, useRef, useState } from "react";
import { MotionConfig, motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import AutographCanvas from "./components/AutographCanvas";
import CeramicRobot from "./components/CeramicRobot";
import FestiveFrame from "./components/FestiveFrame";
import InteractiveRoom3D from "./components/InteractiveRoom3D";
import TechLabModal from "./components/CodeTechModal";
import TiltCard from "./components/TiltCard";
import WeatherAndTerminal from "./components/WeatherAndTerminal";
import { DitherText, MagneticType, ParticlePortrait } from "./components/InteractiveEffects";
import {
  ASSETS,
  EXPERIENCE,
  HERO_INFO,
  PERSONAL_CONTACTS,
  PROJECTS,
  SHADER_THEMES,
  SOCIAL_LINKS,
  TECH_STACK,
} from "./data/portfolioData";

const sectionMotion = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
};

function LetterScramble({ text, delay = 0 }) {
  const [display, setDisplay] = useState(text);
  const frame = useRef(0);
  const active = useRef(false);
  const play = () => {
    if (active.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    active.current = true;
    const letters = "abcdefghijklmnopqrstuvwxyz";
    let started = null;
    const tick = (time) => {
      if (started === null) started = time;
      const progress = Math.min((time - started) / 850, 1);
      const resolved = Math.floor(progress * text.length);
      setDisplay([...text].map((char, index) => {
        if (index < resolved || !/[a-z]/i.test(char)) return char;
        const letter = letters[Math.floor(Math.random() * letters.length)];
        return char === char.toUpperCase() ? letter.toUpperCase() : letter;
      }).join(""));
      if (progress < 1) frame.current = window.requestAnimationFrame(tick);
      else {
        setDisplay(text);
        active.current = false;
      }
    };
    frame.current = window.requestAnimationFrame(tick);
  };
  useEffect(() => {
    const first = window.setTimeout(play, 1800 + delay);
    const repeat = window.setInterval(play, 10000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(repeat);
      window.cancelAnimationFrame(frame.current);
      active.current = false;
    };
  }, [text, delay]);
  return (
    <span className="letter-scramble" aria-label={text} onMouseEnter={play}>
      <span aria-hidden="true">{display}</span>
    </span>
  );
}

function CodexPet() {
  const [pose, setPose] = useState("idle");
  const [greeting, setGreeting] = useState(false);
  const [greetingText, setGreetingText] = useState("");
  const anchorRef = useRef(null);
  const followerRef = useRef(null);
  const audioRef = useRef(null);
  const poseRef = useRef("idle");
  const waveTimer = useRef(0);
  const waving = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastTime = 0;
    let travelPhase = "normal";
    let phaseTimer = 0;
    let revealFrame = 0;
    let position = null;
    let activeIndex = 0;
    let lastScroll = window.scrollY;
    let movingUntil = 0;
    let sections = [];
    let textBoxes = [];
    const petWidth = 150;
    const petHeight = 200;
    const layoutBox = (element) => {
      let x = 0, y = 0;
      for (let node = element; node; node = node.offsetParent) {
        x += node.offsetLeft;
        y += node.offsetTop;
      }
      return { x, y, width: element.offsetWidth, height: element.offsetHeight };
    };
    const scaleFor = (index) => {
      if (index === 0) return window.innerWidth < 560 ? 0.86 : window.innerWidth < 900 ? 1.00 : 1.14;
      return window.innerWidth < 560 ? 0.78 : window.innerWidth < 900 ? 0.84 : 0.94;
    };
    const limitToViewport = (x, scale) => Math.max(petWidth / 2 * scale + 4,
      Math.min(window.innerWidth - petWidth / 2 * scale - 4, x));
    const measure = () => {
      const main = document.querySelector("main");
      if (!main) return;
      const sectionElements = Array.from(main.querySelectorAll(".section"));
      sections = (sectionElements.length ? sectionElements : [main])
        .map((element, index) => {
          const attachment = index === 0
            ? element.querySelector(".hero-copy h1") || anchorRef.current
            : element.querySelector(".section-head h2, .section-head, h2, .glass-panel") || element;
          return { element, attachment, box: layoutBox(element) };
        })
        .sort((a, b) => a.box.y - b.box.y);
      textBoxes = Array.from(document.querySelectorAll(
        "main h1, main h2, main h3, main p, main li, main a, main .eyebrow, main .hero-tag-list"
      )).map(layoutBox).filter((box) => box.width > 18 && box.height > 8);
    };
    const activeSectionAt = (scroll) => {
      const marker = scroll + window.innerHeight * 0.42;
      let index = 0;
      sections.forEach((section, candidate) => {
        if (section.box.y <= marker) index = candidate;
      });
      return index;
    };
    const targetFor = (index, scroll) => {
      const section = sections[index] || sections[0];
      if (!section) return null;
      const scale = scaleFor(index);
      const box = layoutBox(section.attachment || section.element);
      const foot = box.y + box.height * 0.5 + petHeight * scale * 0.5;
      const center = limitToViewport(box.x + box.width + petWidth * scale * 0.38, scale);
      return {
        x: Math.max(4, Math.min(window.innerWidth - petWidth * scale - 4, center - petWidth / 2 * scale)),
        y: Math.max(64, Math.min(window.innerHeight - petHeight * scale - 4,
          foot - scroll - petHeight * scale + 4)),
        scale,
      };
    };
    const tick = (time) => {
      frame = 0;
      const pet = followerRef.current;
      if (!pet || !sections.length) return;
      if (travelPhase === "out" || travelPhase === "hidden") return;
      if (reduced.matches) {
        const target = targetFor(activeIndex, window.scrollY);
        if (target) {
          position = target;
          pet.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) scale3d(${target.scale}, ${target.scale}, 1)`;
        }
        pet.dataset.ready = "true";
        if (!waving.current && poseRef.current !== "idle") {
          poseRef.current = "idle";
          setPose("idle");
        }
        return;
      }
      const scroll = Math.max(0, window.scrollY);
      const scrollDelta = scroll - lastScroll;
      if (Math.abs(scrollDelta) > 0.4) movingUntil = time + 180;
      lastScroll = scroll;
      const goal = targetFor(activeIndex, scroll);
      if (!goal) return;
      const dt = lastTime ? Math.min(40, time - lastTime) : 16;
      lastTime = time;
      if (!position || reduced.matches) position = { ...goal };
      else {
        const blend = 1 - Math.exp(-dt / 72);
        position.x += (goal.x - position.x) * blend;
        position.y += (goal.y - position.y) * blend;
        position.scale += (goal.scale - position.scale) * blend;
      }
      pet.style.transform = `translate3d(${position.x.toFixed(2)}px, ${position.y.toFixed(2)}px, 0) scale3d(${position.scale.toFixed(4)}, ${position.scale.toFixed(4)}, 1)`;
      const petPageBox = {
        x: position.x,
        y: position.y + scroll,
        width: petWidth * position.scale,
        height: petHeight * position.scale,
      };
      const overlapsText = textBoxes.some((text) =>
        petPageBox.x < text.x + text.width && petPageBox.x + petPageBox.width > text.x &&
        petPageBox.y < text.y + text.height && petPageBox.y + petPageBox.height > text.y
      );
      pet.dataset.obscured = overlapsText ? "true" : "false";
      pet.dataset.ready = "true";
      if (!waving.current) {
        const direction = scrollDelta < 0 ? "left" : "right";
        const nextPose = time < movingUntil
          ? (Math.abs(scrollDelta) > 18 ? `run-${direction}` : direction)
          : "idle";
        if (poseRef.current !== nextPose) {
          poseRef.current = nextPose;
          setPose(nextPose);
        }
      }
      const settling = Math.abs(goal.x - position.x) + Math.abs(goal.y - position.y) > 0.2 ||
        Math.abs(goal.scale - position.scale) > 0.001;
      if (settling) frame = window.requestAnimationFrame(tick);
      else lastTime = 0;
    };
    const request = () => { if (!frame) frame = window.requestAnimationFrame(tick); };
    const phase = (next) => {
      travelPhase = next;
      if (followerRef.current) followerRef.current.dataset.travel = next;
    };
    const reveal = () => {
      if (travelPhase !== "hidden") return;
      position = null;
      lastTime = 0;
      window.cancelAnimationFrame(frame);
      frame = 0;
      phase("place");
      tick(performance.now());
      revealFrame = window.requestAnimationFrame(() => {
        if (travelPhase !== "place") return;
        phase("in");
        phaseTimer = window.setTimeout(() => phase("normal"), 620);
      });
    };
    const onScroll = () => {
      const nextIndex = activeSectionAt(window.scrollY);
      if (nextIndex === activeIndex) { request(); return; }
      activeIndex = nextIndex;
      window.clearTimeout(phaseTimer);
      window.cancelAnimationFrame(revealFrame);
      if (!waving.current) {
        poseRef.current = "jump";
        setPose("jump");
      }
      if (reduced.matches) {
        position = null;
        phase("normal");
        request();
        return;
      }
      if (travelPhase === "normal" || travelPhase === "in" || travelPhase === "place") phase("out");
      phaseTimer = window.setTimeout(() => {
        phase("hidden");
        reveal();
      }, 360);
    };
    const resize = () => { measure(); activeIndex = activeSectionAt(window.scrollY); request(); };
    measure();
    activeIndex = activeSectionAt(window.scrollY);
    if (!sections.length) {
      sections = [{ element: document.querySelector("main"), box: {
        x: 0, y: 0, width: window.innerWidth, height: window.innerHeight,
      } }];
    }
    request();
    const observer = new ResizeObserver(resize);
    if (document.querySelector("main")) observer.observe(document.querySelector("main"));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("load", resize);
    reduced.addEventListener("change", resize);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
      window.removeEventListener("load", resize);
      window.cancelAnimationFrame(revealFrame);
      window.clearTimeout(phaseTimer);
      reduced.removeEventListener("change", resize);
    };
  }, []);

  useEffect(() => {
    if (!greeting) { setGreetingText(""); return; }
    const message = "Hai! I'm Rama Putra. Welcome to my website!.";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGreetingText(message);
      return;
    }
    let index = 0;
    const timer = window.setInterval(() => {
      index++;
      setGreetingText(message.slice(0, index));
      if (index >= message.length) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [greeting]);

  useEffect(() => () => {
    window.clearTimeout(waveTimer.current);
    audioRef.current?.close().catch(() => {});
    audioRef.current = null;
  }, []);

  const interact = () => {
    waving.current = true;
    setPose("wave");
    window.clearTimeout(waveTimer.current);
    waveTimer.current = window.setTimeout(() => {
      waving.current = false;
      poseRef.current = "idle";
      setPose("idle");
    }, 2200);
    if (window.scrollY < 120) setGreeting((open) => !open);
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    try {
      audioRef.current ||= new AudioContextClass();
      const context = audioRef.current;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.setValueAtTime(420, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(760, context.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.24);
      oscillator.connect(gain).connect(context.destination);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start();
      oscillator.stop(context.currentTime + 0.24);
    } catch { /* Audio is optional. */ }
  };

  return (
    <div className="mosaic-pet-anchor" ref={anchorRef}>
      <div className="mosaic-follower" ref={followerRef} data-ready="true" data-travel="normal">
        <button type="button" className="mosaic-pet-button" onClick={interact}
          aria-label="Mosaic Invader" aria-expanded={greeting}>
          <span className={`mosaic-sprite mosaic-sprite--${pose}`} aria-hidden="true">
            <span className="codex-robot-core" />
          </span>
        </button>
        {greeting && <span className="mosaic-greeting" role="status">{greetingText}</span>}
      </div>
    </div>
  );
}

function App() {
  const [themeId, setThemeId] = useState("blue");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("home");
  const [activeTechId, setActiveTechId] = useState(null);
  const [showAllTech, setShowAllTech] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [inlineRoomActive, setInlineRoomActive] = useState(false);
  const [roomRenderProgress, setRoomRenderProgress] = useState(0);
  const inlineRoomRef = useRef(null);
  const inlineRoomActiveRef = useRef(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [flagMobileActive, setFlagMobileActive] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [witaClock, setWitaClock] = useState("");

  const activeTheme = SHADER_THEMES.find((t) => t.id === themeId) || SHADER_THEMES[0];

  useEffect(() => {
    const revealSelector = [
      "main .section-head",
      "main .hero-bento-card",
      "main .coding-card",
      "main .experience-company-banner",
      "main .experience-photo",
      "main .company-contact-panel",
      "main .experience-details",
      "main .tech-category-head",
      "main .tech-card",
      "main .contact-row-card",
      "main .personal-space-content",
      "main .personal-space-feature",
      "main .personal-space-inline-3d",
    ].join(", ");
    const elements = Array.from(document.querySelectorAll(revealSelector));
    if (!elements.length) return undefined;

    document.documentElement.classList.add("has-scroll-reveal");
    elements.forEach((element, index) => {
      element.dataset.reveal = "true";
      element.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 70}ms`);
    });

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) {
      elements.forEach((element) => { element.dataset.revealed = "true"; });
      return () => document.documentElement.classList.remove("has-scroll-reveal");
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.dataset.revealed = "true";
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -9% 0px", threshold: 0.08 });

    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("has-scroll-reveal");
    };
  }, []);

  // Keep the inline 3D room unmounted until the user approaches it.
  useEffect(() => {
    const target = inlineRoomRef.current;
    if (!target || !("IntersectionObserver" in window)) {
      setRoomRenderProgress(100);
      inlineRoomActiveRef.current = true;
      setInlineRoomActive(true);
      return undefined;
    }
    let progressTimer;
    let activateTimer;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        if (inlineRoomActiveRef.current) {
          inlineRoomActiveRef.current = false;
          setInlineRoomActive(false);
          setRoomRenderProgress(0);
        }
        if (progressTimer) window.clearInterval(progressTimer);
        if (activateTimer) window.clearTimeout(activateTimer);
        return;
      }
      if (inlineRoomActiveRef.current || progressTimer) return;
      setRoomRenderProgress(8);
      progressTimer = window.setInterval(() => {
        setRoomRenderProgress((current) => {
          const next = Math.min(current + 3, 100);
          if (next >= 100) {
            window.clearInterval(progressTimer);
            progressTimer = null;
            // Give the browser a quiet frame before mounting the WebGL room.
            activateTimer = window.setTimeout(() => {
              inlineRoomActiveRef.current = true;
              setInlineRoomActive(true);
            }, 650);
          }
          return next;
        });
      }, 180);
    }, { rootMargin: "0px", threshold: 0.12 });
    observer.observe(target);
    return () => {
      observer.disconnect();
      if (progressTimer) window.clearInterval(progressTimer);
      if (activateTimer) window.clearTimeout(activateTimer);
    };
  }, []);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const updateClock = () => {
      setWitaClock(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Makassar",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date())
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const media = document.querySelectorAll("img, video");
    const cleanups = [];
    media.forEach((element) => {
      const ready = element.tagName === "IMG" ? element.complete : element.readyState >= 2;
      if (ready) return;
      element.classList.add("media-skeleton");
      const finish = () => element.classList.remove("media-skeleton");
      element.addEventListener("load", finish);
      element.addEventListener("canplay", finish);
      cleanups.push(() => {
        element.removeEventListener("load", finish);
        element.removeEventListener("canplay", finish);
      });
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  }, []);

  useEffect(() => {
    const sections = ["home", "about", "coding", "experience", "tech-stack", "personalSpaceLayout", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActiveNav(entry.target.id)),
      { rootMargin: "-25% 0px -60%", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let active = null;
    let pointerFrame = 0;
    let pointerEvent = null;
    const reset = () => {
      active?.style.removeProperty("--magnetic-x");
      active?.style.removeProperty("--magnetic-y");
      active = null;
    };
    const move = (event) => {
      if (!finePointer.matches || event.pointerType === "touch") { reset(); return; }
      let nearest = null;
      let distance = 72;
      document.querySelectorAll("button:not(:disabled):not(.mosaic-pet-button), a.btn-primary-glow, a.btn-glass, a.arrow-circle, a.text-link, a.nav-new-site-pill").forEach((button) => {
        const rect = button.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > window.innerHeight ||
            button.closest("[inert], [hidden]") || getComputedStyle(button).visibility === "hidden") return;
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const gap = Math.hypot(Math.max(0, Math.abs(dx) - rect.width / 2), Math.max(0, Math.abs(dy) - rect.height / 2));
        if (gap < distance) { distance = gap; nearest = { button, dx, dy }; }
      });
      if (active !== nearest?.button) reset();
      if (!nearest) return;
      active = nearest.button;
      active.classList.add("magnetic-target");
      const force = 0.3 * (1 - distance / 72);
      const limit = (value) => Math.max(-12, Math.min(12, value));
      active.style.setProperty("--magnetic-x", `${limit(nearest.dx * force)}px`);
      active.style.setProperty("--magnetic-y", `${limit(nearest.dy * force)}px`);
    };
    const queueMove = (event) => {
      pointerEvent = event;
      if (pointerFrame) return;
      pointerFrame = window.requestAnimationFrame(() => {
        pointerFrame = 0;
        if (pointerEvent) move(pointerEvent);
      });
    };
    window.addEventListener("pointermove", queueMove, { passive: true });
    window.addEventListener("blur", reset);
    document.documentElement.addEventListener("pointerleave", reset);
    return () => {
      reset();
      window.cancelAnimationFrame(pointerFrame);
      window.removeEventListener("pointermove", queueMove);
      window.removeEventListener("blur", reset);
      document.documentElement.removeEventListener("pointerleave", reset);
    };
  }, []);

  useEffect(() => {
    const onPointerMove = (e) => {
      document.documentElement.style.setProperty("--cursor-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${e.clientY}px`);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent-live", activeTheme.accent);
    document.documentElement.style.setProperty("--accent-glow", `${activeTheme.color}55`);
  }, [activeTheme]);

  const showToast = (msg) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? "" : cur));
    }, 2400);
  };

  const handleJumpToSection = (selector) => {
    setRoomModalOpen(false);
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCopy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied to clipboard!`);
    } catch {
      showToast(text);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* AMBIENT VIGNETTE + CURSOR SPOTLIGHT */}
      <div className="bg-atmosphere" aria-hidden="true" />
      <div className="cursor-spotlight" aria-hidden="true" />

      {/* SCROLL TELEMETRY PROGRESS BAR */}
      <motion.div className="scroll-progress-bar" style={{ scaleX: smoothProgress }} />

      {/* FLOATING GLASS NAVIGATION */}
      <header className="navbar-shell">
        <div className="navbar-glass">
          <a href="#home" className="logo">
            RSP<span>.</span>
          </a>

          <nav className={`nav-links ${mobileNavOpen ? "is-open" : ""}`} id="mainNav">
            {[['about','About'],['coding','Coding'],['experience','Experience'],['tech-stack','Toolkit'],['personalSpaceLayout','3D Space'],['contact','Contact']].map(([id, label]) => (
              <a key={id} href={`#${id}`} className={activeNav === id ? "is-origin-active" : ""} aria-current={activeNav === id ? "location" : undefined} onClick={() => setMobileNavOpen(false)}>{label}</a>
            ))}
          </nav>

          <div className="nav-actions">
            <div className="theme-dots" role="group" aria-label="Background shader theme">
              {SHADER_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-dot ${t.id === themeId ? "is-active" : ""}`}
                  style={{ "--dot-color": t.color }}
                  title={`Shader: ${t.label}`}
                  aria-label={`Switch background to ${t.label}`}
                  onClick={() => {
                    setThemeId(t.id);
                    showToast(`Shader theme: ${t.label}`);
                  }}
                />
              ))}
            </div>

            <button type="button" className="nav-room-pill" onClick={() => setRoomModalOpen(true)}>
              <span className="pulse-dot" /> 3D Room
            </button>

            <button
              type="button"
              className="menu-btn"
              aria-label="Toggle navigation"
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((o) => !o)}
            >
              {mobileNavOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </header>

      <main id="home">
        {/* HERO SECTION */}
        <section className="section hero-section">
          <img className="gilbert-hero-bg" src="/assets/bg.svg" alt="" aria-hidden="true" />
          <div className="hero-top-grid">
            <motion.div
              className="hero-copy"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="hero-status-row">
                <p className="eyebrow">
                  <span className="dot" />
                  Introduction about my carrier
                </p>
                <span className="wita-pill">MANADO · {witaClock || "--:--:--"} WITA</span>
              </div>

              <h1>
                <LetterScramble text="Rama Putra" />
                <br />
                <em className="hero-role-line"><LetterScramble text="Junior" delay={300} /> <LetterScramble text="Programmer." delay={600} /></em>
              </h1>

              <p className="hero-text">
                Exploring the world of technology through website development,
                creative problem-solving, and digital experiences.
              </p>

              <p className="hero-now-line">
                <span className="pulse-dot" /> NOW — building an AI-powered 3D portfolio
              </p>

              <div className="hero-actions">
                <a href="#coding" className="btn-primary-glow">
                  <MagneticType>Explore my work</MagneticType> <span>↗</span>
                </a>
                <button type="button" className="btn-glass" onClick={() => setRoomModalOpen(true)}>
                  Enter 3D Bedroom <span>◈</span>
                </button>
              </div>

              <div className="hero-quick-links" aria-label="Quick portfolio actions">
                <a href="/ai-twin" className="engineering-chip"><span>AI</span> Talk to my twin <b>↗</b></a>
                <a href="#tech-stack" className="engineering-chip"><span>⌘</span> View toolkit <b>↓</b></a>
                <button type="button" className="engineering-chip" onClick={() => setRoomModalOpen(true)}><span>3D</span> Open room <b>↗</b></button>
              </div>
            </motion.div>

            <div className="hero-visual-col">
              <div className="playful-doodle doodle-star" aria-hidden="true">✦</div>
              <div className="playful-doodle doodle-ring" aria-hidden="true" />
              <div className="playful-doodle doodle-spark" aria-hidden="true">+</div>
              <span className="playful-note" aria-hidden="true">drag me ↗</span>
              <CeramicRobot onTalk={() => { window.location.href = "/ai-twin"; }} />
            </div>
          </div>

          {/* HERO INFO BENTO STRIP */}
          <div className="hero-bento-grid">
            <TiltCard className="glass-panel hero-bento-card" maxTilt={7}>
              <p className="hero-info-label">BASED IN</p>
              <h3>
                <span className="manado-ocean-text">Manado</span>, Sulawesi Utara,{" "}
                <span
                  className={`indonesia-flag-text ${flagMobileActive ? "is-mobile-active" : ""}`}
                  onPointerDown={() => {
                    setFlagMobileActive(true);
                    window.setTimeout(() => setFlagMobileActive(false), 5000);
                  }}
                >
                  Indonesia
                </span>
              </h3>
              <p className="hero-bento-sub">1.4748° N, 124.8421° E · North Sulawesi</p>
            </TiltCard>

            <TiltCard className="glass-panel hero-bento-card" maxTilt={7}>
              <p className="hero-info-label">SPECIALIZATION</p>
              <div className="hero-tag-list">
                {HERO_INFO.specializations.map((item) => (
                  <span key={item} className="hero-spec-item">
                    {item}
                  </span>
                ))}
              </div>
            </TiltCard>

            <TiltCard className="glass-panel hero-bento-card" maxTilt={7}>
              <p className="hero-info-label">CURRENTLY</p>
              <div className="hero-tag-list">
                {HERO_INFO.currently.map((item) => (
                  <span key={item} className="hero-spec-item">
                    {item}
                  </span>
                ))}
              </div>
            </TiltCard>
          </div>
        </section>

        {/* ABOUT ME */}
        <motion.section id="about" className="section about-section" {...sectionMotion}>
          <TiltCard className="glass-panel about-profile-card" maxTilt={8}>
            <FestiveFrame />
            <div className="about-photo-wrap">
              <ParticlePortrait src={ASSETS.wajah} alt="Rama Putra" />
              <div className="about-photo-badge">
                <span className="pulse-dot" /> AVAILABLE FOR CREATIVE WORK
              </div>
            </div>
            <h3>Rama Putra</h3>
            <p>Multimedia, Designer &amp; Programmer</p>
          </TiltCard>

          <div className="about-content">
            <p className="eyebrow">ABOUT ME</p>
            <h2>
              I turn ideas into <em><DitherText text="meaningful experiences." /></em>
            </h2>
            <p>
              I&apos;m someone who enjoys exploring ideas and finding different ways to
              bring them to life. From working with visuals and digital media to
              experimenting with code and technology, I enjoy the process of
              learning, creating, and figuring out how things work.
            </p>
            <p>
              I&apos;m always curious about new possibilities, eager to learn new tools,
              and interested in finding better ways to turn ideas into something
              meaningful.
            </p>

            <details className="building-details">
              <summary>Inside this project <span aria-hidden="true">+</span></summary>
              <div className="building-details-content">
                <p>A personal portfolio combining an interactive 3D room and an AI twin.</p>
                <div><span>Frontend</span><strong>React · Vite · Three.js</strong></div>
                <div><span>AI</span><strong>Gemini API · Express.js</strong></div>
                <a href="/ai-twin">Try AI Twin ↗</a>
              </div>
            </details>

            <div className="about-cta-row">
              <a href="#experience" className="text-link">
                Let&apos;s create something →
              </a>
              <a href="#tech-stack" className="btn-glass btn-sm">
                Open Live Tech Lab ↗
              </a>
            </div>
          </div>
        </motion.section>

        {/* CODING PROJECTS */}
        <motion.section id="coding" className="section coding-section" {...sectionMotion}>
          <div className="section-head">
            <div>
              <p className="eyebrow">SELECTED PROJECTS</p>
              <h2>
                Things I&apos;ve
                <br />
                <em>built with code.</em>
              </h2>
            </div>
            <p className="section-note">
              A selection of website and digital projects developed through
              experimentation and continuous learning.
            </p>
          </div>

          <div className="coding-grid">
            {PROJECTS.map((proj) => (
              <TiltCard key={proj.id} className="glass-panel coding-card" maxTilt={7}>
                <div className="coding-image-frame">
                  <ParticlePortrait src={proj.image} alt={proj.title} />
                  <div className="coding-image-overlay">
                    <a
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary-glow btn-sm"
                    >
                      <MagneticType>Visit Live Site</MagneticType> ↗
                    </a>
                  </div>
                </div>

                <div className="coding-card-body">
                  <div className="coding-info-head">
                    <div>
                      <p className="project-number">{proj.number}</p>
                      <h3>{proj.title}</h3>
                      <p className="project-sub">{proj.subtitle}</p>
                    </div>
                    <a
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="arrow-circle"
                      aria-label={`Open ${proj.title}`}
                    >
                      ↗
                    </a>
                  </div>
                  <p className="project-desc">{proj.description}</p>
                  <div className="project-tags">
                    {proj.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <details className="project-inspect">
                    <summary>Inspect project <span aria-hidden="true">+</span></summary>
                    <div>
                      <p>Project stack</p>
                      <ul>{proj.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
                      <a href={proj.url} target="_blank" rel="noopener noreferrer">Visit live project ↗</a>
                    </div>
                  </details>
                </div>
              </TiltCard>
            ))}
          </div>
        </motion.section>

        {/* WORK EXPERIENCE */}
        <motion.section id="experience" className="section experience-section" {...sectionMotion}>
          <div className="section-head experience-header">
            <div>
              <p className="eyebrow">WORK EXPERIENCE</p>
              <h2>
                Where I&apos;ve
                <br />
                <em>gained experience.</em>
              </h2>
            </div>

            <div className="experience-logo-wrap">
              <img
                src={EXPERIENCE.logo}
                alt="alphacast.id logo"
                className="experience-header-logo"
              />
            </div>
          </div>

          <div className="experience-company-banner glass-panel">
            <div>
              <h3>{EXPERIENCE.company}</h3>
              <p>{EXPERIENCE.role}</p>
            </div>
            <span className="exp-pill">PRODUCTION &amp; BROADCAST</span>
          </div>

          <div className="experience-storyline" aria-label="Experience story">
            <span><b>01</b> Learn the frame</span>
            <i />
            <span><b>02</b> Operate with timing</span>
            <i />
            <span><b>03</b> Create with purpose</span>
          </div>

          <div className="experience-details-layout">
            <div className="experience-left">
              <div className="experience-gallery">
                {EXPERIENCE.photos.map((photo) => (
                  <TiltCard
                    key={photo.caption}
                    className="glass-panel experience-photo"
                    maxTilt={8}
                    onClick={() => setLightboxPhoto(photo)}
                  >
                    <div className="exp-photo-frame">
                      <ParticlePortrait src={photo.src} alt={photo.alt} />
                      <span className="exp-zoom-badge">Click to inspect ⤢</span>
                    </div>
                    <p>{photo.caption}</p>
                  </TiltCard>
                ))}
              </div>

              <div className="glass-panel company-contact-panel">
                <p className="eyebrow">COMPANY CONTACT</p>
                <div className="company-contact-grid">
                  {EXPERIENCE.contacts.map((c) => (
                    <a
                      key={c.label}
                      href={c.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{c.label}</span>
                      <span>{c.value} ↗</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="glass-panel experience-details">
              <p className="eyebrow">BEHIND THE SCENES</p>
              <h3>{EXPERIENCE.headline}</h3>
              <p className="experience-description">{EXPERIENCE.description}</p>

              <div className="experience-info">
                <p className="eyebrow">MY RESPONSIBILITIES</p>
                <ul className="resp-list">
                  {EXPERIENCE.responsibilities.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="experience-info">
                <p className="eyebrow">WHAT I LEARNED</p>
                <p className="learned-text">{EXPERIENCE.learned}</p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* TECH STACK & LIVE INTERACTIVE LAB */}
        <motion.section id="tech-stack" className="section tech-stack-section" {...sectionMotion}>
          <div className="section-head">
            <div>
              <p className="eyebrow">MY TOOLKIT</p>
              <h2>
                Tools &amp; <em>Technologies.</em>
              </h2>
            </div>
            <p className="section-note">
              Technologies I use to build, design, and bring creative ideas to life.
              Click any card to explore a code example.
            </p>
          </div>

          <div className="tech-category-head">
            <p className="tech-category-label">01 / DEVELOPMENT</p>
            <span className="tech-category-hint">
              <span className="pulse-dot" /> SELECT A CARD TO VIEW CODE
            </span>
          </div>

          <div className="tech-grid" role="tablist" aria-label="Interactive tech stack">
            {(showAllTech ? TECH_STACK : TECH_STACK.slice(0, 6)).map((tech) => (
              <TiltCard
                key={tech.id}
                className="glass-panel tech-card"
                maxTilt={11}
                onClick={() => setActiveTechId(tech.id)}
              >
                <button
                  type="button"
                  className="tech-card-btn"
                  role="tab"
                  aria-selected={activeTechId === tech.id}
                >
                  <div className="tech-icon-wrap" style={{ "--tech-glow": tech.color }}>
                    <img src={tech.icon} alt={tech.name} />
                  </div>
                  <h3>{tech.name}</h3>
                  <div className="tech-card-bottom">
                    <span className="tech-card-tag">{tech.tag}</span>
                    <span className="tech-try-pill">View Code ↗</span>
                  </div>
                </button>
              </TiltCard>
            ))}
          </div>
          {TECH_STACK.length > 6 && (
            <div className="tech-see-more-wrap">
              <button type="button" className="btn-glass tech-see-more" onClick={() => setShowAllTech((current) => !current)}>
                {showAllTech ? "Show less" : "See more"} <span>{showAllTech ? "↑" : "↓"}</span>
              </button>
            </div>
          )}
        </motion.section>

        {/* PERSONAL CONTACT */}
        <motion.section id="contact" className="section personal-contact-section" {...sectionMotion}>
          <div className="personal-contact-header">
            <p className="eyebrow">GET IN TOUCH</p>
            <h2>
              Let&apos;s start a
              <br />
              <em>conversation.</em>
            </h2>
            <p className="contact-description">
              Have a project in mind or just want to connect? Feel free to reach out.
            </p>
          </div>

          <div className="personal-contact-list">
            {PERSONAL_CONTACTS.map((c) => (
              <TiltCard key={c.label} className="glass-panel contact-row-card" maxTilt={5}>
                <a
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-main-link"
                >
                  <div>
                    <span className="contact-platform">{c.label}</span>
                    <span className="contact-value">{c.value}</span>
                  </div>
                  <span className="contact-action">{c.action} ↗</span>
                </a>
                <button
                  type="button"
                  className="copy-mini-btn"
                  onClick={() => handleCopy(c.value, c.label)}
                  title={`Copy ${c.label}`}
                >
                  Copy
                </button>
              </TiltCard>
            ))}
          </div>
        </motion.section>

        {/* WEATHER + TERMINAL */}
        <WeatherAndTerminal
          onOpenRoom={() => setRoomModalOpen(true)}
          onSelectTheme={(id) => {
            setThemeId(id);
            showToast(`Shader updated: ${id}`);
          }}
          activeThemeId={themeId}
        />

        {/* MY PERSONAL SPACE — INLINE 3D + FULLSCREEN PORTAL */}
        <motion.section
          className="section personal-space-section"
          id="personalSpaceLayout"
          {...sectionMotion}
        >
          <div className="personal-space-grid">
            <div className="personal-space-content">
              <span className="eyebrow">MY PERSONAL SPACE</span>
              <h2>
                Want to see more of my
                <br />
                <em>interactive features?</em>
              </h2>
              <p className="personal-space-description">
                Explore my personal 3D bedroom environment — drag to orbit, click
                the coffee cup for a sip, inspect the live Manado sky window, or
                cycle the PC RGB rig.
              </p>

              <div className="personal-space-feature glass-panel">
                <div className="space-feature-head">
                  <div>
                    <h3>3D Interactive Bedroom</h3>
                    <p>Explore my personal 3D environment in full immersion.</p>
                  </div>
                </div>

                <button
                  id="openInteractiveRoom"
                  type="button"
                  className="btn-primary-glow"
                  onClick={() => setRoomModalOpen(true)}
                >
                  Explore Interactive Bedroom (Fullscreen) <span>↗</span>
                </button>
                <a className="btn-glass ai-twin-main-link" href="/ai-twin">
                  Talk to my AI twin <span>↗</span>
                </a>
              </div>
            </div>

            <div className="personal-space-3d-column">
              <div className="space-autograph-above-room">
                <AutographCanvas src={ASSETS.autographVideo} loop={true} className="space-autograph-canvas" />
              </div>
              <div ref={inlineRoomRef} className={`personal-space-inline-3d glass-panel${inlineRoomActive ? " room-is-active" : ""}`}>
                {inlineRoomActive ? (
                  <InteractiveRoom3D
                    mode="inline"
                    isOpen={!roomModalOpen}
                    onJumpToSection={handleJumpToSection}
                  />
                ) : (
                  <div className="room-lazy-placeholder" aria-label="3D room will load when nearby">
                    <span>Rendering 3D Room</span>
                    <strong>{roomRenderProgress}%</strong>
                    <i><b style={{ width: `${roomRenderProgress}%` }} /></i>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-left">
          <span className="footer-brand">RSP.</span>
          <span className="footer-copy">Rama Putra · Manado, Indonesia</span>
        </div>

        <div className="footer-socials">
          {SOCIAL_LINKS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              title={s.label}
            >
              <i className={s.iconClass} />
            </a>
          ))}
        </div>

        <a href="#home" className="footer-back-top">
          Back to top ↑
        </a>
      </footer>

      {/* LIVE INTERACTIVE TECH LAB MODAL */}
      <TechLabModal
        activeTechId={activeTechId}
        onSelectTech={setActiveTechId}
        onClose={() => setActiveTechId(null)}
      />

      {/* FULLSCREEN 3D INTERACTIVE BEDROOM MODAL */}
      {roomModalOpen && (
        <InteractiveRoom3D
          mode="modal"
          isOpen={true}
          onClose={() => {
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(() => {});
            }
            setRoomModalOpen(false);
          }}
          onJumpToSection={handleJumpToSection}
        />
      )}

      {/* EXPERIENCE PHOTO LIGHTBOX */}
      <AnimatePresence>
        {lightboxPhoto && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
          >
            <motion.div
              className="lightbox-card"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo"
              >
                ×
              </button>
              <img src={lightboxPhoto.src} alt={lightboxPhoto.alt} />
              <div className="lightbox-meta">
                <h4>{lightboxPhoto.caption}</h4>
                <p>{lightboxPhoto.detail}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOAST FEEDBACK */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            className="toast-pill"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <span className="pulse-dot" /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;
