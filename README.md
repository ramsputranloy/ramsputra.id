# Rama Putra — Interactive 3D Portfolio

An interactive personal portfolio website for Rama Putra, built to present development skills, projects, experience, contact information, and creative experiments in a modern 3D interface.

The site combines a dark cinematic visual style with responsive layouts, smooth reveal animations, interactive cards, WebGL scenes, and lightweight interface effects.

## Highlights

- Interactive 3D hero object with drag-to-orbit and morph interactions.
- Interactive 3D room experience.
- Development and technology showcase sections.
- Project, experience, education, and contact sections.
- Interactive weather and terminal interface.
- 3D tilt cards and magnetic-style interactions.
- Text scramble and scroll reveal effects.
- Responsive layouts for desktop, tablet, and mobile.
- Video-based atmospheric background.
- Reduced-motion support for accessibility.

## Tech stack

- React 19
- Vite
- Three.js
- Framer Motion
- JavaScript and CSS
- HTML5 video and Canvas APIs

## Getting started

### Requirements

- Node.js 18 or newer
- npm

### Installation

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Vite will show the local URL in the terminal, usually `http://localhost:5173`.

### Production build

```bash
npm run build
npm run preview
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development server with hot reload. |
| `npm run build` | Creates the production build in `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | Runs ESLint across the project. |

## Project structure

```text
src/
├─ components/       Reusable React and 3D components
├─ data/             Portfolio content and configuration
├─ App.jsx           Main application layout and interactions
├─ portfolio.css     Global styling and responsive rules
└─ main.jsx          React application entry point

public/              Static files served without bundling
assets/              Imported media and project assets
dist/                Generated production output
```

## Main components

- `Hero3DCanvas.jsx` — interactive Three.js hero scene.
- `InteractiveRoom3D.jsx` — interactive 3D room experience.
- `TechLabModal.jsx` — 3D technical lab modal.
- `TiltCard.jsx` — reusable pointer-based 3D card tilt.
- `WeatherAndTerminal.jsx` — weather panel and simulated terminal interface.
- `AutographCanvas.jsx` — canvas-based autograph presentation.

## Deployment

The project can be deployed to Vercel, Netlify, or another static hosting provider.

Recommended settings:

```text
Build command: npm run build
Publish directory: dist
```

Use relative asset paths such as `/assets/file-name.ext` so the same build works on localhost and production hosting.

## Performance notes

The portfolio includes WebGL scenes and a video background, so the production bundle can be relatively large. Compress large media, use appropriately sized assets for mobile, simplify WebGL scenes outside the viewport, and test on a mid-range mobile device before deployment.

## Customization

Portfolio text, projects, social links, and technology data are primarily stored in `src/data/portfolioData.js`. Visual design, responsive breakpoints, animations, and layout rules are maintained in `src/portfolio.css`.

## License and assets

This is a personal portfolio project. Ensure that third-party models, sprites, images, video, fonts, and other assets are used according to their individual licenses. Add attribution where required before publishing commercially.
