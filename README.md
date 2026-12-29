# Vision Board 2027

A simple drag-and-drop editor for making your 2027 vision board, in Portuguese (PT-BR) or English.

- Drop in your photos and fill ready-made photo slots, with frames: polaroid, gold, tape, torn paper and more.
- Add cut-out "magazine" letters, affirmations and text in 11 fonts.
- 54 original stickers, including a 2026–27 trends set (wellness, coquette, travel & dreams, career & money), and several paper-style backgrounds.
- Six starter templates and four board formats: classic, desktop wallpaper, phone wallpaper and square post.
- Download the board as a high-resolution PNG.
- Share straight to Instagram Stories from a phone: the **Stories** button opens the phone's share sheet with the 1080×1920 image (Instagram → Story). On a computer it downloads the image instead.

## Privacy

Your board is made **in your browser**. There's no account and your photos are never uploaded:

- Your photos and board are saved only in this browser's local storage (IndexedDB).
- Photos are re-encoded when you add them, which removes metadata such as GPS location.
- The app makes no requests to third-party services. Fonts are self-hosted.

### Anonymous usage counts

To know how the site is used, it counts a few things, anonymously:

- **Visits**, with [Vercel Web Analytics](https://vercel.com/docs/analytics/privacy-policy): page views, country and device type. No cookies.
- **Board actions**, with a small counter (`app/api/event/route.ts`): the totals of boards downloaded, boards shared to Stories and templates used, with the board format. Nothing else is sent: no photos, no text, no identifiers. IP addresses are only used, hashed, for rate limiting and are never stored.
- If your browser sends Global Privacy Control or Do Not Track, board actions aren't counted.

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

Optional usage numbers:

- **Visits:** in the Vercel project, open **Analytics** and click **Enable**.
- **Board counts:** in the Vercel project, open **Storage**, add **Upstash for Redis** (free plan) and connect it to the project, then redeploy. The counter reads `KV_REST_API_URL`/`KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`) and does nothing until they're set. Totals are in the hash `vb:total`, per day in `vb:day:YYYY-MM-DD`; view them in the Upstash data browser.

Security headers (CSP, HSTS, frame protection and others) are configured in `next.config.ts`.

## Security

See [SECURITY.md](SECURITY.md).
