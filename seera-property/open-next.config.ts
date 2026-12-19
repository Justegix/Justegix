import { defineCloudflareConfig } from '@opennextjs/cloudflare'

// No incremental cache: all pages are force-dynamic, so nothing needs R2/KV (keeps it on the free plan without a card).
export default defineCloudflareConfig({})
