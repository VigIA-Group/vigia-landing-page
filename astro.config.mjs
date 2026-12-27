// @ts-check
import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";

import tailwindcss from "@tailwindcss/vite";

try {
  process.loadEnvFile();
} catch {
  // Sin .env local: en CI las variables llegan del entorno.
}

// Dominio público, sin barra final. Habilita canonical, og:image y sitemap.
const site = process.env.PUBLIC_SITE_URL || undefined;
if (!site) {
  console.warn(
    "[seo] PUBLIC_SITE_URL no está definida: se omiten canonical, og:image y sitemap.",
  );
}

// https://astro.build/config
export default defineConfig({
  site,
  i18n: { defaultLocale: "es", locales: ["es", "en"] },
  integrations: [
    react(),
    ...(site
      ? [
          sitemap({
            i18n: { defaultLocale: "es", locales: { es: "es", en: "en" } },
          }),
        ]
      : []),
  ],

  prefetch: { defaultStrategy: "hover" },

  vite: {
    plugins: [tailwindcss()],
  },
});
