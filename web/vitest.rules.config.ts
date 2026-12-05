import { defineConfig } from "vitest/config";

// Security-rule tests: run inside the Firebase emulators (npm run test:rules).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "node",
    include: ["tests/rules/**/*.test.ts"],
    fileParallelism: false,
    testTimeout: 20_000,
    // Generous: the Storage emulator can be slow to accept the first connection.
    hookTimeout: 60_000,
  },
});
