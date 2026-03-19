import { defineConfig } from "vite";
import dyadComponentTagger from "@dyad-sh/react-vite-component-tagger";
import react from "@vitejs/plugin-react-swc";
import path from "path";

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    // 👇 O "as true" força o TypeScript a aceitar a configuração
    allowedHosts: true as true,
  },
  plugins: [dyadComponentTagger(), react(), cloudflare()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));