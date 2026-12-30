import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Testes da engine (src/game), sem navegador. Os *.lento.test.ts (partidas inteiras) só rodam
  // em `npm run test:tudo` (ver docs/padroes.md §7)
  test: {
    environment: 'node',
    include: ['src/game/__tests__/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/game/**/*.ts'],
      exclude: ['src/game/__tests__/**'],
      reporter: ['text', 'json-summary'],
    },
  },
});
