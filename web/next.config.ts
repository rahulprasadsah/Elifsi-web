import type { NextConfig } from "next";

// Baseline security headers sent with every response.
// The full Content-Security-Policy is added in Phase 6, once Firebase,
// Turnstile and Unsplash origins are all known (TECHNICAL-DESIGN §7).
const securityHeaders = [
  // Stop browsers from guessing a file's type.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // No site may show these pages in a frame (blocks clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Share only the domain, not the full URL, with other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site uses none of these browser features.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // www -> apex in one hop (the canonical host is https://elifsi.com.np).
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.elifsi.com.np" }],
        destination: "https://elifsi.com.np/:path*",
        permanent: true,
      },
      // Evrry lives under the Products menu.
      { source: "/evrry", destination: "/products/evrry", permanent: true },
    ];
  },
};

export default nextConfig;
