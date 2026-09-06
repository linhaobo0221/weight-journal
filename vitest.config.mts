import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const mobileRoot = fileURLToPath(new URL('./mobile', import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': mobileRoot,
    },
  },
  test: {
    environment: 'node',
    include: ['mobile/**/*.test.{ts,tsx}'],
    mockReset: true,
    passWithNoTests: true,
    restoreMocks: true,
  },
});
