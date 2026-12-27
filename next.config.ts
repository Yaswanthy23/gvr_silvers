import type { NextConfig } from "next";

const mediaBaseUrl = process.env.NEXT_PUBLIC_MEDIA_BASE_URL ?? "";
const mediaHost = (() => {
  try {
    return mediaBaseUrl ? new URL(mediaBaseUrl).hostname : null;
  } catch {
    return null;
  }
})();

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "*.s3.*.amazonaws.com",
    pathname: "/**",
  },
  {
    protocol: "https",
    hostname: "*.s3.amazonaws.com",
    pathname: "/**",
  },
];

if (mediaHost && !mediaHost.includes("amazonaws.com")) {
  remotePatterns.push({
    protocol: "https",
    hostname: mediaHost,
    pathname: "/**",
  });
}

const nextConfig: NextConfig = {
  experimental: {
    // Prevents intermittent parallel app-paths-manifest write races in Next.js 15.5 on Windows.
    webpackBuildWorker: false,
  },
  images: {
    remotePatterns,
    // Keep image optimization disabled by default on Amplify when serving pre-optimized
    // S3 WebP thumbnails + originals to minimize SSR compute cost and memory usage.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

