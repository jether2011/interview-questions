import type { NextConfig } from 'next';

const API_INTERNAL = (process.env.API_INTERNAL_URL ?? 'http://127.0.0.1:4000').replace(/\/$/, '');

const nextConfig: NextConfig = {
  output: 'standalone',
  async rewrites() {
    // browser → next → api: same-origin for cookies, no CORS in any environment
    return [{ source: '/api/:path*', destination: `${API_INTERNAL}/api/:path*` }];
  }
};

export default nextConfig;
