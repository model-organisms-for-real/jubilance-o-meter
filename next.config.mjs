// Safe security headers applied to every route. Intentionally NOT a full
// script/style CSP — a strict CSP needs nonce wiring for Next's inline scripts
// and Recharts' inline styles, and a wrong one silently breaks the app.
// `frame-ancestors 'none'` is the safe subset (anti-clickjacking).
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Pin the build/trace root to this project. A lockfile exists in a parent
  // directory, which would otherwise make Next infer the wrong workspace root.
  outputFileTracingRoot: import.meta.dirname,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
