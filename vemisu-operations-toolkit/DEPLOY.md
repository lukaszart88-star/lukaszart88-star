# Deployment and commercial gates

## Local API
Node 20+. Set VEMISU_API_KEY to a random 32+ character secret. Run `node server.mjs`, `node --test core.test.mjs`. GET /health and /v1/tools are public; POST /v1/tools/{id} requires Bearer token. JSON object request, max 2 MB. Use behind HTTPS, gateway rate limits and secret rotation. No payment or tenant isolation; do not publicly accept customers until billing, quotas and security testing are connected. Never store keys in source.

## Apify
Import this subdirectory as a new Actor source, use the .actor definition and Dockerfile. Run with synthetic payload, confirm successful dataset output, verify marketplace identity, payout eligibility and pricing before publishing. Actor build and SDK integration have NOT been tested here. Do not activate paid infrastructure outside approved limits.

## Caywork / Qatom / ROKHA
Use catalog.json for descriptions and sample inputs. Do not claim live listings; authenticated account, endpoint compatibility and paid-run test required. MCP adapter not included.

## Sales gates
No traffic, payout, buyer or sales verified. Provisional prices are quotes for integration, not per-run rates. No purchase or hosting created. Keep the free demo separate from paid API access. Do not rely on the VEMISU email until MX is fixed.
