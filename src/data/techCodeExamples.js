export const TECH_CODE_EXAMPLES = {
  "python": [
    "hello.py",
    "Python is a general-purpose language for scripting, automation, and data processing.",
    "def greet(name):\n    return f\"Hello, {name}!\"\n\nprint(greet(\"Rama\"))"
  ],
  "javascript": [
    "hello.js",
    "JavaScript powers interactive behavior and runs in browsers and on Node.js.",
    "const names = [\"Rama\", \"Putra\"];\n\nconst greetings = names.map((name) => {\n  return `Hello, ${name}!`;\n});\n\nconsole.log(greetings);"
  ],
  "typescript": [
    "greet.ts",
    "TypeScript adds static types to JavaScript for safer, more maintainable applications.",
    "type Developer = { name: string; role: string };\n\nconst rama: Developer = {\n  name: \\\"Rama Putra\\\",\n  role: \\\"Website Engineer\\\"\n};\n\nconsole.log(`${rama.name} — ${rama.role}`);"
  ],
  "html": [
    "index.html",
    "HTML defines the structure and meaning of web content.",
    "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <title>My portfolio</title>\n  </head>\n  <body>\n    <h1>Rama Putra</h1>\n    <p>Welcome to my portfolio.</p>\n  </body>\n</html>"
  ],
  "css": [
    "style.css",
    "CSS controls the layout, colors, and presentation of web pages.",
    ".card {\n  display: grid;\n  gap: 1rem;\n  padding: 1.5rem;\n  border-radius: 16px;\n  background: #181b24;\n  color: white;\n}"
  ],
  "react": [
    "Like.jsx",
    "React builds reusable interfaces with components and state.",
    "import { useState } from \"react\";\n\nexport function Like() {\n  const [liked, setLiked] = useState(false);\n\n  return (\n    <button onClick={() => setLiked(!liked)}>\n      {liked ? \"♥ Liked\" : \"♡ Like\"}\n    </button>\n  );\n}"
  ],
  "threejs": [
    "scene.js",
    "Three.js renders interactive 3D scenes in the browser.",
    "import * as THREE from \"three\";\n\nconst scene = new THREE.Scene();\nconst geometry = new THREE.BoxGeometry(1, 1, 1);\nconst material = new THREE.MeshStandardMaterial({\n  color: 0x60a5fa\n});\nconst cube = new THREE.Mesh(geometry, material);\nscene.add(cube);"
  ],
  "nodejs": [
    "server.js",
    "Node.js runs JavaScript outside the browser, including server applications.",
    "import { createServer } from \"node:http\";\n\nconst server = createServer((req, res) => {\n  res.writeHead(200, { \"Content-Type\": \"text/plain\" });\n  res.end(\"Hello from Node.js\");\n});\n\nserver.listen(3000);"
  ],
  "vite": [
    "vite.config.js",
    "Vite provides a fast development server and production builds.",
    "import { defineConfig } from \"vite\";\nimport react from \"@vitejs/plugin-react\";\n\nexport default defineConfig({\n  plugins: [react()],\n  server: {\n    port: 5173\n  }\n});"
  ],
  "tailwind": [
    "Card.jsx",
    "Tailwind CSS provides utility classes for styling interfaces.",
    "export function Card() {\n  return (\n    <article className=\"rounded-xl bg-slate-900 p-6\">\n      <h2 className=\"text-xl font-bold text-white\">\n        Portfolio\n      </h2>\n    </article>\n  );\n}"
  ],
  "express": [
    "server.js",
    "Express.js handles HTTP routes and middleware on Node.js.",
    "import express from \"express\";\n\nconst app = express();\napp.use(express.json());\n\napp.get(\"/hello\", (req, res) => {\n  res.json({ message: \"Hello from Express\" });\n});\n\napp.listen(3000);"
  ],
  "gemini": [
    "gemini.js",
    "The Gemini API generates model responses through Google's SDK. Run this example on the server with an API key in the environment.",
    "import { GoogleGenAI } from \"@google/genai\";\n\nconst ai = new GoogleGenAI({\n  apiKey: process.env.GEMINI_API_KEY\n});\n\nconst result = await ai.models.generateContent({\n  model: \"gemini-3.5-flash-lite\",\n  contents: \"Hello, how are you?\"\n});\n\nconsole.log(result.text);"
  ],
  "git": [
    "terminal.sh",
    "Git tracks changes and organizes work into commits and branches.",
    "git status\ngit add src/App.jsx\ngit commit -m \"Update portfolio\"\ngit log --oneline -5"
  ],
  "github": [
    "terminal.sh",
    "GitHub hosts Git repositories and supports collaboration through pull requests.",
    "git clone https://github.com/user/portfolio.git\ncd portfolio\ngit switch -c feature/robot\ngit add src/App.jsx\ngit commit -m \"Add robot component\"\ngit push -u origin feature/robot"
  ],
  "vercel": [
    "vercel.json",
    "Vercel builds and deploys web projects. This example configures a Vite build.",
    "{\n  \"framework\": \"vite\",\n  \"buildCommand\": \"npm run build\",\n  \"outputDirectory\": \"dist\"\n}"
  ],
  "webgl": [
    "render.js",
    "WebGL uses the GPU to render graphics in a browser canvas.",
    "const canvas = document.querySelector(\"canvas\");\nconst gl = canvas.getContext(\"webgl\");\n\nif (gl) {\n  gl.clearColor(0.05, 0.08, 0.15, 1);\n  gl.clear(gl.COLOR_BUFFER_BIT);\n}"
  ]
};
