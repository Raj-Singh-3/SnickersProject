/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      'localhost',
      'res.cloudinary.com',
      'static.nike.com',
      'images.unsplash.com',
      'cdn.shopify.com',
      'stockx.com',
      'goat.com',
      'images.stockx.com',
      'media.goat.com'
    ],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.nike.com',
      },
      {
        protocol: 'https',
        hostname: '**.adidas.com',
      },
      {
        protocol: 'https',
        hostname: '**.unsplash.com',
      },
    ],
  },
}

module.exports = nextConfig


