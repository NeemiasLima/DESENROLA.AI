import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/** Segunda via dos modelos em texto, para hospedagens que não servem .glb. */
const segundaVia = (): Plugin => ({
  name: "modelos-em-texto",
  apply: "build",
  closeBundle() {
    for (const f of readdirSync("dist/modelos").filter((x) => x.endsWith(".glb")))
      writeFileSync(`dist/modelos/${f.replace(".glb", ".json")}`, JSON.stringify({ glb: readFileSync(`dist/modelos/${f}`).toString("base64") }));
  },
});

export default defineConfig({
  base: "./",
  plugins: [react(), segundaVia()],
  build: { target: "es2022", assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
