import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */

  images: {
    domains: ['th.bing.com'],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.nucific.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "png.pngtree.com",
        pathname: "/background/**",
      },
      {
        protocol: "https",
        hostname: "pitstop-payloadcms-staging.s3.us-east-2.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "another-bucket.s3.amazonaws.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "th.bing.com",
        pathname: "/th/id/**", // Adjust pathname to match the URL structure
      },
    ],
  },
};

export default nextConfig;