// @ts-check
import { defineConfig, envField } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://setherik.com',
  trailingSlash: 'ignore',
  // Static site; only src/pages/api/inquire.ts runs on the server (Vercel function).
  adapter: vercel(),
  env: {
    schema: {
      // Set in Vercel → Project → Environment Variables. Never commit values.
      RESEND_API_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      // The verified sending address, e.g. "Seth Erik <inquiries@send.setherik.com>".
      INQUIRY_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Where inquiries go. Defaults to hello@setherik.com.
      INQUIRY_TO: envField.string({ context: 'server', access: 'secret', optional: true }),
      // Optional GA4 measurement ID override. Unset: production builds use the Production
      // property and Vercel previews the Development one (src/components/GoogleAnalytics.astro).
      PUBLIC_GA_MEASUREMENT_ID: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
});
