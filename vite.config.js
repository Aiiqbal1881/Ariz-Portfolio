import { defineConfig } from 'vite';

// Relative base so the built `dist/` folder works from any path or static host.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
});
