/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@mattress/db", "@mattress/types"],
  images: {
    unoptimized: true
  }
}

module.exports = nextConfig;
