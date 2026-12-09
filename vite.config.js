import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        matricula: fileURLToPath(new URL('./matricula/index.html', import.meta.url))
      }
    }
  },
  server: {
    port: 3000,
    open: true
  }
});
