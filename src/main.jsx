import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./portfolio.css";
import App from "./App.jsx";
import AITwinPage from "./AITwinPage.jsx";

const isAITwinPage = window.location.pathname.replace(/\/$/, "") === "/ai-twin";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {isAITwinPage ? <AITwinPage /> : <App />}
  </StrictMode>
);
