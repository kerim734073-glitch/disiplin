import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const APP_VERSION = "1.0.0";

function swVersionPlugin() {
  return {
    name: "sw-version",
    closeBundle() {
      const swPath = resolve("dist/sw.js");
      try {
        const src = readFileSync(swPath, "utf8");
        const assets = readdirSync(resolve("dist/assets")).map((f) => "/disiplin/assets/" + f);
        const injected = src
          .replaceAll("__APP_VERSION__", APP_VERSION)
          .replace("/* __PRECACHE_ASSETS__ */", assets.map((a) => JSON.stringify(a) + ",").join("\n  "));
        writeFileSync(swPath, injected);
      } catch {
        /* preview/dev */
      }
    },
  };
}

export default defineConfig({
  base: "/disiplin/",
  plugins: [react(), swVersionPlugin()],
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
  },
});
