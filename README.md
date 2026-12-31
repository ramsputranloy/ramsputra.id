# Rama Putra — Interactive Digital Experience

An interactive personal website presenting Rama Putra’s work, technical interests, creative background, 3D experiments, and AI Twin experience.

## Highlights

- Interactive Three.js/WebGL hero section.
- Profile, projects, work experience, education, and contact details.
- AI Twin page at `/ai-twin` with a 3D robot and chat interface.
- Interactive terminal and AI-assisted responses.
- Interactive 3D Bedroom environment.
- Tools & Technologies with code examples and copy actions.
- Autograph video, weather panel, tilt cards, modals, speech bubbles, sound effects, and responsive layouts.

## Technology Stack

HTML5 · CSS3 · JavaScript · TypeScript · React 19 · Vite · Three.js · WebGL · Framer Motion · Google Gemini API · Git · GitHub · Vercel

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
