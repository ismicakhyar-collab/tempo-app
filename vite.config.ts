import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Menggunakan relative path agar kompatibel dengan GitHub Pages maupun Firebase Hosting
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
