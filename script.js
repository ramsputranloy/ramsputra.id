// DEFAULT REVEAL
document.addEventListener("DOMContentLoaded", () => {
  if (document.body.classList.contains("build-starting")) return;

  if (document.body.classList.contains("building-website")) return;

  document.querySelectorAll(".reveal").forEach(element => {
    element.classList.add("visible");
    element.style.transition = "none";
    element.style.opacity = "1";
    element.style.transform = "none";
  });
});
console.log(
  "Reveal tersembunyi:",
  [...document.querySelectorAll(".reveal")]
    .filter(el => getComputedStyle(el).opacity === "0").length
);

// Mobile navigation

const menuButton = document.querySelector(".menu-btn");
const nav = document.querySelector("nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("mobile-open");

    menuButton.textContent = open ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("mobile-open");
      menuButton.textContent = "☰";
    });
  });
}


/* =========================================
   INTERACTIVE PORTFOLIO TERMINAL
========================================= */

const terminalForm = document.getElementById("terminalForm");
const terminalInput = document.getElementById("terminalInput");
const terminalOutput = document.getElementById("terminalOutput");
const terminalBody = document.querySelector(".terminal-body");

if (terminalForm && terminalInput && terminalOutput && terminalBody) {

  const commandHistory = [];
  let historyIndex = 0;

  const commands = {
    help: () => [
      "AVAILABLE COMMANDS:",
      "",
      "about       Learn about me",
      "whoami      Know who i am",
      "skills      Explore my skills",
      "projects    Explore my projects",
      "experience  View my experience",
      "contact     Contact information",
      "fastfetch   Display system information",
      "socials     Find me online",
      "date        Current date",
      "clear       Clear terminal",
      "help        Show available commands"
    ].join("\n"),

    about: () =>
      "This portfolio brings together my interests in visual design, multimedia production, and development.",

    skills: () => [
      "AREAS OF INTEREST:",
      "",
      "01  Visual Design",
      "02  Multimedia Production",
      "03  Web Development",
      "",
      "Always learning. Always exploring."
    ].join("\n"),

    projects: () =>
      "Explore the coding projects featured in my portfolio.",

    experience: () =>
      "My experience includes creative production and multimedia work. Explore the Experience section for more.",

    contact: () => [
      "LET'S CONNECT:",
      "",
      "Email: ramaputramelody71@gmail.com",
      "WhatsApp: +62 853-9892-0043",
      "Instagram: @striaputrangngloy"
    ].join("\n"),

    socials: () => [
      "FIND ME ONLINE:",
      "",
      "Instagram: @striaputrangngloy",
      "Email: ramaputramelody71@gmail.com"
    ].join("\n"),

    date: () =>
      new Date().toLocaleString("en-US", {
        dateStyle: "full",
        timeStyle: "short"
      }),

    whoami: () =>
      "A creative mind exploring design, multimedia, and technology.",

    fastfetch: () => {
  const info = [
    "rama@putra",
    "------------------------",
    `OS:              ${navigator.platform || "Unknown"}`,
    `Browser:         ${navigator.userAgent.match(/Chrome|Firefox|Safari|Edge/i)?.[0] || "Unknown"}`,
    `Language:        ${navigator.language}`,
    `Resolution:      ${screen.width}x${screen.height}`,
    `Viewport:        ${window.innerWidth}x${window.innerHeight}`,
    `CPU Cores:       ${navigator.hardwareConcurrency || "Unknown"}`,
    `Memory:          ${navigator.deviceMemory ? navigator.deviceMemory + " GB" : "Unknown"}`,
    "Status:          Online"
  ];

  return info.join("\n");
},

    clear: () => null
  };

  function addTerminalLine(text, className = "terminal-response") {
    const line = document.createElement("p");
    line.className = className;
    line.textContent = text;
    terminalOutput.appendChild(line);
  }

  function addFastfetchOutput() {
  const output = document.createElement("div");
  output.className = "fastfetch-output";

  const info = document.createElement("pre");
  info.className = "fastfetch-info";
  info.textContent = [
    "rama@putra",
    "-------------------------",
    `OS:          ${navigator.platform}`,
    `Browser:     ${navigator.userAgent.match(/Chrome|Firefox|Safari|Edge/i)?.[0] || "Unknown"}`,
    `Language:    ${navigator.language}`,
    `Resolution:  ${screen.width}x${screen.height}`,
    `Viewport:    ${window.innerWidth}x${window.innerHeight}`,
    `CPU Cores:   ${navigator.hardwareConcurrency || "Unknown"}`,
    "Status:      Online"
  ].join("\n");

  const logo = document.createElement("div");
  logo.className = "fastfetch-logo";

const img = document.createElement("img");
img.src = "./assets/windows11.svg";
img.alt = "Windows 11";

logo.appendChild(img);

  output.append(info, logo);
  terminalOutput.appendChild(output);
}

  function executeCommand(rawCommand) {
    const command = rawCommand.trim().toLowerCase();

    if (!command) return;

    addTerminalLine(
      "rama@putra:~$ " + rawCommand,
      "terminal-command"
    );

    if (command === "clear") {
      terminalOutput.replaceChildren();
      return;
    }

   if (command === "fastfetch") {
  addFastfetchOutput();

} else if (commands[command]) {
  const result = commands[command]();
  if (result !== null) addTerminalLine(result);

} else {  
      addTerminalLine(
        "Command not found: " + command +
        ". Type 'help' to see available commands.",
        "terminal-error"
      );
    }

    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  // Handle keyboard directly from terminal input
 terminalInput.addEventListener("keydown", (event) => {

  if (event.key === "Enter") {
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    console.log("TERMINAL ENTER DETECTED");

    const value = terminalInput.value.trim();

    if (!value) return;

    commandHistory.push(value);
    historyIndex = commandHistory.length;

    executeCommand(value);

    terminalInput.value = "";
    terminalBody.scrollTop = terminalBody.scrollHeight;

    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();

    if (historyIndex > 0) {
      historyIndex--;
      terminalInput.value = commandHistory[historyIndex];
    }
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();

    if (historyIndex < commandHistory.length - 1) {
      historyIndex++;
      terminalInput.value = commandHistory[historyIndex];
    } else {
      historyIndex = commandHistory.length;
      terminalInput.value = "";
    }
  }

}, true);

  // Prevent normal form submission
  terminalForm.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  });

}

// MOBILE INDONESIAN FLAG INTERACTION

const indonesiaText = document.querySelector(".indonesia-flag-text");

if (indonesiaText) {
  let flagTimer;

  indonesiaText.addEventListener("pointerdown", () => {
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) {

      clearTimeout(flagTimer);

      indonesiaText.classList.remove("is-mobile-active");

      void indonesiaText.offsetWidth;

      indonesiaText.classList.add("is-mobile-active");

      flagTimer = setTimeout(() => {
        indonesiaText.classList.remove("is-mobile-active");
      }, 7000);

    }
  });
}

/* =========================================
   LIVE WEATHER - MANADO
========================================= */

const weatherAPI =
  "https://api.open-meteo.com/v1/forecast" +
  "?latitude=1.4748" +
  "&longitude=124.8421" +
  "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m" +
  "&daily=sunrise,sunset" +
  "&timezone=Asia%2FMakassar" +
  "&forecast_days=1";

const weatherDescriptions = {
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
  71: "Slight Snow",
  73: "Moderate Snow",
  75: "Heavy Snow",
  80: "Rain Showers",
  81: "Moderate Showers",
  82: "Heavy Showers",
  95: "Thunderstorm",
  96: "Thunderstorm with Hail",
  99: "Heavy Thunderstorm"
};

async function updateWeather() {
  try {
    const response = await fetch(weatherAPI);

    if (!response.ok) {
      throw new Error("Weather API unavailable");
    }

    const data = await response.json();

    const current = data.current;
    const daily = data.daily;

    // Temperature
    document.getElementById("weather-temp").textContent =
      Math.round(current.temperature_2m) + "°";

    // Condition
    document.getElementById("weather-condition").textContent =
      weatherDescriptions[current.weather_code] || "Unknown";

    // Feels like
    document.getElementById("weather-feels").textContent =
      "Feels like " +
      Math.round(current.apparent_temperature) + "°";

    // Humidity
    document.getElementById("weather-humidity").textContent =
      current.relative_humidity_2m + "%";

    // Wind
    document.getElementById("weather-wind").textContent =
      current.wind_speed_10m + " km/h";

    // Cloud cover
    document.getElementById("weather-cloud").textContent =
      current.cloud_cover + "%";

    // Weather icon
    document.getElementById("weather-icon").textContent =
      current.is_day
        ? (current.weather_code === 0 ? "☀" : "🌤")
        : "🌙";

    // Sunrise and sunset
    const sunrise = daily.sunrise[0].split("T")[1];
    const sunset = daily.sunset[0].split("T")[1];

    document.getElementById("sunrise").textContent =
      "Sunrise " + sunrise;

    document.getElementById("sunset").textContent =
      "Sunset " + sunset;

    // Update time
    document.getElementById("weather-time").textContent =
      "Updated " +
      new Date().toLocaleTimeString("id-ID", {
        timeZone: "Asia/Makassar",
        hour: "2-digit",
        minute: "2-digit"
      }) + " WITA";

    // Sun position
    updateSunPosition(sunrise, sunset);

  } catch (error) {
    console.error("Weather error:", error);

    document.getElementById("weather-condition").textContent =
      "Weather temporarily unavailable";
  }
}


/* SUN POSITION */

function updateSunPosition(sunrise, sunset) {
  const now = new Date();

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Makassar",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).format(now).split(":");

  const currentMinutes =
    Number(parts[0]) * 60 + Number(parts[1]);

  const toMinutes = time =>
    Number(time.split(":")[0]) * 60 +
    Number(time.split(":")[1]);

  const start = toMinutes(sunrise);
  const end = toMinutes(sunset);

  const sun = document.getElementById("sun-object");

  if (currentMinutes < start || currentMinutes > end) {
    sun.style.display = "none";
    return;
  }

  sun.style.display = "block";

  const progress =
    (currentMinutes - start) / (end - start);

  const x = 7.5 + progress * 85;
  const y = 65 - Math.sin(progress * Math.PI) * 55;

  sun.style.left = x + "%";
  sun.style.top = y + "px";
}


/* INITIAL LOAD */

updateWeather();

// Refresh weather every 10 minutes
setInterval(updateWeather, 10 * 60 * 1000);

// Update sun position every minute
setInterval(() => {
  const sunrise = document.getElementById("sunrise")
    .textContent.replace("Sunrise ", "");

  const sunset = document.getElementById("sunset")
    .textContent.replace("Sunset ", "");

  if (sunrise !== "--:--" && sunset !== "--:--") {
    updateSunPosition(sunrise, sunset);
  }
}, 60 * 1000);  

/* =====================================
   WEBSITE BUILD ANIMATION
===================================== */

window.startBuildAnimation = async function () {
  document.body.classList.add("building-website");

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  const cursor = document.createElement("div");
  cursor.className = "build-cursor";
  cursor.style.left = "50%";
  cursor.style.top = "0px";
  document.body.appendChild(cursor);

 const sections = [
  ...document.querySelectorAll("section, .section")
];

  const selectors = [
  "h1", "h2", "h3", "p", "img",
  "a", "button", "li",
  ".project-card",
  ".weather-card",
  ".terminal-window",
  ".tech-card",
  ".tech-lab",
  ".tech-grid",
  ".tech-category-head",
  ".tech-category-label",
].join(",");

  const allItems = [];
 
  // Masukkan navbar ke animasi pembangunan
const navbar = document.querySelector(".navbar");

if (navbar) {
  navbar.classList.remove("reveal", "visible");
  navbar.classList.add("build-item");
  allItems.push(navbar);
}
sections.forEach(section => {
  const candidates = [...section.querySelectorAll(selectors)];

  const items = candidates.filter(item =>
    !candidates.some(other =>
      other !== item && other.contains(item)
    )
  );

  (items.length ? items : [section]).forEach(item => {
    item.classList.remove("reveal", "visible", "built");
    item.style.transition = "";
    item.style.opacity = "";
    item.style.transform = "";
    item.classList.add("build-item");

    allItems.push(item);
  });
});

// LETAKKAN DI SINI, DI LUAR LOOP
console.log("Sections:", sections.length);
console.log("Total elemen:", allItems.length);
  
 await wait(300);

// Pastikan semua elemen sudah memiliki build-item
document.body.classList.remove("build-starting");
cursor.classList.add("active");

  for (const item of allItems) {
    const rect = item.getBoundingClientRect();
    if (
  rect.bottom > window.innerHeight * 0.8 ||
  rect.top < 0
) {
  window.scrollTo({
    top: window.scrollY + rect.top - window.innerHeight * 0.35,
    behavior: "smooth"
  });

  await wait(450);
}

    cursor.animate([
      {
        left: cursor.style.left || "50%",
        top: cursor.style.top || "50%"
      },
      {
        left: `${rect.left + rect.width / 2}px`,
        top: `${rect.top + rect.height / 2}px`
      }
    ], {
      duration: 450,
      fill: "forwards",
      easing: "ease-in-out"
    });

    cursor.style.left = `${rect.left + rect.width / 2}px`;
    cursor.style.top = `${rect.top + rect.height / 2}px`;

    await wait(180);
    item.classList.add("built");
    await wait(130);
  }

  cursor.classList.remove("active");
  await wait(400);
  cursor.remove();
  console.log("ANIMASI SUDAH MENCAPAI AKHIR");  
  document.body.classList.remove("building-website");
  console.log("Build selesai");

console.log(
  "Elemen belum built:",
  document.querySelectorAll(".build-item:not(.built)").length
);

console.log(
  "Building class:",
  document.body.classList.contains("building-website")
);

document.querySelectorAll(".build-item").forEach(item => {
  item.classList.remove("build-item", "built");
});
};
/* =========================================
   INTERACTIVE TECH STACK PLAYGROUND
========================================= */

(function initTechLab() {
  const cards = [...document.querySelectorAll(".tech-card[data-tech]")];
  const titleEl = document.getElementById("techLabTitle");
  const badgeEl = document.getElementById("techLabBadge");
  const stageEl = document.getElementById("techLabStage");

  if (!cards.length || !stageEl) return;

  let activeTech = "python";
  let jsClicks = 0;
  let jsColor = "#9cff85";
  let htmlShowTags = true;
  let cssState = { radius: 14, blur: 12, glow: 24 };

  function renderPython() {
    if (titleEl) titleEl.textContent = "PYTHON · MINI SANDBOX";
    if (badgeEl) badgeEl.textContent = "SIMULATED RUNTIME";

    stageEl.innerHTML = `
      <div class="tech-lab-grid">
        <pre class="tech-code-box">def introduce(visitor="Friend", fps=24):
    base = "Manado, Indonesia"
    roles = ["Web Dev", "Visual Design", "Camera Ops"]
    frames = fps * 5
    return f"Hi {visitor}! Built from {base} · {frames} frames @ {fps}fps"</pre>
        <div class="tech-demo-box">
          <div class="tech-demo-actions">
            <input type="text" class="tech-lab-input" id="pyVisitorInput" placeholder="Your Name..." value="Rama" maxlength="24" aria-label="Visitor name">
            <button type="button" class="tech-lab-btn" id="pyRunBtn">▶ Run Script</button>
          </div>
          <div class="tech-output-box" id="pyOutput">Click "▶ Run Script" to execute python snippet...</div>
        </div>
      </div>
    `;

    const input = document.getElementById("pyVisitorInput");
    const runBtn = document.getElementById("pyRunBtn");
    const out = document.getElementById("pyOutput");

    function runPy() {
      const name = (input.value || "Friend").trim();
      const now = new Date().toLocaleTimeString("id-ID", { timeZone: "Asia/Makassar", hour: "2-digit", minute: "2-digit" });
      out.textContent =
        `$ python3 rama_profile.py\n` +
        `> Hi ${name}! Built from Manado, Indonesia · 120 frames @ 24fps\n` +
        `> Roles: Web Dev | Visual Design | Camera Ops (${now} WITA)`;
    }

    runBtn.addEventListener("click", runPy);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runPy();
      }
    });
  }

  function renderJavaScript() {
    if (titleEl) titleEl.textContent = "JAVASCRIPT · DOM & STATE";
    if (badgeEl) badgeEl.textContent = "LIVE EXECUTION";

    const palette = ["#9cff85", "#80d8ff", "#ffd166", "#ff7b7b", "#c8a2ff", "#fffdf8"];

    stageEl.innerHTML = `
      <div class="tech-lab-grid">
        <pre class="tech-code-box" id="jsCodeBox"></pre>
        <div class="tech-demo-box">
          <div class="tech-palette-row">
            <div class="tech-swatch" id="jsSwatch"></div>
            <div>
              <strong id="jsHexLabel" style="font-family: 'Space Grotesk', sans-serif; font-size: 14px;"></strong>
              <p style="font-size: 12px; color: var(--muted); margin: 2px 0 0;">Live state counter: <strong id="jsCountLabel"></strong></p>
            </div>
          </div>
          <div class="tech-demo-actions">
            <button type="button" class="tech-lab-btn" id="jsColorBtn">⚡ Random Accent</button>
            <button type="button" class="tech-lab-btn is-ghost" id="jsCountBtn">+1 Click State</button>
            <button type="button" class="tech-lab-btn is-ghost" id="jsCopyBtn">Copy Hex</button>
          </div>
        </div>
      </div>
    `;

    const codeBox = document.getElementById("jsCodeBox");
    const swatch = document.getElementById("jsSwatch");
    const hexLabel = document.getElementById("jsHexLabel");
    const countLabel = document.getElementById("jsCountLabel");
    const colorBtn = document.getElementById("jsColorBtn");
    const countBtn = document.getElementById("jsCountBtn");
    const copyBtn = document.getElementById("jsCopyBtn");

    function syncJsView() {
      swatch.style.background = jsColor;
      swatch.style.boxShadow = `0 0 18px ${jsColor}66`;
      hexLabel.textContent = jsColor;
      hexLabel.style.color = jsColor;
      countLabel.textContent = jsClicks;
      codeBox.textContent =
`const state = {
  accent: "${jsColor}",
  clicks: ${jsClicks}
};

button.addEventListener("click", () => {
  swatch.style.background = state.accent;
});`;
    }

    syncJsView();

    colorBtn.addEventListener("click", () => {
      const others = palette.filter((c) => c !== jsColor);
      jsColor = others[Math.floor(Math.random() * others.length)];
      syncJsView();
    });

    countBtn.addEventListener("click", () => {
      jsClicks += 1;
      syncJsView();
    });

    copyBtn.addEventListener("click", () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(jsColor).then(() => {
          copyBtn.textContent = "Copied!";
          setTimeout(() => { copyBtn.textContent = "Copy Hex"; }, 1200);
        }).catch(() => {});
      }
    });
  }

  function renderHtml() {
    if (titleEl) titleEl.textContent = "HTML5 · SEMANTIC INSPECTOR";
    if (badgeEl) badgeEl.textContent = "DOM STRUCTURE";

    stageEl.innerHTML = `
      <div class="tech-lab-grid">
        <pre class="tech-code-box">&lt;article&gt;
  &lt;header&gt;
    &lt;h4&gt;Rama Putra&lt;/h4&gt;
    &lt;time&gt;Manado · WITA&lt;/time&gt;
  &lt;/header&gt;
  &lt;p&gt;Clean semantic markup improves accessibility &amp; SEO.&lt;/p&gt;
&lt;/article&gt;</pre>
        <div class="tech-demo-box">
          <div class="tech-html-preview ${htmlShowTags ? "show-tags" : ""}" id="htmlPreviewBox">
            <article data-tag="article">
              <header data-tag="header">
                <h4 data-tag="h4" style="font-family: 'Space Grotesk', sans-serif; font-size: 14px;">Rama Putra</h4>
                <time data-tag="time" style="font-size: 11px; color: var(--muted);">Manado · WITA</time>
              </header>
              <p data-tag="p" style="font-size: 12px; color: var(--muted); margin-top: 6px;">Clean semantic markup improves accessibility &amp; SEO.</p>
            </article>
          </div>
          <div class="tech-demo-actions">
            <button type="button" class="tech-lab-btn" id="htmlToggleBtn">
              ${htmlShowTags ? "Hide Tag Outlines" : "Show Tag Outlines"}
            </button>
          </div>
        </div>
      </div>
    `;

    const toggleBtn = document.getElementById("htmlToggleBtn");
    const previewBox = document.getElementById("htmlPreviewBox");

    toggleBtn.addEventListener("click", () => {
      htmlShowTags = !htmlShowTags;
      previewBox.classList.toggle("show-tags", htmlShowTags);
      toggleBtn.textContent = htmlShowTags ? "Hide Tag Outlines" : "Show Tag Outlines";
    });
  }

  function renderCss() {
    if (titleEl) titleEl.textContent = "CSS3 · LIVE STYLE STUDIO";
    if (badgeEl) badgeEl.textContent = "REAL-TIME";

    stageEl.innerHTML = `
      <div class="tech-lab-grid">
        <pre class="tech-code-box" id="cssCodeBox"></pre>
        <div class="tech-demo-box">
          <div class="tech-css-preview" id="cssPreviewCard">
            <strong>RSP. Glass Card</strong>
            <span>Drag the sliders below to mutate live CSS</span>
          </div>

          <label class="tech-slider-row">
            <header><span>border-radius</span><span id="cssRadiusVal">${cssState.radius}px</span></header>
            <input type="range" id="cssRadiusRange" min="0" max="32" value="${cssState.radius}">
          </label>

          <label class="tech-slider-row">
            <header><span>backdrop-filter blur</span><span id="cssBlurVal">${cssState.blur}px</span></header>
            <input type="range" id="cssBlurRange" min="0" max="28" value="${cssState.blur}">
          </label>

          <label class="tech-slider-row">
            <header><span>box-shadow glow</span><span id="cssGlowVal">${cssState.glow}px</span></header>
            <input type="range" id="cssGlowRange" min="0" max="45" value="${cssState.glow}">
          </label>
        </div>
      </div>
    `;

    const codeBox = document.getElementById("cssCodeBox");
    const preview = document.getElementById("cssPreviewCard");
    const rInput = document.getElementById("cssRadiusRange");
    const bInput = document.getElementById("cssBlurRange");
    const gInput = document.getElementById("cssGlowRange");
    const rVal = document.getElementById("cssRadiusVal");
    const bVal = document.getElementById("cssBlurVal");
    const gVal = document.getElementById("cssGlowVal");

    function syncCss() {
      preview.style.borderRadius = `${cssState.radius}px`;
      preview.style.backdropFilter = `blur(${cssState.blur}px)`;
      preview.style.webkitBackdropFilter = `blur(${cssState.blur}px)`;
      preview.style.boxShadow = `0 0 ${cssState.glow}px rgba(156, 255, 133, 0.28)`;

      rVal.textContent = `${cssState.radius}px`;
      bVal.textContent = `${cssState.blur}px`;
      gVal.textContent = `${cssState.glow}px`;

      codeBox.textContent =
`.glass-card {
  border-radius: ${cssState.radius}px;
  backdrop-filter: blur(${cssState.blur}px);
  box-shadow: 0 0 ${cssState.glow}px rgba(156, 255, 133, 0.28);
}`;
    }

    syncCss();

    rInput.addEventListener("input", () => { cssState.radius = Number(rInput.value); syncCss(); });
    bInput.addEventListener("input", () => { cssState.blur = Number(bInput.value); syncCss(); });
    gInput.addEventListener("input", () => { cssState.glow = Number(gInput.value); syncCss(); });
  }

  const renderers = {
    python: renderPython,
    javascript: renderJavaScript,
    html: renderHtml,
    css: renderCss
  };

  function selectTech(techKey) {
    activeTech = renderers[techKey] ? techKey : "python";
    cards.forEach((card) => {
      const isMatch = card.dataset.tech === activeTech;
      card.classList.toggle("is-active", isMatch);
      card.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
    renderers[activeTech]();
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      selectTech(card.dataset.tech);
    });
  });

  selectTech(activeTech);
})();
/* =========================================
   WEBSITE INTRO CONTROLLER
========================================= */

document.addEventListener("DOMContentLoaded", () => {

  const intro = document.getElementById("introScreen");
  const yesButton = document.getElementById("introYes");
  const noButton = document.getElementById("introNo");

  if (!intro || !yesButton || !noButton) return;

  const wait = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  let selected = false;

  // YES: jalankan Build Animation
 yesButton.addEventListener("click", async () => {

  if (selected) return;
  selected = true;
  document.body.classList.add("build-starting");

  // Sembunyikan DEVELOPMENT selama intro mengecil
const categoryHead = document.querySelector(".tech-category-head");

if (categoryHead) {
  categoryHead.style.setProperty("display", "none", "important");
}

  window.scrollTo({
    top: 0,
    left: 0,
    behavior: "instant"
  });

  yesButton.disabled = true;
  noButton.disabled = true;

  intro.classList.add("is-skipping");
  document.body.classList.add("building-website");
  await wait(3500);

  intro.classList.add("is-hidden");

  await wait(850);

 intro.remove();

// Pulihkan heading sebelum animasi pembangunan dimulai
if (categoryHead) {
  categoryHead.style.removeProperty("display");
}

if (typeof window.startBuildAnimation === "function") {
  await window.startBuildAnimation();
}

});

  // NO: tampilkan autograph
  noButton.addEventListener("click", async () => {
  document.body.classList.remove("building-website");

    if (selected) return;
    selected = true;

    yesButton.disabled = true;
    noButton.disabled = true;

    intro.classList.add("is-skipping");

    // Tunggu prompt mengecil dan video muncul
    await wait(3500);

    intro.classList.add("is-hidden");

    await wait(850);

    intro.remove();

    // Tampilkan elemen website tanpa Build Animation
    document.querySelectorAll(".reveal").forEach(element => {
      element.classList.add("visible");
    });

    document.querySelectorAll(".build-item").forEach(element => {
      element.classList.add("built");
    });

  });

});
// MOBILE NAVIGATION

const menuBtn = document.getElementById("menuBtn");
const mainNav = document.querySelector(".navbar nav");

if (menuBtn && mainNav) {
menuBtn.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");

  menuBtn.textContent = isOpen ? "✕" : "☰";
  menuBtn.setAttribute("aria-expanded", isOpen);
});

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuBtn.textContent = "☰";
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

} 
const introYes = document.getElementById("introYes");
const introNo = document.getElementById("introNo");

introYes?.addEventListener("click", () => {
  document.body.classList.add("intro-yes");
  document.body.classList.remove("intro-no");
});

introNo?.addEventListener("click", () => {
  document.body.classList.add("intro-no");
  document.body.classList.remove("intro-yes");
}); 
fastfetch: () => {
  const info = [
    "rama@putra",
    "------------------------",
    `OS:              ${navigator.platform || "Unknown"}`,
    `Browser:         ${navigator.userAgent.match(/Chrome|Firefox|Safari|Edge/i)?.[0] || "Unknown"}`,
    `Language:        ${navigator.language}`,
    `Resolution:      ${screen.width}x${screen.height}`,
    `Viewport:        ${window.innerWidth}x${window.innerHeight}`,
    `CPU Cores:       ${navigator.hardwareConcurrency || "Unknown"}`,
    `Memory:          ${navigator.deviceMemory ? navigator.deviceMemory + " GB" : "Unknown"}`,
    "Status:          Online"
  ];

  const windowsLogo = [
    "████████╗",
    "╚══██╔══╝",
    "   ██║   ",
    "   ██║   "
  ];

  return `
    <div class="fastfetch-output">
      <pre class="fastfetch-info">${info.join("\n")}</pre>
      <pre class="fastfetch-logo">${windowsLogo.join("\n")}</pre>
    </div>
  `;
} 