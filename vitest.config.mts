import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

const mobileRoot = fileURLToPath(new URL('./mobile', import.meta.url));
const expoCryptoMock = fileURLToPath(new URL('./mobile/test/mocks/expoCrypto.ts', import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      '@': mobileRoot,
      'expo-crypto': expoCryptoMock,
    },
  },
  test: {
    environment: 'node',
    include: ['mobile/**/*.test.ts'],
    mockReset: true,
    restoreMocks: true,
  },
});
