import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import { fileURLToPath, URL } from "node:url"

export default defineConfig({
  plugins: [vue(), vueJsx()],
  resolve: {
    alias: {
      '@canvas-drag/vue': fileURLToPath(new URL('../packages/vue/index.ts', import.meta.url)),
      '@canvas-drag/core': fileURLToPath(new URL('../packages/core/index.ts', import.meta.url)),
      '@canvas-drag/plugins': fileURLToPath(new URL('../packages/plugins/index.ts', import.meta.url)),
    },
  },
  server: {
    port: 8000,
    host: "0.0.0.0",
    headers: {
      "Access-Control-Allow-Origin": "*",
    },
  },
});
