import { useState } from "react";
import { GlowCloud } from "./GlowCloud";
import "./AITwinPanel.css";

const CHAT_ENDPOINT = import.meta.env.DEV
  ? "http://localhost:3000/api/chat"
  : "https://b4ckend.vercel.app/api/chat";

const PORTFOLIO_PROMPTS = [
  "Who is Rama Putra?",
  "What are Rama's skills?",
  "Where has Rama worked?",
  "What projects has Rama created?",
];

export default function AITwinPanel() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { role: "ramsss", text: "Hi, I’m ramsss. Ask me about Rama Putra or anything else." },
  ]);
  const [busy, setBusy] = useState(false);
  const latestReply = [...messages].reverse().find((item) => item.role === "ramsss")?.text || "Hi, I’m ramsss.";

  const sendMessage = async (event, preset = "") => {
    event?.preventDefault();
    const text = (preset || message).trim();
    if (!text || busy) return;
    setMessage("");
    setMessages((current) => [...current, { role: "you", text }]);
    setBusy(true);
    try {
      const response = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      if (!response.ok) throw new Error("Request failed");
      const data = await response.json();
      setMessages((current) => [...current, { role: "ramsss", text: data.reply || "I could not answer that right now." }]);
    } catch {
      setMessages((current) => [...current, { role: "ramsss", text: "I’m temporarily offline. Please try again." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section ai-twin-section" id="ai-twin">
      <div className="ai-twin-shell">
        <div className="ai-twin-robot">
          <div className="ai-twin-kicker">AI TWIN / RAMSSS</div>
          <GlowCloud background={false} color="orange" followPointer label="AI Twin glow cloud" />
          <div className="ai-twin-speech" aria-live="polite">
            {busy ? "ramsss is thinking..." : latestReply}
          </div>
          <div className={`ai-twin-status ${busy ? "is-thinking" : ""}`}>
            <span /> {busy ? "Thinking" : "Online"}
          </div>
        </div>
        <div className="ai-twin-chat glass-panel">
          <div className="ai-twin-prompts" aria-label="Portfolio questions">
            {PORTFOLIO_PROMPTS.map((prompt) => (
              <button key={prompt} type="button" onClick={(event) => sendMessage(event, prompt)} disabled={busy}>{prompt}</button>
            ))}
          </div>
          <form className="ai-twin-form" onSubmit={sendMessage}>
            <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask ramsss anything..." aria-label="Message ramsss" />
            <button type="submit" disabled={busy || !message.trim()}>Send</button>
          </form>
        </div>
      </div>
    </section>
  );
}
