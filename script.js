
/* =====================================================
   RAMA PUTRA — PORTFOLIO JAVASCRIPT
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initReveal();
  initNavigation();
  initTerminal();
  initIndonesiaFlag();
  initWeather();
  initTechStack();
  initIntro();

  console.log("Portfolio initialized.");
});


/* =====================================================
   1. SCROLL REVEAL
===================================================== */

function initReveal() {
  const elements = document.querySelectorAll(".reveal");

  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  elements.forEach((element) => {
    observer.observe(element);
  });
}


/* =====================================================
   2. MOBILE NAVIGATION
===================================================== */

function initNavigation() {
  const menuButton =
    document.querySelector(".menu-btn") ||
    document.getElementById("menuBtn");

  const nav =
    document.querySelector(".navbar nav") ||
    document.querySelector("nav");

  if (!menuButton || !nav) return;

  const navClass = nav.classList.contains("mobile-open")
    ? "mobile-open"
    : "open";

  function closeMenu() {
    nav.classList.remove("open", "mobile-open");

    menuButton.textContent = "☰";
    menuButton.setAttribute("aria-expanded", "false");
  }

  menuButton.addEventListener("click", () => {
    const isOpen = nav.classList.contains(navClass);

    nav.classList.toggle(navClass, !isOpen);

    menuButton.textContent = isOpen ? "☰" : "✕";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}


/* =====================================================
   3. INTERACTIVE TERMINAL
===================================================== */

function initTerminal() {
  const form = document.getElementById("terminalForm");
  const input = document.getElementById("terminalInput");
  const output = document.getElementById("terminalOutput");
  const body = document.querySelector(".terminal-body");

  if (!form || !input || !output || !body) return;

  const history = [];
  let historyIndex = 0;

  function addLine(text, className = "terminal-response") {
    const line = document.createElement("p");

    line.className = className;
    line.textContent = text;

    output.appendChild(line);
    body.scrollTop = body.scrollHeight;
  }

  function addFastfetch() {
    const container = document.createElement("div");
    container.className = "fastfetch-output";

    const info = document.createElement("pre");
    info.className = "fastfetch-info";

    info.textContent = [
      "rama@putra",
      "-------------------------",
      `OS:          ${navigator.platform || "Unknown"}`,
      `Browser:     ${navigator.userAgent.match(/Chrome|Firefox|Safari|Edge/i)?.[0] || "Unknown"}`,
      `Language:    ${navigator.language}`,
      `Resolution:  ${screen.width}x${screen.height}`,
      `Viewport:    ${window.innerWidth}x${window.innerHeight}`,
      `CPU Cores:   ${navigator.hardwareConcurrency || "Unknown"}`,
      `Memory:      ${navigator.deviceMemory ? navigator.deviceMemory + " GB" : "Unknown"}`,
      "Status:      Online"
    ].join("\n");

    const logo = document.createElement("div");
    logo.className = "fastfetch-logo";

    const image = document.createElement("img");
    image.src = "./assets/windows11.svg";
    image.alt = "Windows 11";

    logo.appendChild(image);
    container.append(info, logo);
    output.appendChild(container);
  }

  const commands = {
    help: () => [
      "AVAILABLE COMMANDS:",
      "",
      "about       Learn about me",
      "whoami      Know who I am",
      "skills      Explore my skills",
      "projects    Explore my projects",
      "experience  View my experience",
      "contact     Contact information",
      "socials     Find me online",
      "fastfetch   Display system information",
      "date        Current date",
      "clear       Clear terminal",
      "help        Show available commands"
    ].join("\n"),

    about: () =>
      "This portfolio brings together my interests in visual design, multimedia production, and development.",

    whoami: () =>
      "A creative mind exploring design, multimedia, and technology.",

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
      "My experience includes creative production and multimedia work.",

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

    clear: () => null
  };

  function executeCommand(raw) {
    const command = raw.trim().toLowerCase();

    if (!command) return;

    addLine(
      `rama@putra:~$ ${raw}`,
      "terminal-command"
    );

    if (command === "clear") {
      output.replaceChildren();
      return;
    }

    if (command === "fastfetch") {
      addFastfetch();
      return;
    }

    if (commands[command]) {
      const result = commands[command]();

      if (result !== null) {
        addLine(result);
      }
    } else {
      addLine(
        `Command not found: ${command}. Type 'help' to see available commands.`,
        "terminal-error"
      );
    }
  }

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();

      const value = input.value.trim();

      if (!value) return;

      history.push(value);
      historyIndex = history.length;

      executeCommand(value);
      input.value = "";
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (historyIndex > 0) {
        historyIndex--;
        input.value = history[historyIndex];
      }
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (historyIndex < history.length - 1) {
        historyIndex++;
        input.value = history[historyIndex];
      } else {
        historyIndex = history.length;
        input.value = "";
      }
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
  });
}


/* =====================================================
   4. INDONESIAN FLAG INTERACTION
===================================================== */

function initIndonesiaFlag() {
  const flag = document.querySelector(".indonesia-flag-text");

  if (!flag) return;

  let timer;

  flag.addEventListener("pointerdown", () => {
    const isMobile = window.matchMedia(
      "(hover: none) and (pointer: coarse)"
    ).matches;

    if (!isMobile) return;

    clearTimeout(timer);

    flag.classList.remove("is-mobile-active");

    void flag.offsetWidth;

    flag.classList.add("is-mobile-active");

    timer = setTimeout(() => {
      flag.classList.remove("is-mobile-active");
    }, 7000);
  });
}


/* =====================================================
   5. LIVE WEATHER — MANADO
===================================================== */

function initWeather() {
  const elements = {
    temp: document.getElementById("weather-temp"),
    condition: document.getElementById("weather-condition"),
    feels: document.getElementById("weather-feels"),
    humidity: document.getElementById("weather-humidity"),
    wind: document.getElementById("weather-wind"),
    cloud: document.getElementById("weather-cloud"),
    icon: document.getElementById("weather-icon"),
    time: document.getElementById("weather-time"),
    sunrise: document.getElementById("sunrise"),
    sunset: document.getElementById("sunset"),
    sun: document.getElementById("sun-object")
  };

  if (!elements.temp && !elements.condition) return;

  const API =
    "https://api.open-meteo.com/v1/forecast" +
    "?latitude=1.4748" +
    "&longitude=124.8421" +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m" +
    "&daily=sunrise,sunset" +
    "&timezone=Asia%2FMakassar" +
    "&forecast_days=1";

  const descriptions = {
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

  function setText(element, value) {
    if (element) element.textContent = value;
  }

  function updateSunPosition(sunrise, sunset) {
    if (!elements.sun) return;

    const now = new Date();

    const currentTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).format(now);

    const toMinutes = (time) => {
      const [hours, minutes] = time.split(":").map(Number);
      return hours * 60 + minutes;
    };

    const current = toMinutes(currentTime);
    const start = toMinutes(sunrise);
    const end = toMinutes(sunset);

    if (current < start || current > end) {
      elements.sun.style.display = "none";
      return;
    }

    elements.sun.style.display = "block";

    const progress = (current - start) / (end - start);

    const x = 7.5 + progress * 85;
    const y = 65 - Math.sin(progress * Math.PI) * 55;

    elements.sun.style.left = `${x}%`;
    elements.sun.style.top = `${y}px`;
  }

  let latestSunrise = null;
  let latestSunset = null;

  async function updateWeather() {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Weather API unavailable");
      }

      const data = await response.json();

      const current = data.current;
      const daily = data.daily;

      setText(
        elements.temp,
        `${Math.round(current.temperature_2m)}°`
      );

      setText(
        elements.condition,
        descriptions[current.weather_code] || "Unknown"
      );

      setText(
        elements.feels,
        `Feels like ${Math.round(current.apparent_temperature)}°`
      );

      setText(
        elements.humidity,
        `${current.relative_humidity_2m}%`
      );

      setText(
        elements.wind,
        `${current.wind_speed_10m} km/h`
      );

      setText(
        elements.cloud,
        `${current.cloud_cover}%`
      );

      setText(
        elements.icon,
        current.is_day
          ? current.weather_code === 0 ? "☀" : "🌤"
          : "🌙"
      );

      latestSunrise = daily.sunrise[0].split("T")[1];
      latestSunset = daily.sunset[0].split("T")[1];

      setText(elements.sunrise, `Sunrise ${latestSunrise}`);
      setText(elements.sunset, `Sunset ${latestSunset}`);

      setText(
        elements.time,
        "Updated " +
        new Date().toLocaleTimeString("id-ID", {
          timeZone: "Asia/Makassar",
          hour: "2-digit",
          minute: "2-digit"
        }) +
        " WITA"
      );

      updateSunPosition(latestSunrise, latestSunset);

    } catch (error) {
      console.error("Weather error:", error);

      setText(
        elements.condition,
        "Weather temporarily unavailable"
      );
    }
  }

  updateWeather();

  setInterval(updateWeather, 10 * 60 * 1000);

  setInterval(() => {
    if (latestSunrise && latestSunset) {
      updateSunPosition(latestSunrise, latestSunset);
    }
  }, 60 * 1000);
}


/* =====================================================
   6. TECH STACK — STATIC LOGOS
===================================================== */

function initTechStack() {
  const cards = document.querySelectorAll(
    ".tech-card[data-tech]"
  );

  cards.forEach((card) => {
    card.classList.remove("is-active", "active", "selected");

    card.removeAttribute("aria-selected");

    card.style.cursor = "default";

    card.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
  });

  const popup = document.getElementById("techLab");

  if (popup) {
    popup.hidden = true;
    popup.style.display = "none";
  }

  document.body.classList.remove("tech-popup-open");
}


/* =====================================================
   7. WEBSITE BUILD ANIMATION
===================================================== */

window.startBuildAnimation = async function () {
  if (document.body.classList.contains("building-animation-running")) {
    return;
  }

  document.body.classList.add(
    "building-animation-running",
    "building-website"
  );

  const wait = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const cursor = document.createElement("div");

  cursor.className = "build-cursor";
  cursor.style.left = "50%";
  cursor.style.top = "0px";

  document.body.appendChild(cursor);

  const sections = [
    ...document.querySelectorAll("section, .section")
  ];

  const selectors = [
    "h1",
    "h2",
    "h3",
    "p",
    "img",
    "a",
    "button",
    "li",
    ".project-card",
    ".weather-card",
    ".terminal-window",
    ".tech-card",
    ".tech-grid",
    ".tech-category-head",
    ".tech-category-label"
  ].join(",");

  const allItems = [];

  const navbar = document.querySelector(".navbar");

  if (navbar) {
    navbar.classList.remove("reveal", "visible");
    navbar.classList.add("build-item");

    allItems.push(navbar);
  }

  sections.forEach((section) => {
    const candidates = [
      ...section.querySelectorAll(selectors)
    ].filter((item) => {
      return !item.closest("#techLab");
    });

    const items = candidates.filter((item) => {
      return !candidates.some((other) => {
        return other !== item && other.contains(item);
      });
    });

    (items.length ? items : [section]).forEach((item) => {
      item.classList.remove("reveal", "visible", "built");

      item.style.transition = "";
      item.style.opacity = "";
      item.style.transform = "";

      item.classList.add("build-item");

      allItems.push(item);
    });
  });

  await wait(300);

  document.body.classList.remove("build-starting");

  cursor.classList.add("active");

  for (const item of allItems) {
    if (!item.isConnected) continue;

    const rect = item.getBoundingClientRect();

    if (
      rect.bottom > window.innerHeight * 0.8 ||
      rect.top < 0
    ) {
      window.scrollTo({
        top:
          window.scrollY +
          rect.top -
          window.innerHeight * 0.35,
        behavior: "smooth"
      });

      await wait(450);
    }

    const newRect = item.getBoundingClientRect();

    cursor.animate(
      [
        {
          left: cursor.style.left || "50%",
          top: cursor.style.top || "50%"
        },
        {
          left: `${newRect.left + newRect.width / 2}px`,
          top: `${newRect.top + newRect.height / 2}px`
        }
      ],
      {
        duration: 450,
        fill: "forwards",
        easing: "ease-in-out"
      }
    );

    cursor.style.left =
      `${newRect.left + newRect.width / 2}px`;

    cursor.style.top =
      `${newRect.top + newRect.height / 2}px`;

    await wait(180);

    item.classList.add("built");

    await wait(130);
  }

  cursor.classList.remove("active");

  await wait(400);

  cursor.remove();

  document.body.classList.remove(
    "building-website",
    "building-animation-running"
  );

  document.querySelectorAll(".build-item").forEach((item) => {
    item.classList.remove("build-item", "built");
  });

  console.log("Build animation completed.");
};


/* =====================================================
   8. WEBSITE INTRO CONTROLLER
===================================================== */

function initIntro() {
  const intro = document.getElementById("introScreen");
  const yesButton = document.getElementById("introYes");
  const noButton = document.getElementById("introNo");

  if (!intro || !yesButton || !noButton) return;

  const wait = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  let selected = false;

  yesButton.addEventListener("click", async () => {
    if (selected) return;

    selected = true;

    document.body.classList.add(
      "intro-yes",
      "build-starting",
      "building-website"
    );

    document.body.classList.remove("intro-no");

    const categoryHead = document.querySelector(
      ".tech-category-head"
    );

    if (categoryHead) {
      categoryHead.style.setProperty(
        "display",
        "none",
        "important"
      );
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant"
    });

    yesButton.disabled = true;
    noButton.disabled = true;

    intro.classList.add("is-skipping");

    await wait(3500);

    intro.classList.add("is-hidden");

    await wait(850);

    intro.remove();

    if (categoryHead) {
      categoryHead.style.removeProperty("display");
    }

    if (typeof window.startBuildAnimation === "function") {
      await window.startBuildAnimation();
    }
  });

  noButton.addEventListener("click", async () => {
    if (selected) return;

    selected = true;

    document.body.classList.add("intro-no");
    document.body.classList.remove(
      "intro-yes",
      "build-starting",
      "building-website"
    );

    yesButton.disabled = true;
    noButton.disabled = true;

    intro.classList.add("is-skipping");

    await wait(3500);

    intro.classList.add("is-hidden");

    await wait(850);

    intro.remove();

    // Tampilkan halaman tanpa build animation.
    // Scroll reveal tetap aktif.
    document.querySelectorAll(".reveal").forEach((element) => {
      element.classList.remove("visible");
    });

    // Reveal observer dibuat ulang agar elemen
    // yang belum terlihat tetap dianimasikan.
    initReveal();
  });
}
