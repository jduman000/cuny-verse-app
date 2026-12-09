import type { NextConfig } from "next";

const serverActionOrigin = process.env.BETTER_AUTH_URL
  ? new URL(process.env.BETTER_AUTH_URL).host
  : undefined;
const allowedServerActionOrigins = [
  serverActionOrigin,
  ...(process.env.NODE_ENV === "production" ? [] : ["localhost:3000"]),
].filter((origin): origin is string => origin !== undefined);

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: allowedServerActionOrigins,
    },
  },
  // PGlite ships WASM; let Node load it directly instead of bundling.
  serverExternalPackages: ["@electric-sql/pglite", "pglite-prisma-adapter"],
  outputFileTracingIncludes: {
    "/*": ["../../packages/db/src/generated/prisma/**/*"],
  },
};

export default nextConfig;
