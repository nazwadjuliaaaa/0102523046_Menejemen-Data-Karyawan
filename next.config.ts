import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow local uploads to be served as images
  images: {
    remotePatterns: [],
  },
};

export default nextConfig;
