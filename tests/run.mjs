import { build } from "vite";
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

await build({
  configFile: false,
  logLevel: "error",
  build: {
    ssr: "tests/storage.test.ts",
    outDir: "tmp-test",
    emptyOutDir: true,
    rollupOptions: {
      output: { entryFileNames: "storage.test.mjs", format: "es" },
    },
  },
});

const r = spawnSync(process.execPath, ["--test", "tmp-test/storage.test.mjs"], { stdio: "inherit" });
rmSync("tmp-test", { recursive: true, force: true });
process.exit(r.status ?? 1);
