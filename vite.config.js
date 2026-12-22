import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function githubPagesRootPlugin() {
  return {
    name: 'github-pages-root-output',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/' || req.url === '/index.html') {
          req.url = '/app.html';
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const distHtml = path.join(distDir, 'app.html');
      const distAssets = path.join(distDir, 'assets');
      const rootIndex = path.resolve(__dirname, 'index.html');
      const rootAssets = path.resolve(__dirname, 'assets');

      if (fs.existsSync(distHtml)) {
        fs.copyFileSync(distHtml, rootIndex);
      }
      if (fs.existsSync(distAssets)) {
        if (fs.existsSync(rootAssets)) {
          fs.rmSync(rootAssets, { recursive: true, force: true });
        }
        fs.cpSync(distAssets, rootAssets, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), githubPagesRootPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'app.html'),
    },
  },
});
