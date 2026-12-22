import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  outputFileTracingExcludes: {
    "/*": ["./storage/**/*", "./backup-*.zip", "./.env*"],
  },
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "9mb" } },
};
export default config;
