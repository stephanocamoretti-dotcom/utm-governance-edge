<p align="right">
  <a href="./README.es.md">🇪🇸 Leer en Español</a>
</p>

<p align="center">
  <img src="./assets/banner.svg" alt="UTM Governance Edge Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Hono-Edge_Redirect-38BDF8?style=for-the-badge&logo=hono&logoColor=white" alt="Hono" />
  <img src="https://img.shields.io/badge/GA4-Channel_Taxonomy-34D399?style=for-the-badge&logo=googleanalytics&logoColor=white" alt="GA4 Taxonomy" />
  <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="MIT License" />
</p>

# utm-governance-edge

An edge-ready **UTM Governance Builder & Short-Link Attribution Router** in **TypeScript + Hono**. It eliminates fragmented GA4 `Unassigned` traffic caused by inconsistent manual UTMs—normalizing source aliases (`fb` / `ig` / `meta`), enforcing **GA4 Default Channel Group** mediums, preserving platform dynamic ad macros (`{{ad.id}}`, `{campaignid}`), and forwarding live `fbclid`/`gclid` parameters across `302` short-link redirects.

---

## Why Edge UTM Governance Matters

<p align="center">
  <img src="./assets/utm-governance-flow.svg" alt="Manual Spreadsheets vs Edge UTM Governance" width="100%" />
</p>

---

## Governance & Redirect Flow

```mermaid
flowchart LR
    Marketer["Media Buyer Request"] -->|"POST /v1/links"| Tax["Canonical GA4 Taxonomy Engine"]
    Tax -->|"Aliases + snake_case + macros"| Store["Edge Link Store"]
    Click["Ad Click /r/slug?fbclid=..."] --> Redirect["Hono 302 Edge Redirect"]
    Store --> Redirect
    Redirect -->|"Governed UTMs + Click IDs"| Landing["Destination Landing Page"]
```

---

## Quick Start

```bash
git clone https://github.com/stephanocamoretti-dotcom/utm-governance-edge.git
cd utm-governance-edge
npm install
cp .env.example .env
npm run dev
```

Create a governed short link:

```bash
curl -X POST http://localhost:8793/v1/links \
  -H "Content-Type: application/json" \
  -d '{
    "destinationUrl": "https://aureumlabsai.com/offer",
    "channel": "paid_social",
    "source": "IG",
    "campaign": "Q4 BFCM Launch",
    "content": "{{ad.name}}",
    "customSlug": "bfcm-ig"
  }'
```

---

## Scaling Ideas for Production

1. **Cloudflare Workers + KV**: Replace the in-memory `Map` with Cloudflare KV or Upstash Redis so `/r/:slug` redirects execute in `< 10ms` globally at the edge.
2. **Slack Slash Command**: Expose `/utm` in Slack so media buyers generate governed campaign links directly from team channels without touching spreadsheets.
3. **Clickhouse / BigQuery Clickstream**: Log each redirect's `slug`, `utm_campaign`, `referer`, and `user-agent` asynchronously to compare ad-platform clicks against landing-page sessions.

---

## References

- [Google Analytics Help — Default Channel Group Definitions](https://support.google.com/analytics/answer/9756891?hl=en)
- [Google Analytics Help — URL Builders & Custom Campaign Parameters](https://support.google.com/analytics/answer/10917952?hl=en)
- [Hono — Ultrafast Web Framework for Edge Runtimes](https://hono.dev/)
