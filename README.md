# Rama Putra — Interactive Digital Experience

<div align="center">

  <img src="./assets/ui-web.png" alt="Website interface preview in Light and Dark themes" width="720" style="border-radius: 24px;" />

  <h3>Creative technology, visual design, and interactive web experiences.</h3>

  <p>
    <a href="https://www.ramaputraa.my.id"><img src="https://img.shields.io/badge/Live%20Experience-Visit%20Website-111111?style=for-the-badge&logo=vercel&logoColor=white" alt="Visit live website" /></a>
    <a href="https://github.com/ramsputranloy"><img src="https://img.shields.io/badge/GitHub-Source%20Code-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub source code" /></a>
  </p>

</div>

An interactive personal website presenting Rama Putra’s work, technical interests, creative background, 3D experiments, and AI Twin experience.

## Preview

Explore the live website to experience the animated interface, interactive robot, AI Twin, WebGL visuals, responsive layouts, and 3D room:

<div align="center">

  <a href="https://www.ramaputraa.my.id">
    <img src="https://img.shields.io/badge/OPEN%20THE%20LIVE%20EXPERIENCE-→-f2f2f2?style=for-the-badge&labelColor=1c1c1c" alt="Open the live experience" />
  </a>

</div>

## Highlights

- Interactive Three.js/WebGL hero section.
- Profile, projects, work experience, education, and contact details.
- AI Twin page at `/ai-twin` with a 3D robot and chat interface.
- Interactive terminal and AI-assisted responses.
- Interactive 3D Bedroom environment.
- Tools & Technologies with code examples and copy actions.
- Autograph video, weather panel, tilt cards, modals, speech bubbles, sound effects, and responsive layouts.

## Technology Stack

<div align="center">

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
![WebGL](https://img.shields.io/badge/WebGL-990000?style=for-the-badge&logo=webgl&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-ffffff?style=for-the-badge&logo=express&logoColor=000000)
![Gemini](https://img.shields.io/badge/Gemini%20API-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

## Project Structure

```text
Website utama/
├── src/
│   ├── components/          React, UI, robot, terminal, and 3D components
│   ├── data/                Website content and code examples
│   ├── App.jsx              Main application layout
│   ├── AITwinPage.jsx       AI Twin page
│   ├── main.jsx             Entry point React
│   └── portfolio.css        Main styles and responsive layout
├── assets/                  Images, icons, fonts, and autograph video
├── public/                  Static files
├── vercel.json              SPA rewrite for `/ai-twin`
└── package.json             Frontend dependencies and scripts
```

## Run Locally

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Deployment

Deploy the frontend on Vercel with:

```text
Build command: npm run build
Output directory: dist
```

Configure private environment variables through the hosting provider’s project settings. Never expose API keys in client-side source code.

## Git Workflow

```bash
git add .
git commit -m "Update interactive experience"
git push origin main
```

## Customization

- `src/data/portfolioData.js` — profile, projects, experience, and technologies.
- `src/data/techCodeExamples.js` — code examples for the technology viewer.
- `src/portfolio.css` — layout, colors, animations, and responsive rules.
- `src/components/CeramicRobot.jsx` — robot model and interactions.
- `src/AITwinPage.jsx` and `src/components/AITwinPanel.*` — AI Twin page components.
- `src/components/WeatherAndTerminal.jsx` — terminal and chat interface.

## Notes

This website uses WebGL, animations, large images, and video assets. Compress media, test mobile layouts, and review third-party licenses before publishing.
