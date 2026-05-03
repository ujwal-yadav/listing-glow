# Listing Glow

Turn rough product photos into clean, professional listing images — entirely in your browser.

## Features

- **Background Removal** — AI-powered background removal using `@imgly/background-removal`, running fully client-side
- **Studio Backgrounds** — Choose from 5 professional background styles: pure white, light gray, soft gradient, warm beige, dark premium
- **Layout Controls** — Adjust product size, padding, shadow, and output aspect ratio (1:1, 4:5, 16:9)
- **Canvas Export** — Download the final composited image as a high-resolution PNG
- **No Server Required** — All processing happens in the browser. No images leave your device
- **Mobile Responsive** — Works on desktop and mobile screens

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS v4
- `@imgly/background-removal` for client-side background removal
- HTML Canvas API for image compositing and export

## Local Setup

```bash
git clone <repo-url>
cd listing-glow
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push the repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Framework preset: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy

Or use the Vercel CLI:

```bash
npx vercel
```

## Limitations

- Background removal quality depends on image complexity — works best with product photos that have distinct edges
- First background removal takes longer as the ML model downloads (~40MB)
- Large images may be slow to process on low-end devices
- No image enhancement or color correction (yet)

## Roadmap

- Batch processing for multiple images
- Custom background color/image upload
- Image brightness/contrast adjustments
- Watermark overlay
- Save/load presets
- PWA support for offline use
