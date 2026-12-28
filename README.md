# Vision Board 2027

A simple drag-and-drop editor for making your 2027 vision board, in Portuguese (PT-BR) or English.

- Drop in your photos and fill ready-made photo slots, with frames: polaroid, gold, tape, torn paper and more.
- Add cut-out "magazine" letters, affirmations and text in 11 fonts.
- 54 original stickers, including a 2026–27 trends set (wellness, coquette, travel & dreams, career & money), and several paper-style backgrounds.
- Six starter templates and four board formats: classic, desktop wallpaper, phone wallpaper and square post.
- Download the board as a high-resolution PNG.
- Share straight to Instagram Stories from a phone: the **Stories** button opens the phone's share sheet with the 1080×1920 image (Instagram → Story). On a computer it downloads the image instead.

## Privacy

Everything happens **in your browser**. There's no account, no server and no upload:

- Your photos and board are saved only in this browser's local storage (IndexedDB).
- Photos are re-encoded when you add them, which removes metadata such as GPS location.
- The app makes no requests to third-party services. Fonts are self-hosted.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

Requires Node.js 22 or newer.

Stack: Next.js (App Router), React, [Konva](https://konvajs.org/) / react-konva for the canvas, zustand for state, idb-keyval for persistence, and Tailwind CSS.

## Deploy

The project is set up for [Vercel](https://vercel.com):

1. Import this repository at <https://vercel.com/new>.
2. Keep the defaults: Next.js is detected automatically, and no environment variables are needed.
3. Every push to `main` deploys to production, and pull requests get preview URLs.

Security headers (CSP, HSTS, frame protection and others) are configured in `next.config.ts`.

## Security

See [SECURITY.md](SECURITY.md).
