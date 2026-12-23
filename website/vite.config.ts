import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";

// Base path strategy (required by the GitHub Pages deployment contract):
// - Local dev and custom hosts default to "/".
// - CI injects VITE_BASE (see .github/workflows/deploy-pages.yml):
//     env: VITE_BASE: /${{ github.event.repository.name }}/
// so assets and the router resolve under https://<user>.github.io/<repo>/.
const base = process.env.VITE_BASE ?? "/";

export default defineConfig({
  base,
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    // Keep the bundle lean; three.js is the heavy part and code-splits away
    // from the reading experience.
    chunkSizeWarningLimit: 1600,
  },
});
