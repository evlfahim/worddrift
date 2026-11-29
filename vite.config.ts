import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const m = id.match(/wordlist-(\d+)\.ts/);
          if (m) return 'wordlist-' + m[1];
        },
      },
    },
  },
});
