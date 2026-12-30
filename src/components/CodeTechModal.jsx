import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TECH_STACK } from "../data/portfolioData";
import { TECH_CODE_EXAMPLES } from "../data/techCodeExamples";
import "./CodeTechModal.css";

const keywords = new Set(["import", "from", "export", "const", "let", "return", "function", "if", "def", "print", "true", "false", "new", "class", "type", "interface", "string", "number", "boolean", "async", "as", "extends", "public", "private"]);

function HighlightLine({ line }) {
  const tokens = line.split(/("[^"]*"|'[^']*'|\/\/.*|#[\w-]+|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_$][\w$]*\b)/g);
  return tokens.map((token, index) => {
    let kind = "";
    if (/^["']/.test(token)) kind = "string";
    else if (token.startsWith("//")) kind = "comment";
    else if (keywords.has(token)) kind = "keyword";
    else if (/^\d/.test(token)) kind = "number";
    return <span key={index} className={kind ? "code-token-" + kind : undefined}>{token}</span>;
  });
}

export default function CodeTechModal({ activeTechId, onSelectTech, onClose }) {
  const index = TECH_STACK.findIndex((tech) => tech.id === activeTechId);
  const tech = TECH_STACK[index];
  const example = tech && TECH_CODE_EXAMPLES[tech.id];
  const [copyStatus, setCopyStatus] = useState("copy");
  const timer = useRef(0);
  const navigate = (direction) => {
    onSelectTech(TECH_STACK[(index + direction + TECH_STACK.length) % TECH_STACK.length].id);
  };

  useEffect(() => {
    if (!tech) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        onSelectTech(TECH_STACK[(index + (event.key === "ArrowLeft" ? -1 : 1) + TECH_STACK.length) % TECH_STACK.length].id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tech, index, onClose, onSelectTech]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyCode = async () => {
    if (!example) return;
    try {
      await navigator.clipboard.writeText(example[2]);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("copy failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopyStatus("copy"), 1800);
  };

  return (
    <AnimatePresence>
      {tech && example && (
        <motion.div className="code-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="code-modal-title"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
          <motion.div className={`code-modal-window code-theme-${tech.id}`} initial={{ y: 18, scale: .98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, scale: .98 }}>
            <header className="code-modal-header">
              <div className="code-modal-name">
                <img src={tech.icon} alt="" />
                <div><h3 id="code-modal-title">{tech.name}</h3><span>{example[0]}</span></div>
              </div>
              <div className="code-modal-actions">
                <button type="button" onClick={copyCode}>{copyStatus}</button>
                <button type="button" onClick={() => navigate(-1)} aria-label="Previous technology">‹</button>
                <button type="button" onClick={() => navigate(1)} aria-label="Next technology">›</button>
                <button type="button" onClick={onClose} aria-label="Close code example">×</button>
              </div>
            </header>
            <div className="code-modal-editor" tabIndex={0} aria-label={"Code example for " + tech.name}>
              <pre><code>{example[2].split("\n").map((line, lineIndex) => (
                <span className="code-modal-line" key={lineIndex}>
                  <span className="code-modal-number" aria-hidden="true">{lineIndex + 1}</span>
                  <span><HighlightLine line={line || " "} /></span>
                </span>
              ))}</code></pre>
            </div>
            <p className="code-modal-description">{example[1]}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
