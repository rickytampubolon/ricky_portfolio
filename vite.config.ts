import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { createServer, defineConfig, type Plugin } from "vite";

const alias = { "@": path.resolve(import.meta.dirname, "client", "src") };

/* After the client build, render the home page to HTML and put it inside
   <div id="root"> of dist/public/index.html, so crawlers that don't run
   JavaScript see the content. Also stamps today's date into sitemap.xml. */
function prerenderHome(): Plugin {
  let outDir = "";
  let root = "";
  return {
    name: "prerender-home",
    apply: "build",
    configResolved(c) {
      outDir = c.build.outDir;
      root = c.root;
    },
    async closeBundle() {
      const server = await createServer({
        configFile: false,
        root,
        resolve: { alias },
        plugins: [react()],
        logLevel: "error",
        appType: "custom",
        server: { middlewareMode: true, hmr: false },
      });
      try {
        const { render } = await server.ssrLoadModule("/src/entry-server.tsx");
        const appHtml: string = await render("/");
        if (!appHtml.includes("Ricky Halomoan")) throw new Error("prerender produced no page content");

        const indexFile = path.join(outDir, "index.html");
        const html = fs.readFileSync(indexFile, "utf8");
        const slot = '<div id="root"></div>';
        if (!html.includes(slot)) throw new Error(`prerender: ${slot} not found in index.html`);
        fs.writeFileSync(indexFile, html.replace(slot, `<div id="root">${appHtml}</div>`));

        const sitemapFile = path.join(outDir, "sitemap.xml");
        const today = new Date().toISOString().slice(0, 10);
        fs.writeFileSync(sitemapFile, fs.readFileSync(sitemapFile, "utf8").replace("__BUILD_DATE__", today));
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderHome()],
  resolve: { alias },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react":  ["react", "react-dom"],
          "vendor-icons":  ["lucide-react"],
        },
      },
    },
  },
  server: {
    port: 3000,
    strictPort: false,
    host: true,
    allowedHosts: "all",
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
