
// Reveal elements when they enter the viewport

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.12
});

document.querySelectorAll(".reveal").forEach(element => {
  observer.observe(element);
});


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

    clear: () => null
  };

  function addTerminalLine(text, className = "terminal-response") {
    const line = document.createElement("p");
    line.className = className;
    line.textContent = text;
    terminalOutput.appendChild(line);
  }

  function executeCommand(rawCommand) {
    const command = rawCommand.trim().toLowerCase();

    if (!command) return;

    addTerminalLine(
      "rama@portfolio:~$ " + rawCommand,
      "terminal-command"
    );

    if (command === "clear") {
      terminalOutput.replaceChildren();
      return;
    }

    if (commands[command]) {
      const result = commands[command]();

      if (result !== null) {
        addTerminalLine(result);
      }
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

document.addEventListener("DOMContentLoaded", async () => {

  // Jalankan hanya sekali dalam satu sesi
 
  const wait = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

  // Buat kursor animasi
  const cursor = document.createElement("div");
  cursor.className = "build-cursor";
  document.body.appendChild(cursor);

  function moveCursor(element) {
    const rect = element.getBoundingClientRect();

    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    cursor.animate(
      [
        {
          left: cursor.style.left || "50%",
          top: cursor.style.top || "50%"
        },
        {
          left: `${x}px`,
          top: `${y}px`
        }
      ],
      {
        duration: 450,
        fill: "forwards",
        easing: "ease-in-out"
      }
    );

    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
  }

  // Ambil seluruh bagian website
  const sections = [...document.querySelectorAll("section")];

  const selectors = [
    "h1", "h2", "h3",
    "p", "img",
    "a", "button",
    "li",
    ".project-card",
    ".weather-card",
    ".terminal",
    ".tech-item"
  ].join(",");

  // Siapkan elemen untuk dianimasikan
  const allItems = [];

  sections.forEach(section => {
    let items = [...section.querySelectorAll(selectors)];

    // Hindari animasi ganda pada elemen bersarang
    items = items.filter(item =>
      !items.some(other =>
        other !== item && other.contains(item)
      )
    );

    if (!items.length) items = [section];

    items.forEach(item => {
      item.classList.add("build-item");
      allItems.push(item);
    });
  });

  // Mulai dari bagian paling atas
  window.scrollTo(0, 0);

  await wait(700);
  cursor.classList.add("active");

  // Bangun website sambil melakukan auto-scroll
  for (const item of allItems) {

    const rect = item.getBoundingClientRect();

    // Scroll mengikuti elemen yang sedang dibangun
    if (
      rect.bottom > window.innerHeight * 0.8 ||
      rect.top < 0
    ) {
      const targetY =
        window.scrollY +
        rect.top -
        window.innerHeight * 0.35;

      window.scrollTo({
        top: Math.max(0, targetY),
        behavior: "smooth"
      });

      await wait(450);
    }

    // Gerakkan kursor ke elemen
    moveCursor(item);

    await wait(180);

    // Tampilkan elemen
    item.classList.add("built");

    await wait(130);
  }

  // Scroll sampai bagian paling bawah
  window.scrollTo({
    top: document.documentElement.scrollHeight,
    behavior: "smooth"
  });

  await wait(1000);

  // Tunggu 5 detik
  await wait(5000);

  // Kembali ke bagian paling atas
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  await wait(1200);

  // Selesaikan animasi
  cursor.classList.remove("active");

  await wait(400);

  cursor.remove();

});

