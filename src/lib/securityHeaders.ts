// What a browser may do with the site. Used by next.config.ts, so it imports
// only by relative path.
import { IMAGE_HOSTS } from "./imageHosts";

const PICTURES = [
  ...IMAGE_HOSTS,
  // Open Library's covers are handed on to the Internet Archive.
  "archive.org",
  "*.archive.org",
  // Profile pictures of Google accounts.
  "*.googleusercontent.com",
];

export function contentPolicy(development: boolean) {
  return [
    "default-src 'self'",
    // Next.js and the theme script are written into the page. Development
    // also needs eval, which the built site doesn't.
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    // `data:` and `blob:` for uploads being shrunk.
    `img-src 'self' data: blob: ${PICTURES.map((host) => `https://${host}`).join(" ")}`,
    "font-src 'self'",
    // Development reloads over a websocket.
    `connect-src 'self'${development ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    // Not in development: a phone on your network uses plain http.
    ...(development ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export function securityHeaders(development: boolean) {
  return [
    { key: "Content-Security-Policy", value: contentPolicy(development) },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    // Browsers ignore this over plain http.
    ...(development
      ? []
      : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
  ];
}
