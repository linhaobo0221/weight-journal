import { fileURLToPath } from 'node:url';
import { createViteServer } from 'vitest/node';

const mobileRoot = fileURLToPath(new URL('../../', import.meta.url));
const repositoryRoot = fileURLToPath(new URL('../../../', import.meta.url));
const boundary = fileURLToPath(new URL('./nativeBoundaries.ts', import.meta.url));
const backupBoundary = fileURLToPath(new URL('./backupBoundary.ts', import.meta.url));
const port = Number(process.env.WEIGHT_JOURNAL_TEST_PORT ?? 4197);

// Uses the already approved Vitest toolchain and real React DOM; no app dependencies are added.
const server = await createViteServer({
  configFile: false,
  define: { 'process.env.EXPO_PUBLIC_RECORDING_DAY_START_TIME': JSON.stringify('00:00') },
  root: repositoryRoot,
  esbuild: { jsx: 'automatic' },
  optimizeDeps: { include: ['react', 'react-dom/client'] },
  plugins: [
    {
      name: 'weight-journal-hook-regression',
      configureServer(viteServer) {
        viteServer.middlewares.use('/hook-regression', async (_request, response) => {
          response.setHeader('Content-Type', 'text/html');
          response.end(
            await viteServer.transformIndexHtml(
              '/hook-regression',
              '<!doctype html><html lang="en"><head><meta charset="UTF-8"><link rel="icon" href="data:,"><title>Hook regression</title></head><body><pre id="results">Running</pre><script type="module" src="/mobile/test/browser/saveFlows.tsx"></script></body></html>',
            ),
          );
        });
      },
    },
  ],
  resolve: {
    alias: [
      { find: '../backupImageModule', replacement: backupBoundary },
      { find: '@/infra/app-data/appDataRepository', replacement: boundary },
      { find: '@/infra/reminders/reminderService', replacement: boundary },
      { find: 'expo-router', replacement: boundary },
      { find: 'expo-localization', replacement: boundary },
      { find: 'react-native', replacement: boundary },
      { find: '@', replacement: mobileRoot },
    ],
  },
  server: { host: '127.0.0.1', port, strictPort: true },
});
await server.listen();
console.log(`Hook regression: http://127.0.0.1:${port}/hook-regression`);
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await server.close();
    process.exit(0);
  });
}
