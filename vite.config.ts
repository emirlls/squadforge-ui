/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

/** A production bundle must not silently fall back to localhost or talk to the API over plain HTTP. */
const assertProductionApiUrl = (mode: string) => {
  const apiBaseUrl = loadEnv(mode, process.cwd(), 'VITE_').VITE_API_BASE_URL;
  if (!apiBaseUrl || !apiBaseUrl.startsWith('https://')) {
    throw new Error(
      `VITE_API_BASE_URL must be set to an https:// URL for a production build (got "${apiBaseUrl ?? ''}"). ` +
        'Set it in .env.production or the build environment.',
    );
  }
};

export default defineConfig(({ command, mode }) => {
  if (command === 'build' && mode === 'production') assertProductionApiUrl(mode);

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      // The API allows this origin (App:CorsOrigins) and builds invitation links for it (SquadForge:Links:ClientAppUrl).
      port: 5173,
      strictPort: true,
    },
    preview: {
      port: 5173,
      strictPort: true,
    },
    build: {
      // No error-tracking service consumes source maps yet; publishing them would only expose the source.
      sourcemap: false,
    },
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.{ts,tsx}'],
    },
  };
});
