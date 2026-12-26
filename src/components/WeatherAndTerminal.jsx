import { useEffect, useRef, useState } from "react";
import { ASSETS, SHADER_THEMES } from "../data/portfolioData";
import TiltCard from "./TiltCard";

const WEATHER_DESC = {
  0: "Clear Sky",
  1: "Mainly Clear",
  2: "Partly Cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing Rime Fog",
  51: "Light Drizzle",
  53: "Moderate Drizzle",
  55: "Dense Drizzle",
  61: "Slight Rain",
  63: "Moderate Rain",
  65: "Heavy Rain",
  80: "Rain Showers",
  81: "Moderate Showers",
  82: "Heavy Showers",
  95: "Thunderstorm",
};

const CHAT_ENDPOINT = import.meta.env.DEV
  ? "http://localhost:3000/api/chat"
  : "https://b4ckend.vercel.app/api/chat";
const AI_SHORTCUTS = [
  { label: "exit", message: "exit" },
  { label: "About Rama", message: "Who is Rama Putra, the owner of this portfolio?", answer: "Rama Putra is from Manado, Indonesia. His interests include visual design, multimedia production, web development, and 3D graphics." },
  { label: "Work", message: "Where has Rama Putra worked and what is his role?", answer: "Rama's portfolio lists experience at alphacast.id as a Camera Operator (Master and Gimbal), including visual production, framing, and creative collaboration." },
  { label: "Skills", message: "What are Rama Putra's skills?", answer: "Rama's portfolio highlights visual design, multimedia production, web development, and 3D graphics." },
  { label: "Projects", message: "What projects are in Rama Putra's portfolio?", answer: "Rama's listed projects include a school project website (projectportofoliosos.netlify.app) and Outline Studio (outlinestudioportofolio.netlify.app)." },
  { label: "Contact", message: "How can I contact Rama Putra?", answer: "Visit the Contact section of this website for Rama's contact details." },
];

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export default function WeatherAndTerminal({
  onOpenRoom,
  onSelectTheme,
  activeThemeId,
}) {
  /* ---------- LIVE MANADO WEATHER ---------- */
  const [weather, setWeather] = useState({
    temp: "--",
    condition: "Loading weather...",
    feels: "--",
    humidity: "--",
    wind: "--",
    cloud: "--",
    icon: "☀",
    sunrise: "--:--",
    sunset: "--:--",
    updatedAt: "Updating...",
    sunProgress: 0.5,
    isDaytime: true,
  });

  useEffect(() => {
    let active = true;
    const API =
      "https://api.open-meteo.com/v1/forecast" +
      "?latitude=1.4748" +
      "&longitude=124.8421" +
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m" +
      "&daily=sunrise,sunset" +
      "&timezone=Asia%2FMakassar" +
      "&forecast_days=1";

    async function fetchWeather() {
      try {
        const res = await fetch(API);
        if (!res.ok) throw new Error("Weather unavailable");
        const data = await res.json();
        if (!active) return;

        const c = data.current;
        const sunrise = data.daily.sunrise[0].split("T")[1];
        const sunset = data.daily.sunset[0].split("T")[1];

        const nowTime = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Makassar",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date());

        const curM = toMinutes(nowTime);
        const startM = toMinutes(sunrise);
        const endM = toMinutes(sunset);
        const isDaytime = curM >= startM && curM <= endM;
        const sunProgress = isDaytime
          ? Math.min(1, Math.max(0, (curM - startM) / Math.max(1, endM - startM)))
          : 0.5;

        setWeather({
          temp: Math.round(c.temperature_2m),
          condition: WEATHER_DESC[c.weather_code] || "Local Sky",
          feels: Math.round(c.apparent_temperature),
          humidity: `${c.relative_humidity_2m}%`,
          wind: `${c.wind_speed_10m} km/h`,
          cloud: `${c.cloud_cover}%`,
          icon: c.is_day ? (c.weather_code === 0 ? "☀" : "🌤") : "🌙",
          sunrise,
          sunset,
          updatedAt:
            "Updated " +
            new Date().toLocaleTimeString("id-ID", {
              timeZone: "Asia/Makassar",
              hour: "2-digit",
              minute: "2-digit",
            }) +
            " WITA",
          sunProgress,
          isDaytime,
        });
      } catch {
        if (!active) return;
        setWeather((prev) => ({
          ...prev,
          condition: "Weather temporarily unavailable",
        }));
      }
    }

    fetchWeather();
    const timer = window.setInterval(fetchWeather, 10 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const sunX = 8 + weather.sunProgress * 84;
  const sunY = 64 - Math.sin(weather.sunProgress * Math.PI) * 50;

  /* ---------- INTERACTIVE TERMINAL ---------- */
  const [entries, setEntries] = useState([
    {
      id: 1,
      type: "welcome",
      text: "Welcome to Rama Putra's interactive terminal.",
    },
    {
      id: 2,
      type: "muted",
      text: "Type 'help' or click a command chip below to explore.",
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [history, setHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [aiMode, setAiMode] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const aiRequestRef = useRef(null);
  const linkTimerRef = useRef(0);
  const terminalBodyRef = useRef(null);
  const nextIdRef = useRef(3);

  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [entries, aiBusy]);

  useEffect(() => () => {
    aiRequestRef.current?.abort();
    window.clearTimeout(linkTimerRef.current);
  }, []);

  const runCommand = (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    const parts = trimmed.toLowerCase().split(/\s+/);
    const cmd = parts[0];
    const arg = parts[1];

    setHistory((prev) => [...prev, trimmed]);
    setHistoryIdx((prev) => prev + 1);

    const pushEntry = (type, text) => {
      const id = nextIdRef.current++;
      setEntries((prev) => [...prev, { id, type, text }]);
      return id;
    };

    const typeEntry = (type, text, onDone) => {
      const id = pushEntry(type, "");
      let index = 0;
      const timer = window.setInterval(() => {
        index += 1;
        setEntries((prev) => prev.map((entry) => (
          entry.id === id ? { ...entry, text: text.slice(0, index) } : entry
        )));
        if (index >= text.length) {
          window.clearInterval(timer);
          onDone?.();
        }
      }, 5);
      return timer;
    };

    if (aiMode) {
      pushEntry("command", `you:~$ ${trimmed}`);
      if (cmd === "exit" || cmd === "/exit") {
        window.clearTimeout(linkTimerRef.current);
        aiRequestRef.current?.abort();
        aiRequestRef.current = null;
        setAiBusy(false);
        setAiMode(false);
        pushEntry("muted", "ramsss@ai session ended.");
        return;
      }
      const localAnswer = AI_SHORTCUTS.find((shortcut) => shortcut.message === trimmed)?.answer;
      if (localAnswer) {
        setAiBusy(true);
        window.setTimeout(() => {
          typeEntry("response", `ramsss@ai: ${localAnswer}`, () => setAiBusy(false));
        }, 800);
        return;
      }
      if (aiRequestRef.current) {
        pushEntry("muted", "ramsss@ai is still replying. Please wait or type exit.");
        return;
      }
      const controller = new AbortController();
      aiRequestRef.current = controller;
      setAiBusy(true);
      const timeout = window.setTimeout(() => controller.abort(), 30000);
      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
        signal: controller.signal,
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Request failed");
          const data = await res.json();
          if (typeof data.reply !== "string" || !data.reply.trim()) throw new Error("Empty reply");
          if (aiRequestRef.current === controller) {
            typeEntry("response", `ramsss@ai: ${data.reply}`, () => setAiBusy(false));
          }
        })
        .catch(() => {
          if (aiRequestRef.current === controller) {
            pushEntry("error", "ramsss@ai: Unable to reply right now. Please try again.");
            setAiBusy(false);
          }
        })
        .finally(() => {
          window.clearTimeout(timeout);
          if (aiRequestRef.current === controller) {
            aiRequestRef.current = null;
            if (aiRequestRef.current !== controller) setAiBusy(false);
          }
        });
      return;
    }

    if (cmd === "clear") {
      setEntries([]);
      return;
    }

    pushEntry("command", `rama@putra:~$ ${trimmed}`);

    if (cmd === "ai") {
      setAiMode(true);
      const linkId = pushEntry("muted", "linking to ramsss@ai ....");
      linkTimerRef.current = window.setTimeout(() => {
        setEntries((prev) => prev.map((entry) => entry.id === linkId
          ? { ...entry, text: "linking to ramsss@ai .... linked" } : entry));
        pushEntry("response", "ai mode ~ ask ramsss, my ai twin anything. exit to leave ai mode.");
      }, 900);
      return;
    }

    if (cmd === "help") {
      pushEntry(
        "response",
        [
          "AVAILABLE COMMANDS:",
          "about       Learn about me",
          "whoami      Know who I am",
          "skills      Explore my skills",
          "projects    Explore my projects",
          "experience  View my experience",
          "weather     Live Manado weather telemetry",
          "ai          Start a chat with ramsss",
          "room / 3d   Launch 3D Interactive Bedroom",
          "theme <id>  Switch shader (blue|violet|emerald|amber)",
          "fastfetch   Display system information",
          "contact     Contact information",
          "socials     Find me online",
          "date        Current date",
          "clear       Clear terminal",
        ].join("\n")
      );
      return;
    }

    if (cmd === "about") {
      pushEntry(
        "response",
        "This portfolio brings together my interests in visual design, multimedia production, and development."
      );
      return;
    }

    if (cmd === "whoami") {
      pushEntry("response", "Rama Putra — A creative mind exploring design, multimedia, and technology from Manado.");
      return;
    }

    if (cmd === "skills") {
      pushEntry(
        "response",
        [
          "AREAS OF INTEREST:",
          "01  Visual Design",
          "02  Multimedia Production",
          "03  Web Development & 3D Graphics",
          "Always learning. Always exploring.",
        ].join("\n")
      );
      return;
    }

    if (cmd === "projects") {
      pushEntry(
        "response",
        "01 / School project website (projectportofoliosos.netlify.app)\n02 / Outline Studio (outlinestudioportofolio.netlify.app)"
      );
      return;
    }

    if (cmd === "experience") {
      pushEntry(
        "response",
        "alphacast.id — Camera Operator (Master and Gimbal). Visual production, framing & creative collaboration."
      );
      return;
    }

    if (cmd === "weather") {
      pushEntry(
        "response",
        `MANADO, INDONESIA: ${weather.temp}°C · ${weather.condition} · Humidity ${weather.humidity} · Wind ${weather.wind}`
      );
      return;
    }

    if (cmd === "room" || cmd === "3d") {
      pushEntry("response", "Initializing 3D Interactive Bedroom environment...");
      window.setTimeout(() => onOpenRoom?.(), 260);
      return;
    }

    if (cmd === "theme") {
      const matched = SHADER_THEMES.find((t) => t.id === arg);
      if (matched) {
        onSelectTheme?.(matched.id);
        pushEntry("response", `CRT Warp Shader shifted to ${matched.label} (${matched.color}).`);
      } else {
        const nextIdx = (SHADER_THEMES.findIndex((t) => t.id === activeThemeId) + 1) % SHADER_THEMES.length;
        const nextTheme = SHADER_THEMES[nextIdx];
        onSelectTheme?.(nextTheme.id);
        pushEntry("response", `Cycled CRT Warp Shader to ${nextTheme.label}. Available: blue, violet, emerald, amber.`);
      }
      return;
    }

    if (cmd === "contact") {
      pushEntry(
        "response",
        [
          "LET'S CONNECT:",
          "Email: ramaputramelody71@gmail.com",
          "WhatsApp: +62 853-9892-0043",
          "Instagram: @striaputrangngloy",
        ].join("\n")
      );
      return;
    }

    if (cmd === "socials") {
      pushEntry(
        "response",
        [
          "FIND ME ONLINE:",
          "GitHub: github.com/ramsputranloy",
          "Instagram: @striaputrangngloy",
          "Email: ramaputramelody71@gmail.com",
        ].join("\n")
      );
      return;
    }

    if (cmd === "date") {
      pushEntry(
        "response",
        new Date().toLocaleString("en-US", {
          dateStyle: "full",
          timeStyle: "short",
        })
      );
      return;
    }

    if (cmd === "fastfetch") {
      const browser =
        navigator.userAgent.match(/Chrome|Firefox|Safari|Edge/i)?.[0] || "Modern Browser";
      const sysInfo = [
        "rama@putra",
        "-------------------------",
        `OS:          ${navigator.platform || "Windows"}`,
        `Browser:     ${browser}`,
        `Language:    ${navigator.language}`,
        `Resolution:  ${window.screen.width}x${window.screen.height}`,
        `Viewport:    ${window.innerWidth}x${window.innerHeight}`,
        `CPU Cores:   ${navigator.hardwareConcurrency || "Multi-core"}`,
        `Status:      Online · 3D Ready`,
      ].join("\n");
      pushEntry("fastfetch", sysInfo);
      return;
    }

    pushEntry("error", `Command not found: ${cmd}. Type 'help' to see available commands.`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(inputVal);
      setInputVal("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length && historyIdx > 0) {
        const next = historyIdx - 1;
        setHistoryIdx(next);
        setInputVal(history[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx < history.length - 1) {
        const next = historyIdx + 1;
        setHistoryIdx(next);
        setInputVal(history[next]);
      } else {
        setHistoryIdx(history.length);
        setInputVal("");
      }
    }
  };

  const quickCommands = ["ai", "help", "fastfetch", "weather", "3d", "theme", "contact"];

  return (
    <section className="section weather-terminal-section" id="weather-layout">
      <TiltCard className="glass-panel weather-panel" maxTilt={6}>
        <div className="weather-top">
          <span>MANADO, INDONESIA</span>
          <span className="live-indicator">
            <span className="pulse-dot" /> LIVE
          </span>
        </div>

        <div className="weather-main">
          <div>
            <h3>{weather.temp}°</h3>
            <p className="weather-cond">{weather.condition}</p>
            <span className="weather-feels">Feels like {weather.feels}°</span>
          </div>
          <div className="weather-icon-orb" aria-hidden="true">
            {weather.icon}
          </div>
        </div>

        <div className="weather-sky">
          <div className="sun-orbit">
            <div className="orbit-arc" />
            {weather.isDaytime && (
              <div
                className="sun-orb"
                style={{ left: `${sunX}%`, top: `${sunY}px` }}
              />
            )}
          </div>
          <div className="sky-times">
            <span>Sunrise {weather.sunrise}</span>
            <span>Sunset {weather.sunset}</span>
          </div>
        </div>

        <div className="weather-stats">
          <div>
            <span>HUMIDITY</span>
            <strong>{weather.humidity}</strong>
          </div>
          <div>
            <span>WIND SPEED</span>
            <strong>{weather.wind}</strong>
          </div>
          <div>
            <span>CLOUD COVER</span>
            <strong>{weather.cloud}</strong>
          </div>
        </div>

        <div className="weather-footer">
          <span>{weather.updatedAt}</span>
          <span>Powered by Open-Meteo</span>
        </div>
      </TiltCard>

      <TiltCard className="glass-panel terminal-panel" maxTilt={5}>
        <div className="terminal-topbar">
          <div className="terminal-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="terminal-title">rama@putra: ~</span>
          <span className="terminal-badge">TERMINAL</span>
        </div>

        <div className="terminal-body" ref={terminalBodyRef}>
          <div className="terminal-output">
            {entries.map((entry) => {
              if (entry.type === "fastfetch") {
                return (
                  <div className="fastfetch-output" key={entry.id}>
                    <pre className="fastfetch-info">{entry.text}</pre>
                    <div className="fastfetch-logo">
                      <img src={ASSETS.windows11} alt="Windows 11" />
                    </div>
                  </div>
                );
              }
              return (
                <pre key={entry.id} className={`terminal-line terminal-${entry.type}`}>
                  {entry.text.split(/(ramsss@ai)/g).map((part, index) => part === "ramsss@ai"
                    ? <span className="terminal-ai-name" key={index}>{part}</span> : part)}
                </pre>
              );
            })}
            {aiBusy && <pre className="terminal-line terminal-muted" role="status"><span className="terminal-ai-name">ramsss@ai</span> is thinking...</pre>}
          </div>

          <form
            className="terminal-input-line"
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(inputVal);
              setInputVal("");
            }}
          >
            <label htmlFor="terminalInput">
              <span className="terminal-user">{aiMode ? "you" : "rama"}</span>
              <span className="terminal-symbol">{aiMode ? ":~$" : "@putra:~$"}</span>
            </label>
            <input
              id="terminalInput"
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={aiMode ? "Message ramsss@ai..." : "type a command..."}
              autoComplete="off"
              spellCheck={false}
            />
          </form>
        </div>

        <div className="terminal-quick-chips">
          {(aiMode ? AI_SHORTCUTS : quickCommands.map((qc) => ({ label: qc === "ai" ? "AI" : qc, message: qc }))).map((shortcut) => (
            <button
              key={shortcut.label}
              type="button"
              className="terminal-chip"
              disabled={aiMode && aiBusy && shortcut.message !== "exit"}
              onClick={() => runCommand(shortcut.message)}
            >
              {shortcut.label}
            </button>
          ))}
        </div>

        <div className="terminal-footer">
          <span>INTERACTIVE SHELL</span>
          <span>
            READY <span className="terminal-ready-dot">●</span>
          </span>
        </div>
      </TiltCard>
    </section>
  );
}
