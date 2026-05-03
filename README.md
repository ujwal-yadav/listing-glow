# ListingGlow

Turn rough product photos into clean, professional listing images — entirely in your browser. Upload a photo, remove the background with AI, choose a studio backdrop, adjust layout, and export a polished PNG ready for your store.

## Features

- AI-powered background removal running fully client-side
- 5 professional background styles: pure white, light gray, soft gradient, warm beige, dark premium
- Layout controls for product size, padding, shadow, and aspect ratio (1:1, 4:5, 16:9)
- High-resolution PNG export via HTML Canvas
- No server required — all processing happens in the browser, no images leave your device
- Mobile responsive

## Getting Started

1. **Clone the repo**
   ```bash
   git clone https://github.com/ujwal-yadav/listing-glow.git
   cd listing-glow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Then add your [Hugging Face](https://huggingface.co/settings/tokens) token to `.env.local`.

4. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

## Tech Stack

- **Framework** — React 19 + Vite
- **Language** — TypeScript
- **Background Removal** — @imgly/background-removal (client-side ML)
- **Styling** — Tailwind CSS v4
- **Export** — HTML Canvas API
