/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Enable React Compiler for better performance
  reactStrictMode: true,
  // Faster development refresh
  webpack: (config, { dev, isServer }) => {
    // Optimize webpack for faster builds
    if (dev && !isServer) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  },
  async rewrites() {
    return [
      {
        source: '/api/:path(.*)',
        destination: process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api/:path` : 'http://127.0.0.1:8000/api/:path',
      },
      {
        source: '/media/:path(.*)',
        destination: process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/media/:path` : 'http://127.0.0.1:8000/media/:path',
      },
    ]
  },
  // Preserve trailing slashes for Django compatibility
  skipTrailingSlashRedirect: true,
  // Reduce initial page size
  swcMinify: true,
  // Experimental features for better performance
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'],
  },
}

export default nextConfig
