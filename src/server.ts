import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { buildGovernedUrl, type UtmBuildInput } from './governance/utmTaxonomy.js';

interface StoredLink {
  slug: string;
  governedUrl: string;
  canonicalParams: Record<string, string>;
  clicks: number;
  createdAt: string;
}

const app = new Hono();
const linkStore = new Map<string, StoredLink>();

app.get('/health', (c) =>
  c.json({ status: 'ok', service: 'utm-governance-edge', totalLinks: linkStore.size })
);

app.post('/v1/links', async (c) => {
  const body = (await c.req.json()) as UtmBuildInput;
  if (!body?.destinationUrl || !body?.channel || !body?.source || !body?.campaign) {
    return c.json(
      { error: 'destinationUrl, channel, source, and campaign are required.' },
      400
    );
  }

  const { governedUrl, canonicalParams } = buildGovernedUrl(body);
  const slug = body.customSlug?.trim() || Math.random().toString(36).slice(2, 8);

  const record: StoredLink = {
    slug,
    governedUrl,
    canonicalParams,
    clicks: 0,
    createdAt: new Date().toISOString(),
  };
  linkStore.set(slug, record);

  const baseUrl = process.env.PUBLIC_BASE_URL ?? 'http://localhost:8793';
  return c.json({
    shortUrl: `${baseUrl}/r/${slug}`,
    ...record,
  });
});

app.get('/v1/links/:slug/stats', (c) => {
  const record = linkStore.get(c.req.param('slug'));
  if (!record) return c.json({ error: 'Short link not found.' }, 404);
  return c.json(record);
});

/**
 * Edge 302 redirect that merges governed UTMs with live incoming Click IDs
 * (fbclid, gclid, wbraid, ttclid) so attribution never breaks on redirects.
 */
app.get('/r/:slug', (c) => {
  const record = linkStore.get(c.req.param('slug'));
  if (!record) return c.json({ error: 'Short link not found.' }, 404);

  record.clicks += 1;
  const target = new URL(record.governedUrl);

  const incoming = c.req.query();
  for (const clickKey of ['fbclid', 'gclid', 'wbraid', 'gbraid', 'ttclid']) {
    if (incoming[clickKey]) {
      target.searchParams.set(clickKey, incoming[clickKey]);
    }
  }

  return c.redirect(target.toString(), 302);
});

const port = Number(process.env.PORT ?? 8793);
serve({ fetch: app.fetch, port }, () => {
  console.log(`[utm-governance-edge] listening on http://localhost:${port}`);
});
