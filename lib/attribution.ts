// Lead attribution — first touch + last touch.
//
// Captured client-side on landing (UTMs, click IDs, referrer), stored in localStorage,
// sent with every form submission, then re-sanitized and re-classified on the server.

export type Channel =
  | 'Paid Search'
  | 'Paid Social'
  | 'Display'
  | 'Paid Other'
  | 'Organic Search'
  | 'Organic Social'
  | 'AI Assistant'
  | 'Email'
  | 'Referral'
  | 'Direct'
  | 'Other Campaign'

export interface Touch {
  channel: Channel
  source: string
  medium: string
  campaign: string
  term: string
  content: string
  /** e.g. "gclid", "fbclid", "msclkid" — which ad click id was present */
  clickId: string
  /** Referring hostname (no path/query) */
  referrer: string
  /** Path + query of the first page seen in that visit */
  landingPage: string
  /** ISO timestamp */
  timestamp: string
}

export interface Attribution {
  firstTouch: Touch | null
  lastTouch: Touch | null
  /** Page the form was submitted from */
  submittedFrom: string
}

const FIRST_KEY = 'gmt_attr_first'
const LAST_KEY = 'gmt_attr_last'

const CLICK_ID_PARAMS = ['gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid', 'ttclid', 'li_fat_id'] as const
const PAID_SEARCH_CLICK_IDS = new Set(['gclid', 'gbraid', 'wbraid', 'msclkid'])

const SEARCH_HOSTS = ['google.', 'bing.', 'yahoo.', 'duckduckgo.', 'ecosia.', 'baidu.', 'yandex.', 'aol.', 'ask.com', 'brave.com', 'startpage.']
const SOCIAL_HOSTS = ['facebook.', 'fb.com', 'fb.me', 'instagram.', 'messenger.', 't.co', 'twitter.', 'x.com', 'linkedin.', 'lnkd.in', 'pinterest.', 'pin.it', 'youtube.', 'youtu.be', 'tiktok.', 'reddit.', 'nextdoor.', 'threads.net', 'snapchat.', 'houzz.']
const AI_HOSTS = ['chatgpt.com', 'chat.openai.com', 'openai.com', 'perplexity.ai', 'claude.ai', 'gemini.google.com', 'copilot.microsoft.com', 'bard.google.com', 'you.com', 'phind.com']
const EMAIL_HOSTS = ['mail.google.com', 'outlook.live.com', 'outlook.office.com', 'mail.yahoo.com', 'mail.aol.com', 'webmail.']

const SOCIAL_SOURCES = /facebook|fb|meta|instagram|\big\b|twitter|\bx\b|linkedin|pinterest|youtube|tiktok|reddit|nextdoor|snapchat|threads/
const SEARCH_SOURCES = /google|bing|yahoo|duckduckgo|microsoft|adwords/

const hostMatches = (host: string, list: string[]) => list.some((h) => host === h || host.includes(h))

/** Classifies a touch into a channel, loosely following GA4's default channel grouping. */
export function classifyChannel(t: Pick<Touch, 'source' | 'medium' | 'clickId' | 'referrer'>): Channel {
  const source = t.source.toLowerCase()
  const medium = t.medium.toLowerCase()
  const ref = t.referrer.toLowerCase()
  const hasCampaign = !!(source || medium)

  if (hasCampaign) {
    const isPaid = /^(.*cp[acmv].*|ppc|paid.*|retargeting|ads?)$/.test(medium) || /ads\b|ads$/.test(source)
    const isSocialSource = SOCIAL_SOURCES.test(source)
    const isSearchSource = SEARCH_SOURCES.test(source)

    if (/^(display|banner|cpm|expandable|interstitial)$/.test(medium)) return 'Display'
    if (isPaid || PAID_SEARCH_CLICK_IDS.has(t.clickId)) {
      if (isSocialSource || /social/.test(medium)) return 'Paid Social'
      if (isSearchSource || PAID_SEARCH_CLICK_IDS.has(t.clickId)) return 'Paid Search'
      return 'Paid Other'
    }
    if (/^(e-?mail|newsletter)$/.test(medium) || /e-?mail|newsletter|klaviyo|mailchimp/.test(source)) return 'Email'
    if (/^(social|social-network|social-media|sm|organic_social|organic-social)$/.test(medium) || (isSocialSource && !medium)) return 'Organic Social'
    if (medium === 'organic') return 'Organic Search'
    if (medium === 'referral') return 'Referral'
    if (/^(ai|llm|chatgpt)$/.test(medium) || /chatgpt|openai|perplexity|claude|gemini|copilot/.test(source)) return 'AI Assistant'
    return 'Other Campaign'
  }

  // No UTMs — fall back to click ids, then referrer
  if (PAID_SEARCH_CLICK_IDS.has(t.clickId)) return 'Paid Search'
  if (t.clickId === 'ttclid' || t.clickId === 'li_fat_id') return 'Paid Social'
  if (ref) {
    if (hostMatches(ref, AI_HOSTS)) return 'AI Assistant'
    if (hostMatches(ref, EMAIL_HOSTS)) return 'Email'
    if (hostMatches(ref, SEARCH_HOSTS)) return 'Organic Search'
    if (hostMatches(ref, SOCIAL_HOSTS)) return 'Organic Social'
    return 'Referral'
  }
  // fbclid is appended to organic Facebook/Instagram links too, so it isn't proof of a paid click
  if (t.clickId === 'fbclid') return 'Organic Social'
  return 'Direct'
}

// ─── Client side ─────────────────────────────────────────────────────────────

function readTouch(key: string): Touch | null {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Touch) : null
  } catch {
    return null
  }
}

function writeTouch(key: string, touch: Touch) {
  try {
    window.localStorage.setItem(key, JSON.stringify(touch))
  } catch {
    // storage blocked — attribution just won't persist
  }
}

/** Builds a touch from the current URL + referrer. Returns null for internal navigations. */
function currentTouch(): Touch | null {
  const params = new URLSearchParams(window.location.search)
  const get = (k: string) => (params.get(k) ?? '').trim().slice(0, 200)

  let referrer = ''
  try {
    if (document.referrer) referrer = new URL(document.referrer).hostname.replace(/^www\./, '')
  } catch {
    referrer = ''
  }
  const ownHost = window.location.hostname.replace(/^www\./, '')
  const isInternalReferrer = referrer === ownHost

  const clickId = CLICK_ID_PARAMS.find((p) => params.has(p)) ?? ''
  const source = get('utm_source')
  const medium = get('utm_medium')

  // A reload or same-site navigation with no campaign info isn't a new touch
  if (isInternalReferrer && !source && !medium && !clickId) return null

  const base = {
    source,
    medium,
    campaign: get('utm_campaign'),
    term: get('utm_term'),
    content: get('utm_content'),
    clickId,
    referrer: isInternalReferrer ? '' : referrer,
    landingPage: (window.location.pathname + window.location.search).slice(0, 300),
    timestamp: new Date().toISOString(),
  }
  return { ...base, channel: classifyChannel(base) }
}

/**
 * Call once per page load. First touch is set once and never overwritten.
 * Last touch is updated by every non-direct visit (direct visits don't erase a known source),
 * matching GA's "last non-direct click" model.
 */
export function recordTouch() {
  if (typeof window === 'undefined') return
  const touch = currentTouch()
  if (!touch) return

  if (!readTouch(FIRST_KEY)) writeTouch(FIRST_KEY, touch)
  if (touch.channel !== 'Direct' || !readTouch(LAST_KEY)) writeTouch(LAST_KEY, touch)
}

/** Attribution payload to include in form submissions. */
export function getAttribution(): Attribution {
  if (typeof window === 'undefined') return { firstTouch: null, lastTouch: null, submittedFrom: '' }
  return {
    firstTouch: readTouch(FIRST_KEY),
    lastTouch: readTouch(LAST_KEY),
    submittedFrom: window.location.pathname,
  }
}

// ─── Server side ─────────────────────────────────────────────────────────────

const clean = (v: unknown, max = 200) => (typeof v === 'string' ? v.replace(/[\r\n\0]/g, ' ').trim().slice(0, max) : '')

function sanitizeTouch(raw: unknown): Touch | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const ts = clean(r.timestamp, 40)
  const base = {
    source: clean(r.source),
    medium: clean(r.medium),
    campaign: clean(r.campaign),
    term: clean(r.term),
    content: clean(r.content),
    clickId: CLICK_ID_PARAMS.includes(r.clickId as (typeof CLICK_ID_PARAMS)[number]) ? (r.clickId as string) : '',
    referrer: clean(r.referrer, 120),
    landingPage: clean(r.landingPage, 300),
    timestamp: Number.isNaN(Date.parse(ts)) ? '' : ts,
  }
  // Re-classify server-side — never trust a client-provided channel
  return { ...base, channel: classifyChannel(base) }
}

/** Validates the untrusted attribution object from a request body. */
export function sanitizeAttribution(raw: unknown): Attribution {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  return {
    firstTouch: sanitizeTouch(r.firstTouch),
    lastTouch: sanitizeTouch(r.lastTouch),
    submittedFrom: clean(r.submittedFrom, 200),
  }
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function fmtDate(iso: string) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-US', {
    timeZone: 'America/New_York',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function touchRows(t: Touch | null): string[] {
  if (!t) return ['<em>Not captured</em>', '—', '—', '—', '—', '—']
  const sourceMedium = [t.source || t.referrer || '(direct)', t.medium || (t.referrer ? 'referral' : '(none)')].join(' / ')
  const campaign = [t.campaign, t.term && `term: ${t.term}`, t.content && `content: ${t.content}`].filter(Boolean).join(' · ')
  return [
    `<strong>${esc(t.channel)}</strong>`,
    esc(sourceMedium) + (t.clickId ? ` <span style="color:#6B7066">(${esc(t.clickId)})</span>` : ''),
    campaign ? esc(campaign) : '—',
    t.referrer ? esc(t.referrer) : '—',
    t.landingPage ? esc(t.landingPage) : '—',
    esc(fmtDate(t.timestamp)),
  ]
}

/** Email-safe HTML block for team notification emails. */
export function buildAttributionHtml(a: Attribution): string {
  const labels = ['Channel', 'Source / Medium', 'Campaign', 'Referrer', 'Landing Page', 'Date']
  const first = touchRows(a.firstTouch)
  const last = touchRows(a.lastTouch)
  const cell = 'padding:8px 10px;border-bottom:1px solid #E3EBDF;font-size:13px;vertical-align:top;color:#1A3D21'

  let daysToConvert = ''
  if (a.firstTouch?.timestamp) {
    const days = Math.floor((Date.now() - Date.parse(a.firstTouch.timestamp)) / 86_400_000)
    daysToConvert = days <= 0 ? 'Same day' : `${days} day${days === 1 ? '' : 's'}`
  }

  return `
    <div style="background:#FFFFFF;border:1px solid #C8DFC0;border-radius:4px;padding:20px;margin-bottom:30px;font-family:Arial,sans-serif">
      <h2 style="color:#1A3D21;font-size:16px;margin:0 0 15px 0">Lead Attribution</h2>
      <table style="width:100%;border-collapse:collapse">
        <tr>
          <th style="${cell};text-align:left;width:26%;color:#6B7066;font-weight:normal"></th>
          <th style="${cell};text-align:left;color:#009440;text-transform:uppercase;letter-spacing:0.08em;font-size:11px">First Touch</th>
          <th style="${cell};text-align:left;color:#009440;text-transform:uppercase;letter-spacing:0.08em;font-size:11px">Last Touch</th>
        </tr>
        ${labels
          .map(
            (label, i) => `
        <tr>
          <td style="${cell};font-weight:bold">${label}</td>
          <td style="${cell}">${first[i]}</td>
          <td style="${cell}">${last[i]}</td>
        </tr>`
          )
          .join('')}
      </table>
      <p style="margin:12px 0 0 0;font-size:12px;color:#6B7066">
        Submitted from: <strong>${a.submittedFrom ? esc(a.submittedFrom) : '—'}</strong>
        ${daysToConvert ? ` &nbsp;·&nbsp; Time since first visit: <strong>${daysToConvert}</strong>` : ''}
      </p>
    </div>`
}
