import AITwinPanel from "./components/AITwinPanel";
import "./AITwinPage.css";

export default function AITwinPage() {
  return (
    <main className="ai-twin-page">
      <header className="ai-twin-page-header">
        <a href="/" className="ai-twin-back">← Back to portfolio</a>
        <span>RAMSSS / AI TWIN</span>
      </header>
      <AITwinPanel />
    </main>
  );
}
