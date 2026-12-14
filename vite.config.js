import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function expressDevBridgePlugin() {
  return {
    name: "express-dev-bridge",
    configureServer(viteServer) {
      viteServer.middlewares.use(async (req, res, next) => {
        if (req.url?.startsWith("/api/v1") || req.url?.startsWith("/uploads")) {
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
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
