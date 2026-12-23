import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Optional alternate output folder so a production build can run beside `next dev`.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  images: {
    // Dev networks that resolve cdn.sanity.io through NAT64 (64:ff9b::) are
    // treated as private IPs by Next's image optimizer. remotePatterns below
    // still limits remote fetches to https://cdn.sanity.io only.
    dangerouslyAllowLocalIP: true,
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
};

export default nextConfig;
