import { defineConfig } from "vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

// A static site: the build in dist/ is served as plain files (GitHub Pages).
// VITE_BASE is the path the site lives under, e.g. /hams-al-ayat/ on
// waraq-agency.github.io; use / for a custom domain.
export default defineConfig({
  base: process.env["VITE_BASE"] ?? "/",
  server: { port: 3000 },
  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    tailwindcss(),
    viteReact(),
  ],
});
