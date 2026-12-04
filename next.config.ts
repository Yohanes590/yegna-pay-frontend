import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const clientDir = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.join(clientDir, "..");

const nextConfig: NextConfig = {
  // Monorepo (yegna-pay/client on Vercel): trace deps from repo root, not parent lockfile guess
  outputFileTracingRoot: monorepoRoot,
  ...(process.env.NEXT_OUTPUT_STANDALONE === "true" ? { output: "standalone" as const } : {}),
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com',
        pathname: '/**',
      }
    ],
  },

  // Explicitly include both the playwright layout configuration AND the chromium binary folder
  outputFileTracingIncludes: {
    '/api/**/*': [
      './node_modules/playwright-core/browsers.json',
      './node_modules/@sparticuz/chromium/bin/**/*', // Force bundles the .br executables
    ],
  },

  // Tells Next.js not to modify or treeshake these modules
  serverExternalPackages: ['@sparticuz/chromium', 'playwright-core'],
};

export default nextConfig;