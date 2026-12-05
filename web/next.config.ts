import type { NextConfig } from "next";
import { contentSecurityPolicy } from "./src/lib/csp";

const dev = process.env.NODE_ENV !== "production";

// Security headers sent with every response (TECHNICAL-DESIGN §7).
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy({
      dev,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "elifsi-np.firebaseapp.com",
      emulators: process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "1",
    }),
  },
  // HTTPS only for two years (production; no preload commitment).
  ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
  // Stop browsers from guessing a file's type.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // No site may show these pages in a frame (blocks clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Share only the domain, not the full URL, with other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site uses none of these browser features.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

// Google sign-in on Safari and other browsers that block third-party storage:
// in production authDomain is elifsi.com.np and Firebase's auth helper pages
// are proxied from <project>.firebaseapp.com, so the popup stays first-party
// (TECHNICAL-DESIGN §4.8).
const firebaseProject = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "elifsi-np";

const nextConfig: NextConfig = {
  // The end-to-end tests build into their own folder so they never touch the dev or production build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }],
  },
  async headers() {
    return [
      // Everything except /__/auth/*: Firebase loads /__/auth/iframe in a
      // same-origin frame, which X-Frame-Options: DENY would block.
      { source: "/:path((?!__/auth/).*)", headers: securityHeaders },
      {
        source: "/__/auth/:path*",
        headers: securityHeaders.map((h) =>
          h.key === "X-Frame-Options"
            ? { ...h, value: "SAMEORIGIN" }
            : h.key === "Content-Security-Policy"
              ? { ...h, value: h.value.replace("frame-ancestors 'none'", "frame-ancestors 'self'") }
              : h,
        ),
      },
    ];
  },
  async rewrites() {
    return [{ source: "/__/auth/:path*", destination: `https://${firebaseProject}.firebaseapp.com/__/auth/:path*` }];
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
