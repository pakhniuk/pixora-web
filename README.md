# Pixora for Web

**Keep the best shot. Clear the rest.** Drop a folder of photos: Pixora groups near-duplicates, suggests the best shot in each group and helps you clear the rest, entirely in your browser. No photo is ever uploaded.

Pixora started as a native iOS app (SwiftUI, PhotoKit, Vision). This repository is the web version, built in public.

## Library

Open **Open Pixora**, then select a folder or individual photos. The browser scans the selection
locally and groups near-duplicates. The suggested photo uses a rough sharpness and exposure score.
After the scan, the dashboard estimates the space available across similar groups, dark photos and
screenshots. The web scan estimates darkness from exposure and identifies screenshots by filename.
Compare shots in a modal or keep the suggestion. Review the extras in **Ready to clear**.

- Photos and filenames stay in the browser. Image support depends on the browser’s decoder.
- Scans, previews and picks are kept in memory for the current session.
- Ready to clear records your choices. Your original files stay in their folders.

Pixora for Web uses React, TypeScript, Vite and a Web Worker. The included sample demo runs separately
from your library.

## Design

The site follows Pixora Studio, the iOS app's design system: the colours of
`ios/Pixora/StudioStyle.swift`, the PIXORA tile wordmark, the system font, 18 pt cards and no shadows.
Sage marks a suggestion, amber marks Ready to clear and red is used only for Delete. The scan picture
(`src/components/scan-timeline.ts`) is the iOS `ScanTileGrid` with the same timing. The iPhone
screens in `public/iphone/` are crops of the app's marketing frames.

`public/og.png` is the link preview. Regenerate it after a design change with `npm run og-image`.
On Vercel its URL becomes absolute automatically; elsewhere set `SITE_URL` for the build.

## Development

```sh
npm ci
npm run dev          # http://127.0.0.1:5173
npm run lint
npm run format:check
npm run build
npm run test:e2e     # Playwright: behaviour and axe accessibility checks, desktop and mobile, light and dark, and the scan timeline
```

## License

[MIT](LICENSE)
