import { readdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
// relative paths and fixed file names, so the build runs from any sub-folder (itch.io)
export default defineConfig({
  base: './',
  // the names of all the pictures, so that the game can fetch them ahead
  define: { ART: JSON.stringify(readdirSync('public/art').filter(n => n.endsWith('.webp'))) },
  build: { assetsInlineLimit: 200_000, modulePreload: false, rollupOptions: { input: ['index.html', 'try.html'], output: { entryFileNames: c => (c.name === 'index' ? 'assets/game.js' : 'assets/[name].js'), chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } } },
});
