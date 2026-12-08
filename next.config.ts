import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "placehold.co" },
    ],
  },
  async redirects() {
    return [
      // Crossroad Fukuoka links to /en, but the site is Japanese-only —
      // send those visitors (and the link equity) to the homepage.
      { source: "/en", destination: "/", permanent: true },
      // Casa Kura's slug was corrected from casa-cura to casa-kura.
      { source: "/tourism/casa-cura", destination: "/tourism/casa-kura", permanent: true },
    ];
  },
};

export default nextConfig;
