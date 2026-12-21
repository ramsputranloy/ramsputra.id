import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ASSETS } from "../data/portfolioData";
import AutographCanvas from "./AutographCanvas";

export default function IntroExperience({ onComplete }) {
  const [phase, setPhase] = useState("prompt"); // "prompt" | "autograph" | "done"
  const [choice, setChoice] = useState(null);

  const handleChoice = (picked) => {
    if (phase !== "prompt") return;
    setChoice(picked);
    setPhase("autograph");

    window.setTimeout(() => {
      setPhase("done");
      onComplete(picked);
    }, 2600);
  };

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          className="intro-overlay"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: "blur(10px)" }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <AnimatePresence mode="wait">
            {phase === "prompt" ? (
              <motion.div
                key="prompt-card"
                className="intro-glass-card"
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -18, scale: 0.95, filter: "blur(8px)" }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="intro-pill">
                  <span className="pulse-dot" /> WELCOME TO MY WEBSITE
                </span>

                <h2>This website has an animation experience.</h2>
                <p>Would you like to see it?</p>

                <div className="intro-btn-row">
                  <button
                    type="button"
                    className="intro-btn intro-btn-yes"
                    onClick={() => handleChoice("yes")}
                  >
                    Yes, Show Experience ↗
                  </button>
                  <button
                    type="button"
                    className="intro-btn intro-btn-no"
                    onClick={() => handleChoice("no")}
                  >
                    No, Skip
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="autograph-reveal"
                className="intro-autograph-box"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.08 }}
                transition={{ duration: 0.5 }}
              >
                <AutographCanvas
                  src={ASSETS.autographVideo}
                  loop={false}
                  className="intro-autograph-canvas"
                />
                <span className="intro-sub-caption">
                  {choice === "yes"
                    ? "Initializing kinetic & 3D experience..."
                    : "Entering portfolio..."}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
