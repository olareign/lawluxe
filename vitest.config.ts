import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    // Node by default — spinning up jsdom for every API/unit file made the
    // suite contend with itself badly enough to trip the per-test timeout.
    // Component tests opt in with an `@vitest-environment jsdom` docblock.
    environment: 'node',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    include: ['__tests__/**/*.test.{ts,tsx}'],
    // Component tests render real React trees; 5s is tight under parallel load.
    testTimeout: 15000,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
})
