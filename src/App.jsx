import { useEffect, useState } from "react";
import { MotionConfig, motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import AnimasiDesktop from "./AnimasiSaya";
import AnimasiMobile from "./AnimasiMobile";
import AutographCanvas from "./components/AutographCanvas";
import Hero3DCanvas from "./components/Hero3DCanvas";
import InteractiveRoom3D from "./components/InteractiveRoom3D";
import IntroExperience from "./components/IntroExperience";
import TechLabModal from "./components/TechLabModal";
import TiltCard from "./components/TiltCard";
import WeatherAndTerminal from "./components/WeatherAndTerminal";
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

// The new Rama Studio project runs as a separate app during local development.
// Set VITE_NEW_WEBSITE_URL when the new site has a public deployment URL.
const NEW_WEBSITE_URL =
  import.meta.env.VITE_NEW_WEBSITE_URL || "https://ramaputraa2.netlify.app/";

const sectionMotion = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
};

function App() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 768px)").matches : false
  );
  const [themeId, setThemeId] = useState("blue");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTechId, setActiveTechId] = useState(null);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [flagMobileActive, setFlagMobileActive] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [kineticBurst, setKineticBurst] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [witaClock, setWitaClock] = useState("");

  const activeTheme = SHADER_THEMES.find((t) => t.id === themeId) || SHADER_THEMES[0];

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const updateScreen = () => setIsMobile(media.matches);
    media.addEventListener("change", updateScreen);
    return () => media.removeEventListener("change", updateScreen);
  }, []);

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

  const handleIntroComplete = (choice) => {
    setIntroDone(true);
    if (choice === "yes") {
      setKineticBurst(true);
      window.setTimeout(() => setKineticBurst(false), 1800);
    }
  };

  const handleJumpToSection = (selector) => {
    setRoomModalOpen(false);
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth" });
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
      {/* PRESERVED REACT WEBGL2 CRT WARP BACKGROUND */}
      <div
        className="react-bg-layer"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: -1,
          pointerEvents: "none",
        }}
      >
        {isMobile ? (
          <AnimasiMobile color={activeTheme.color} backgroundColor={activeTheme.bg} />
        ) : (
          <AnimasiDesktop color={activeTheme.color} backgroundColor={activeTheme.bg} />
        )}
      </div>

      {/* AMBIENT VIGNETTE + CURSOR SPOTLIGHT */}
      <div className="bg-atmosphere" aria-hidden="true" />
      <div className="cursor-spotlight" aria-hidden="true" />

      {/* SCROLL TELEMETRY PROGRESS BAR */}
      <motion.div className="scroll-progress-bar" style={{ scaleX: smoothProgress }} />

      {/* INTRO EXPERIENCE OVERLAY */}
      {!introDone && <IntroExperience onComplete={handleIntroComplete} />}

      {/* FLOATING GLASS NAVIGATION */}
      <header className="navbar-shell">
        <div className="navbar-glass">
          <a href="#home" className="logo">
            RSP<span>.</span>
          </a>

          <nav className={`nav-links ${mobileNavOpen ? "is-open" : ""}`} id="mainNav">
            <a href="#about" onClick={() => setMobileNavOpen(false)}>About</a>
            <a href="#coding" onClick={() => setMobileNavOpen(false)}>Coding</a>
            <a href="#experience" onClick={() => setMobileNavOpen(false)}>Experience</a>
            <a href="#tech-stack" onClick={() => setMobileNavOpen(false)}>Toolkit</a>
            <a href="#personalSpaceLayout" onClick={() => setMobileNavOpen(false)}>3D Space</a>
            <a href="#contact" onClick={() => setMobileNavOpen(false)}>Contact</a>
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

            <a
              href={NEW_WEBSITE_URL}
              className="nav-new-site-pill"
              title="Open the New Website"
            >
              New Website <span>↗</span>
            </a>

            <button
              type="button"
              className="nav-room-pill"
              onClick={() => setRoomModalOpen(true)}
            >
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

      <main id="home" className={kineticBurst ? "kinetic-entrance" : ""}>
        {/* HERO SECTION */}
        <section className="section hero-section">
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
                Rama Putra
                <br />
                <em>Junior Programmer.</em>
              </h1>

              <p className="hero-text">
                Exploring the world of technology through website development,
                creative problem-solving, and digital experiences.
              </p>

              <div className="hero-actions">
                <a href="#coding" className="btn-primary-glow">
                  Explore my work <span>↗</span>
                </a>
                <button
                  type="button"
                  className="btn-glass"
                  onClick={() => setRoomModalOpen(true)}
                >
                  Enter 3D Bedroom <span>◈</span>
                </button>
                <a href="#experience" className="text-link">
                  My experience ↓
                </a>
              </div>
            </motion.div>

            <motion.div
              className="hero-visual-col"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            >
              <Hero3DCanvas accentColor={activeTheme.color} />
              <div className="floating-tag tag-one">DEVELOPMENT</div>
            </motion.div>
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
            <div className="about-photo-wrap">
              <img src={ASSETS.wajah} alt="Rama Putra" />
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
              I turn ideas into <em>meaningful experiences.</em>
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
                  <img src={proj.image} alt={proj.title} />
                  <div className="coding-image-overlay">
                    <a
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary-glow btn-sm"
                    >
                      Visit Live Site ↗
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
                      <img src={photo.src} alt={photo.alt} />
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
              Click any card to launch its live interactive lab.
            </p>
          </div>

          <div className="tech-category-head">
            <p className="tech-category-label">01 / DEVELOPMENT</p>
            <span className="tech-category-hint">
              <span className="pulse-dot" /> SELECT A CARD TO TEST LIVE
            </span>
          </div>

          <div className="development-object glass-panel">
            <div className="development-object-copy">
              <p className="eyebrow"><span className="dot" /> INTERACTIVE 3D OBJECT</p>
              <h3>Shape the development core.</h3>
              <p>
                Drag to orbit the object, move your pointer across the stage, or click
                it to cycle through three different forms.
              </p>
              <span className="development-object-meta">THREE.JS · REAL-TIME FORM STUDY</span>
            </div>
            <div className="development-object-visual">
              <Hero3DCanvas accentColor={activeTheme.color} />
            </div>
          </div>

          <div className="tech-grid" role="tablist" aria-label="Interactive tech stack">
            {TECH_STACK.map((tech) => (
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
                    <span className="tech-try-pill">Try Live ↗</span>
                  </div>
                </button>
              </TiltCard>
            ))}
          </div>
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
                  <div className="personal-space-autograph-mini">
                    <AutographCanvas
                      src={ASSETS.autographVideo}
                      loop={true}
                      className="space-autograph-canvas"
                    />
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
              </div>
            </div>

            <div className="personal-space-inline-3d glass-panel">
              <InteractiveRoom3D
                mode="inline"
                isOpen={!roomModalOpen}
                onJumpToSection={handleJumpToSection}
              />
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
