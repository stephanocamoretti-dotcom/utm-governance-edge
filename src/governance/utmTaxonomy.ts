export type CanonicalChannel =
  | 'paid_social'
  | 'paid_search'
  | 'email'
  | 'organic_social'
  | 'affiliate'
  | 'whatsapp';

export interface UtmBuildInput {
  destinationUrl: string;
  channel: CanonicalChannel;
  source: string;
  campaign: string;
  content?: string;
  term?: string;
  campaignId?: string;
  customSlug?: string;
}

const CHANNEL_MEDIUM_MAP: Record<CanonicalChannel, string> = {
  paid_social: 'paid_social',
  paid_search: 'cpc',
  email: 'email',
  organic_social: 'social',
  affiliate: 'affiliate',
  whatsapp: 'messaging',
};

const SOURCE_ALIASES: Record<string, string> = {
  fb: 'facebook',
  facebook_ads: 'facebook',
  ig: 'instagram',
  insta: 'instagram',
  meta: 'facebook',
  yt: 'youtube',
  gads: 'google',
  wsp: 'whatsapp',
};

/**
 * Normalizes UTM segments to strict lowercase snake_case while preserving
 * platform dynamic ad macros like {{ad.id}} or {campaignid}.
 */
export function normalizeUtmToken(raw: string): string {
  const trimmed = raw.trim();
  if (/^\{\{.*\}\}$/.test(trimmed) || /^\{.*\}$/.test(trimmed)) {
    return trimmed;
  }
  return trimmed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function buildGovernedUrl(input: UtmBuildInput): {
  governedUrl: string;
  canonicalParams: Record<string, string>;
} {
  const parsed = new URL(input.destinationUrl);
  const rawSource = normalizeUtmToken(input.source);
  const utm_source = SOURCE_ALIASES[rawSource] ?? rawSource;
  const utm_medium = CHANNEL_MEDIUM_MAP[input.channel];
  const utm_campaign = normalizeUtmToken(input.campaign);

  const canonicalParams: Record<string, string> = {
    utm_source,
    utm_medium,
    utm_campaign,
  };

  if (input.content) canonicalParams.utm_content = normalizeUtmToken(input.content);
  if (input.term) canonicalParams.utm_term = normalizeUtmToken(input.term);
  if (input.campaignId) canonicalParams.utm_id = normalizeUtmToken(input.campaignId);

  for (const [k, v] of Object.entries(canonicalParams)) {
    parsed.searchParams.set(k, v);
  }

  return {
    governedUrl: parsed.toString(),
    canonicalParams,
  };
}
