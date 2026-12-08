import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * LinkedIn, X and Slack only read a preview image from an absolute URL. On Vercel the build
 * knows the production domain, so `/og.png` becomes `https://<domain>/og.png`; SITE_URL
 * overrides it for any other host.
 */
function absolutePreviewImage(): Plugin {
  const site =
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined);
  return {
    name: 'absolute-preview-image',
    transformIndexHtml: (html) =>
      site
        ? html.replace('content="/og.png"', `content="${site.replace(/\/$/, '')}/og.png"`)
        : html,
  };
}

export default defineConfig({ plugins: [react(), absolutePreviewImage()] });
