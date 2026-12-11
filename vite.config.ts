import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// three, R3F, postprocessing and matter-js are reached only through dynamic import(),
// so the bundler splits them off the critical path on its own.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
});
