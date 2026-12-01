import withSerwistInit from '@serwist/next'
import type { NextConfig } from 'next'

const withSerwist = withSerwistInit({
  swSrc: 'src/app/sw.ts',
  swDest: 'public/sw.js',
  // The PWA is disabled in dev (context.md 10); test with `npm run build && npm run start`.
  disable: process.env.NODE_ENV === 'development',
})

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Nest and the shared calc are consumed as TypeScript source.
  transpilePackages: ['@alaksan/api', '@alaksan/shared'],
  webpack: (config) => {
    // @nestjs/core optionally requires its WebSocket and microservice transports.
    // ALAKsan is HTTP-only, so resolve those two optional imports to an empty module
    // instead of failing the bundle.
    config.resolve.alias = {
      ...config.resolve.alias,
      '@nestjs/websockets/socket-module': false,
      '@nestjs/microservices/microservices-module': false,
    }
    return config
  },
}

export default withSerwist(nextConfig)
