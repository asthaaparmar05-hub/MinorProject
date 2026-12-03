// The browser only ever talks to this Next.js app. Requests to /api/* are proxied
// to the Express backend, so the auth cookie is first-party (no cross-site cookies,
// no CORS in the browser, and Safari's third-party cookie blocking does not apply).
//
// BACKEND_URL is server-side only (not NEXT_PUBLIC_), and is read at BUILD time
// because rewrites are compiled into the build output. Set it before `next build`.
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:5000').replace(/\/$/, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },
};

export default nextConfig;
