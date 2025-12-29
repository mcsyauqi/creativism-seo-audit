import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'creativism.id',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
