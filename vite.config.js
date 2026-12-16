import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function expressDevBridgePlugin() {
  return {
    name: "express-dev-bridge",
    configureServer(viteServer) {
      viteServer.middlewares.use(async (req, res, next) => {
        if (
          req.url?.startsWith("/api/v1") ||
          req.url?.startsWith("/uploads") ||
          req.url === "/sitemap.xml"
        ) {
          try {
            const mod = await viteServer.ssrLoadModule("/server/src/devBridge.ts");
            return mod.handleApiRequest(req, res, next);
          } catch (err) {
            return next(err);
          }
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), expressDevBridgePlugin()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/three")) return "three-vendor";
          if (id.includes("node_modules/framer-motion")) return "motion-vendor";
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/react-router-dom/")
          ) {
            return "react-vendor";
          }
          if (id.includes("node_modules/prismjs") || id.includes("node_modules/react-markdown")) {
            return "markdown-vendor";
          }
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
