import { defineConfig } from 'vite';

export default defineConfig({
  // CI sets /dron/ or /dron-dev/. Local `vite` stays at /.
  base: process.env.VITE_BASE || '/',
  build: {
    sourcemap: false,
    // The preload polyfill is an inline script. CSP script-src is 'self'.
    modulePreload: {
      polyfill: false
    }
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './test/setup.js',
    alias: {
      // Mock Phaser SOLO en tests
      'phaser': new URL('./test/__mocks__/phaser.js', import.meta.url).pathname
    }
  }
});
