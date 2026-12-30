import wajahImg from "../../assets/wajah.jpeg";
import schoolProjectImg from "../../assets/School 2.png";
import olsProjectImg from "../../assets/OLS 2.png";
import alphacastLogoImg from "../../assets/alphacast.id.png.png";
import cameraMasterImg from "../../assets/Camera Master.jpeg";
import cameraGimbalImg from "../../assets/Camera Gimbal.jpeg";
import autographVideo from "../../assets/autograph.mp4";
import autographIcon from "../../assets/autograph.png";
import windows11Svg from "../../assets/windows11.svg";

import pythonIcon from "../../assets/Python.svg";
import jsIcon from "../../assets/javascript-1.svg";
import typescriptIcon from "../../assets/TypeScript.svg";
import htmlIcon from "../../assets/html-1.svg";
import cssIcon from "../../assets/css-3.svg";
import reactIcon from "../../assets/React.svg";
import threeIcon from "../../assets/ThreeJS.png";
import nodeIcon from "../../assets/NodeJS.svg";
import viteIcon from "../../assets/vite.svg";
import tailwindIcon from "../../assets/Tailwind.svg";
import expressIcon from "../../assets/expressjs.svg";
import geminiIcon from "../../assets/gemini.svg";
import gitIcon from "../../assets/git.svg";
import githubIcon from "../../assets/github.svg";
import vercelIcon from "../../assets/vercel.svg";
import webglIcon from "../../assets/webgl.svg";

export const ASSETS = {
  wajah: wajahImg,
  schoolProject: schoolProjectImg,
  olsProject: olsProjectImg,
  alphacastLogo: alphacastLogoImg,
  cameraMaster: cameraMasterImg,
  cameraGimbal: cameraGimbalImg,
  autographVideo,
  autographIcon,
  windows11: windows11Svg,
};

export const SHADER_THEMES = [
  { id: "blue", label: "Electric Blue", color: "#3b82f6", accent: "#60a5fa", bg: "#120f17" },
  { id: "violet", label: "Cyber Violet", color: "#a855f7", accent: "#c084fc", bg: "#120f17" },
  { id: "emerald", label: "Matrix Mint", color: "#10b981", accent: "#34d399", bg: "#0d1514" },
  { id: "amber", label: "Solar Amber", color: "#f59e0b", accent: "#fbbf24", bg: "#16110d" },
];

export const HERO_INFO = {
  specializations: [
    "Visual Design.",
    "Digital Media.",
    "Creative Production.",
    "Website Engineering.",
    "Broadcasting, & Multimedia Support.",
  ],
  currently: [
    "Student & Freelancer.",
    "Learning & Creating.",
    "Coding & Development.",
    "Designing & Editing.",
  ],
};

export const PROJECTS = [
  {
    id: "school-website",
    number: "01 / WEBSITE",
    title: "School project website",
    subtitle: "School project · HTML, CSS & JavaScript",
    description:
      "A responsive school portfolio project built from scratch with clean editorial layout, interactive navigation, and smooth visual presentation.",
    image: schoolProjectImg,
    url: "https://projectportofoliosos.netlify.app",
    tags: ["HTML5", "CSS3", "JavaScript", "Responsive"],
  },
  {
    id: "outline-studio",
    number: "02 / WEB CONCEPT",
    title: "Outline Studio",
    subtitle: "Introduction · Web development",
    description:
      "A modern digital studio web concept showcasing bold typography, spatial rhythm, and interactive agency-grade layout engineering.",
    image: olsProjectImg,
    url: "https://outlinestudioportofolio.netlify.app",
    tags: ["Web Concept", "UI Design", "Frontend", "Animation"],
  },
];

export const EXPERIENCE = {
  company: "alphacast.id",
  role: "Camera Operator (Master and Gimbal)",
  logo: alphacastLogoImg,
  headline: "More than just capturing moments.",
  description:
    "An opportunity to explore visual production through hands-on camera operation and creative collaboration. Beyond operating the camera, the experience taught me the importance of timing, teamwork, and attention to detail in bringing creative ideas to life.",
  responsibilities: [
    "Camera Master Operation",
    "Gimbal Operation",
    "Visual Documentation",
  ],
  learned:
    "Developing camera operation skills, understanding visual composition, and working collaboratively in production. This experience strengthened my ability to adapt to different shooting conditions, communicate creative ideas, and contribute effectively to a production team.",
  photos: [
    {
      src: cameraMasterImg,
      alt: "Camera Master",
      caption: "01 — Camera Master",
      detail: "Main broadcast framing, live focus pulling, and multi-angle coordination.",
    },
    {
      src: cameraGimbalImg,
      alt: "Gimbal Operation",
      caption: "02 — Gimbal Operation",
      detail: "Dynamic stabilized tracking shots for cinematic production flow.",
    },
  ],
  contacts: [
    { label: "Website", value: "alphacast.id", href: "https://alphacast.id" },
    { label: "Instagram", value: "@alphacast.id", href: "https://www.instagram.com/alphacast.id/" },
    { label: "WhatsApp", value: "Contact Us", href: "https://wa.me/6285159556468" },
    { label: "Email", value: "Send an Email", href: "https://mail.google.com/mail/?view=cm&fs=1&to=halo.alphacast@gmail.com" },
  ],
};

export const TECH_STACK = [
  { id: "javascript", name: "JavaScript", tag: "INTERACTIVE", icon: jsIcon, color: "#f7df1e" },
  { id: "typescript", name: "TypeScript", tag: "TYPED JS", icon: typescriptIcon, color: "#3178c6" },
  { id: "html", name: "HTML5", tag: "SEMANTIC", icon: htmlIcon, color: "#e34f26" },
  { id: "css", name: "CSS3", tag: "LIVE STYLE", icon: cssIcon, color: "#1572b6" },
  { id: "react", name: "React", tag: "COMPONENTS", icon: reactIcon, color: "#61dafb" },
  { id: "threejs", name: "Three.js", tag: "3D GRAPHICS", icon: threeIcon, color: "#ffffff" },
  { id: "nodejs", name: "Node.js", tag: "RUNTIME", icon: nodeIcon, color: "#68a063" },
  { id: "python", name: "Python", tag: "SCRIPT", icon: pythonIcon, color: "#3776ab" },
  { id: "webgl", name: "WebGL", tag: "GPU RENDERING", icon: webglIcon, color: "#ffffff" },
  { id: "vite", name: "Vite", tag: "BUILD TOOL", icon: viteIcon, color: "#bd34fe" },
  { id: "tailwind", name: "Tailwind CSS", tag: "UTILITY CSS", icon: tailwindIcon, color: "#38bdf8" },
  { id: "express", name: "Express.js", tag: "BACKEND API", icon: expressIcon, color: "#ffffff" },
  { id: "gemini", name: "Google Gemini API", tag: "AI ENGINE", icon: geminiIcon, color: "#8ab4f8" },
  { id: "git", name: "Git", tag: "VERSION CONTROL", icon: gitIcon, color: "#f05032" },
  { id: "github", name: "GitHub", tag: "CODE HOSTING", icon: githubIcon, color: "#ffffff" },
  { id: "vercel", name: "Vercel", tag: "DEPLOYMENT", icon: vercelIcon, color: "#ffffff" },
];

export const PERSONAL_CONTACTS = [
  {
    label: "Gmail",
    action: "e-Mail Me",
    value: "ramaputramelody71@gmail.com",
    href: "https://mail.google.com/mail/?view=cm&fs=1&to=ramaputramelody71@gmail.com",
  },
  {
    label: "WhatsApp",
    action: "Contact Me",
    value: "+62 853-9892-0043",
    href: "https://wa.me/6285398920043",
  },
  {
    label: "Instagram",
    action: "DM Me",
    value: "@striaputrangngloy",
    href: "https://instagram.com/striaputrangngloy",
  },
];

export const SOCIAL_LINKS = [
  { label: "Instagram", iconClass: "fa-brands fa-instagram", href: "https://instagram.com/striaputrangngloy" },
  { label: "WhatsApp", iconClass: "fa-brands fa-whatsapp", href: "https://wa.me/6285398920043" },
  { label: "GitHub", iconClass: "fa-brands fa-github", href: "https://github.com/ramsputranloy" },
  { label: "Email", iconClass: "fa-solid fa-envelope", href: "https://mail.google.com/mail/?view=cm&fs=1&to=ramaputramelody71@gmail.com" },
];
