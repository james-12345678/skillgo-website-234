import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const apiEnv = process.env.VITE_API_ENV || 'production';
  const proxyTarget = apiEnv === 'staging'
    ? 'https://skillgo.africa/staging'
    : apiEnv === 'local'
      ? 'http://localhost:5012'
      : 'https://skillgo.africa/v1';

  return {
    plugins: [react()],
    server: {
      host: "0.0.0.0",
      port: 5173,
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          secure: false,
          ws: true,
          rewrite: (path) => path,
        },
      },
      middlewareMode: false,
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    optimizeDeps: {
      include: ["react", "react-dom", "lodash", "prop-types", "eventemitter3"],
      exclude: ["recharts", "html2pdf.js", "jspdf", "html2canvas"],
      force: false,
    },
    define: {
      "process.env": {},
    },
    build: {
      commonjsOptions: {
        transformMixedEsModules: true,
        include: [/node_modules/],
      },
      rollupOptions: {
        output: {
          manualChunks: {
            'recharts': ['recharts'],
            'pdf-libs': ['html2pdf.js', 'jspdf', 'html2canvas', 'pdfjs-dist'],
          }
        }
      }
    },
  };
});
