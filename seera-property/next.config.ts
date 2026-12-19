import type { NextConfig } from 'next'

const nextConfig: NextConfig = {}

export default nextConfig

// Lets `next dev` use Cloudflare bindings locally (no-op for production builds).
import('@opennextjs/cloudflare').then((m) => m.initOpenNextCloudflareForDev())
