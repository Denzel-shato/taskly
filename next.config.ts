import type { NextConfig } from "next";

// Vercel supplies VERCEL_ENV at build time. Other hosts can set
// NEXT_PUBLIC_HOST_ENV explicitly. The value is exposed to the client so the
// Firebase guard can refuse taskly0 outside a real production deployment.
const hostDeploymentType =
  process.env.VERCEL_ENV ??
  process.env.NEXT_PUBLIC_HOST_ENV ??
  "unknown";

const nextConfig: NextConfig = {
  devIndicators: false,
  env: {
    NEXT_PUBLIC_HOST_ENV: hostDeploymentType,
  },
};

export default nextConfig;
