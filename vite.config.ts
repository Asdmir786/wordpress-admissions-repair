import { defineConfig } from "vite";
export default defineConfig({
  base: "/build/",
  publicDir: false,
  build: {
    outDir: "modern/public/build",
    emptyOutDir: true,
    manifest: "manifest.json",
    rolldownOptions: { input: "ui/main.tsx" },
  },
});
