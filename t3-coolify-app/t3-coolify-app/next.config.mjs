/**
 * Importing env here validates env vars at build/start.
 * Set SKIP_ENV_VALIDATION=1 during the Docker build (no DB needed then).
 */
import "./src/env.js";

/** @type {import('next').NextConfig} */
const config = {
  // Produces a minimal self-contained server in .next/standalone for small Docker images.
  output: "standalone",
};

export default config;
