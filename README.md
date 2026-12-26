# Rama Putra — Interactive 3D Portfolio

Portfolio personal interaktif milik Rama Putra yang menggabungkan profil, karya, pengalaman, teknologi, ruang 3D, dan AI Twin.

## Fitur

- Hero interaktif berbasis Three.js/WebGL.
- Profil, proyek, pengalaman kerja, pendidikan, dan kontak.
- Halaman AI Twin di `/ai-twin` dengan robot 3D dan chat.
- Terminal `ramsss@ai`; pertanyaan portfolio dijawab lokal dan pertanyaan umum diteruskan ke Gemini melalui backend.
- Interactive 3D Bedroom yang dapat dieksplorasi.
- Tools & Technologies dengan kartu contoh kode, copy, dan See more.
- Autograph video, weather panel, tilt card, modal, speech bubble, efek suara, dan responsive layout.

## Teknologi

HTML5 · CSS3 · JavaScript · React 19 · Vite · Three.js · WebGL · Framer Motion · Express.js · Google Gemini API · Git · GitHub · Vercel

## Struktur proyek

```text
Website utama/
├── src/
│   ├── components/          Komponen React, UI, robot, terminal, dan 3D
│   ├── data/                Data portfolio dan contoh kode teknologi
│   ├── App.jsx              Layout utama portfolio
│   ├── AITwinPage.jsx       Halaman AI Twin
│   ├── main.jsx             Entry point React
│   └── portfolio.css        Styling utama dan responsive layout
├── assets/                  Gambar, ikon, font, dan video autograph
├── public/                  File statis
├── backend/                 Backend Express lokal (repo terpisah)
├── vercel.json              Rewrite SPA untuk route `/ai-twin`
└── package.json             Dependency dan script frontend
```

## Menjalankan frontend

Persyaratan: Node.js 18+ dan npm.

```bash
npm install
npm run dev
```

Build production:

```bash
npm run build
npm run preview
```

## Menjalankan backend AI lokal

```bash
cd backend
npm install
npm start
```

Buat `backend/.env`:

```env
GEMINI_API_KEY=isi_api_key_gemini_anda
PORT=3000
```

Jangan commit `.env` atau `node_modules`; pastikan keduanya ada di `.gitignore`.

## Deployment

Frontend dan backend dideploy sebagai project/repository terpisah di Vercel.

Frontend:

```text
Build command: npm run build
Output directory: dist
```

Untuk backend, tambahkan `GEMINI_API_KEY` di Vercel → Project Settings → Environment Variables. Jangan menaruh API key di source code atau frontend.

## Git workflow

```bash
git add .
git commit -m "Update portfolio website"
git push origin main
```

## File penting untuk kustomisasi

- `src/data/portfolioData.js` — profil, proyek, pengalaman, dan teknologi.
- `src/data/techCodeExamples.js` — contoh kode kartu teknologi.
- `src/portfolio.css` — layout, warna, animasi, dan responsive rules.
- `src/components/CeramicRobot.jsx` — model dan interaksi robot.
- `src/AITwinPage.jsx` dan `src/components/AITwinPanel.*` — halaman AI Twin.
- `src/components/WeatherAndTerminal.jsx` — terminal dan integrasi chat.

## Catatan

Website menggunakan WebGL, animasi, gambar besar, dan video autograph. Gunakan aset terkompresi dan uji pada perangkat mobile sebelum deployment. Pastikan semua aset pihak ketiga digunakan sesuai lisensinya.
