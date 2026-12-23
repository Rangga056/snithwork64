import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Optional alternate output folder so a production build can run beside `next dev`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
};

export default nextConfig;
