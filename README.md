# Pixora for Web

**Keep the best shot. Clear the rest.** Drop a folder of photos: Pixora groups near-duplicates, suggests the best shot in each group and helps you clear the rest, entirely in your browser. No photo is ever uploaded.

Pixora started as a native iOS app (SwiftUI, PhotoKit, Vision). This repository is the web version, built in public.

## Status

|                                                 |         |
| ----------------------------------------------- | ------- |
| Landing page                                    | Done    |
| Folder import and a fast thumbnail grid         | Next    |
| On-device similarity and grouping               | Planned |
| Best-shot suggestion: sharpness and exposure    | Planned |
| Review, then clear the rest with a confirmation | Planned |

## Principles

- **Nothing is uploaded.** Photos are read and compared inside the tab. Open DevTools → Network to check.
- **Works offline** once the page and model have loaded.
- **Nothing is removed without a confirmation.**

## Stack

React 19, TypeScript and Vite. Planned for the app: Web Workers, WebGPU with a WebAssembly fallback, image embeddings with transformers.js, IndexedDB and a virtualised grid.

## Development

```sh
npm ci
npm run dev          # http://127.0.0.1:5173
npm run lint
npm run format:check
npm run build
npm run test:e2e     # Playwright: behaviour and axe accessibility checks, desktop and mobile, light and dark
```

## License

[MIT](LICENSE)
