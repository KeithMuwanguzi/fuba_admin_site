import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable experimental features for better performance
  experimental: {
    // Enable optimized loading
    optimizePackageImports: ['lucide-react', '@tanstack/react-query'],
  },
  // Enable compression for faster loading
  compress: true,
  // Optimize images
  images: {
    formats: ['image/webp', 'image/avif'],
  },
  // Enable SWC minification for better performance
  swcMinify: true,
  // Enable React strict mode for better development experience
  reactStrictMode: true,
};

export default nextConfig;
