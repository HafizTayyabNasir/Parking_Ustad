# Parking Ustad (Next.js)

3D car parking and Tokyo Free Roam WebGL game built with Next.js (App Router), TypeScript, and Three.js.

## Features

- 8 playable cars (Pakistani street/family sedans & SUV, Chinese crossover & EV, Japanese hybrid, kei car, and 4x4 pickup) with customizable paint colours
- 9 parking levels across Day, Sunset, Night, and Tokyo locations
- Tokyo Free Roam open-world mode with drifting, traffic, coins, and time-of-day switching
- Chase, top-down, and first-person cockpit views with steering wheel, digital cluster, park-assist screen, and rear camera
- Full desktop keyboard controls and mobile touch steering wheel & pedals

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

```bash
npm run build
npm start
```

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket, or run `npx vercel` from the project root.
2. Vercel will automatically detect Next.js (`vercel.json` is included for framework configuration and vendor asset caching).
3. Deploy with zero additional environment variables required.
