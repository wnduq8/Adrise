import { Hono } from 'hono'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'
import { eq, and, sql } from 'drizzle-orm'
import { extractActionValue } from '@egnis/core-meta-ads'
import { createD1Client, emaUsers, ads, adsets, adCreatives, adVideos, campaigns as campaignsTable, dailyInsights, slackConfig, competitorAds, encrypt, decrypt } from '@egnis/infra-d1'
import {
  isAllowedDomain,
  computeSessionExpiry,
  SESSION_TTL_SECONDS,
  OAUTH_STATE_TTL_SECONDS,
} from '@egnis/core-auth'
import { appRouter } from './trpc/app-router'
import {
  parseCookie,
  decodeJwtPayload,
  resolveSessionUser,
  setSessionCookie,
  clearSessionCookie,
} from './auth/helpers'

/**
 * Custom server entry point.
 * Hono handles auth + tRPC routes; TanStack Start handles SSR.
 */
const startHandler = createStartHandler(defaultStreamHandler)

type Bindings = {
  DB: D1Database
  KV: KVNamespace
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  ENCRYPTION_SECRET: string
}

const app = new Hono<{ Bindings: Bindings }>()

const isLocal = (c: { req: { url: string } }) =>
  new URL(c.req.url).hostname === 'localhost'

/* ──── Auth Routes ──── */

/** Step 1: Redirect to Google OAuth consent */
app.get('/api/auth/login', async (c) => {
  const state = crypto.randomUUID()
  await c.env.KV.put(`oauth-state:${state}`, '1', { expirationTtl: OAUTH_STATE_TTL_SECONDS })

  const redirectUri = `${new URL(c.req.url).origin}/api/auth/callback/google`
  const params = new URLSearchParams({
    client_id: c.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    hd: 'egnis.kr',
    prompt: 'select_account',
  })

  return c.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)
})

/** Step 2: Google callback — exchange code, validate, create session */
app.get('/api/auth/callback/google', async (c) => {
  const code = c.req.query('code')
  const state = c.req.query('state')

  if (!code || !state) {
    return c.text('Missing code or state', 400)
  }

  // Validate state (CSRF protection)
  const storedState = await c.env.KV.get(`oauth-state:${state}`)
  if (!storedState) {
    return c.text('Invalid or expired state', 403)
  }
  await c.env.KV.delete(`oauth-state:${state}`)

  // Exchange code for tokens
  const redirectUri = `${new URL(c.req.url).origin}/api/auth/callback/google`
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: c.env.GOOGLE_CLIENT_ID,
      client_secret: c.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  if (!tokenRes.ok) {
    return c.text('Token exchange failed', 500)
  }

  const tokenData = await tokenRes.json<{ id_token?: string }>()
  if (!tokenData.id_token) {
    return c.text('No id_token in response', 500)
  }

  // Decode id_token payload
  const payload = decodeJwtPayload(tokenData.id_token)
  const email = payload.email as string | undefined
  const name = payload.name as string | undefined
  const sub = payload.sub as string | undefined
  const hd = payload.hd as string | undefined

  if (!email || !sub) {
    return c.text('Invalid token payload', 400)
  }

  // Domain check
  if (hd !== 'egnis.kr' || !isAllowedDomain(email)) {
    return c.html(
      '<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>접근 불가</h2><p>@egnis.kr 워크스페이스 계정만 사용 가능합니다.</p><a href="/login">돌아가기</a></body></html>',
      403,
    )
  }

  // Upsert user in D1
  const d1 = createD1Client(c.env.DB)
  const existing = await d1
    .select()
    .from(emaUsers)
    .where(eq(emaUsers.email, email))
    .limit(1)

  let userRole: string = 'viewer'

  if (existing.length === 0) {
    // First login — create user
    await d1.insert(emaUsers).values({
      userId: sub,
      email,
      name: name ?? email.split('@')[0],
      role: 'viewer',
      isActive: true,
    })
  } else {
    const user = existing[0]
    if (!user.isActive) {
      return c.html(
        '<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>계정 비활성화</h2><p>계정이 비활성화되었습니다. 관리자에게 문의하세요.</p><a href="/login">돌아가기</a></body></html>',
        403,
      )
    }
    userRole = user.role
    // Update name on login
    await d1
      .update(emaUsers)
      .set({ name: name ?? user.name, updatedAt: new Date().toISOString() })
      .where(eq(emaUsers.email, email))
  }

  // Create KV session
  const sessionId = crypto.randomUUID()
  const sessionData = JSON.stringify({
    userId: existing.length > 0 ? existing[0].userId : sub,
    email,
    name: name ?? email.split('@')[0],
    role: userRole,
    expiresAt: computeSessionExpiry(),
  })

  await c.env.KV.put(`session:${sessionId}`, sessionData, {
    expirationTtl: SESSION_TTL_SECONDS,
  })

  // Set cookie and redirect
  return new Response(null, {
    status: 302,
    headers: {
      Location: '/dashboard',
      'Set-Cookie': setSessionCookie(sessionId, isLocal(c)),
    },
  })
})

/** Logout — delete session */
app.post('/api/auth/logout', async (c) => {
  const cookies = parseCookie(c.req.raw.headers.get('Cookie'))
  const sessionId = cookies['session']

  if (sessionId) {
    await c.env.KV.delete(`session:${sessionId}`)
  }

  return new Response(JSON.stringify({ success: true }), {
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': clearSessionCookie(isLocal(c)),
    },
  })
})

/** Get current user */
app.get('/api/auth/me', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  return c.json({ user })
})

/* ──── Admin API Routes ──── */

/** Save Slack Bot Token — 워크스페이스 전체 1개, AES-GCM 암호화 (admin only) */
app.post('/api/admin/slack-bot-token', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user || user.role !== 'admin') return c.json({ error: 'Forbidden' }, 403)

  const body = await c.req.json<{ token: string }>()
  if (!body.token) return c.json({ error: 'token required' }, 400)

  const d1 = createD1Client(c.env.DB)
  const { encrypted, iv } = await encrypt(body.token, c.env.ENCRYPTION_SECRET)

  await d1.delete(slackConfig).where(and(eq(slackConfig.type, 'bot_token'), eq(slackConfig.accountId, '_global')))
  await d1.insert(slackConfig).values({
    type: 'bot_token',
    accountId: '_global',
    value: encrypted,
    iv,
    updatedAt: new Date().toISOString(),
  })
  return c.json({ success: true })
})

/** Get Slack Bot Token 존재 여부 (admin only, 토큰 값은 마스킹) */
app.get('/api/admin/slack-bot-token', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user || user.role !== 'admin') return c.json({ error: 'Forbidden' }, 403)

  const d1 = createD1Client(c.env.DB)
  const row = (await d1.select().from(slackConfig).where(and(eq(slackConfig.type, 'bot_token'), eq(slackConfig.accountId, '_global'))).limit(1))[0]

  if (!row) return c.json({ exists: false, maskedToken: '' })

  // Decrypt to show masked version
  try {
    const token = await decrypt(row.value, row.iv!, c.env.ENCRYPTION_SECRET)
    const masked = token.slice(0, 10) + '...' + token.slice(-4)
    return c.json({ exists: true, maskedToken: masked })
  } catch {
    return c.json({ exists: true, maskedToken: 'xoxb-***' })
  }
})

/** Delete Slack Bot Token (admin only) */
app.delete('/api/admin/slack-bot-token', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user || user.role !== 'admin') return c.json({ error: 'Forbidden' }, 403)

  const d1 = createD1Client(c.env.DB)
  await d1.delete(slackConfig).where(and(eq(slackConfig.type, 'bot_token'), eq(slackConfig.accountId, '_global')))
  return c.json({ success: true })
})

/** Save channel ID for an account (admin only) */
app.post('/api/admin/slack-channel', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user || user.role !== 'admin') return c.json({ error: 'Forbidden' }, 403)

  const body = await c.req.json<{ accountId: string; channelId: string }>()
  if (!body.accountId || !body.channelId) return c.json({ error: 'accountId and channelId required' }, 400)

  const d1 = createD1Client(c.env.DB)
  await d1.delete(slackConfig).where(and(eq(slackConfig.type, 'channel'), eq(slackConfig.accountId, body.accountId)))
  await d1.insert(slackConfig).values({
    type: 'channel',
    accountId: body.accountId,
    value: body.channelId,
    updatedAt: new Date().toISOString(),
  })
  return c.json({ success: true })
})

/** Get channel IDs for all accounts (admin only) */
app.get('/api/admin/slack-channels', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user || user.role !== 'admin') return c.json({ error: 'Forbidden' }, 403)

  const d1 = createD1Client(c.env.DB)
  const rows = await d1.select().from(slackConfig).where(eq(slackConfig.type, 'channel'))
  const channels: Record<string, string> = {}
  for (const r of rows) channels[r.accountId] = r.value
  return c.json({ channels })
})

/* ──── Share Routes ──── */

/** Create a public share link for an ad (requires login) */
app.post('/api/share/create', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const body = await c.req.json<{ adId?: string; competitorAdId?: number; dateStart?: string; dateEnd?: string }>()
  if (!body.adId && !body.competitorAdId) return c.json({ error: 'adId or competitorAdId required' }, 400)

  const token = crypto.randomUUID()
  await c.env.KV.put(
    `share:${token}`,
    JSON.stringify({
      adId: body.adId ?? null,
      competitorAdId: body.competitorAdId ?? null,
      dateStart: body.dateStart ?? null,
      dateEnd: body.dateEnd ?? null,
      createdBy: user.email,
      createdAt: new Date().toISOString(),
    }),
    { expirationTtl: 7 * 24 * 60 * 60 },
  )

  const origin = new URL(c.req.url).origin
  return c.json({ url: `${origin}/share/${token}` })
})

/** Serve OG metadata for share links (Slack unfurl) */
app.get('/share/:token', async (c) => {
  const token = c.req.param('token')
  const raw = await c.env.KV.get(`share:${token}`)

  if (!raw) {
    return c.html(
      '<html><head><title>만료된 링크</title></head><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>만료된 링크</h2><p>이 공유 링크는 만료되었습니다.</p><a href="https://ads.egnis.net">Egnis Ads로 이동</a></body></html>',
      404,
    )
  }

  const shareData = JSON.parse(raw) as { adId?: string; competitorAdId?: number }
  const d1 = createD1Client(c.env.DB)

  let title = ''
  let thumbnailUrl = ''
  let videoUrl = ''
  let campaignName = ''

  if (shareData.competitorAdId) {
    // 경쟁사 광고
    const compAd = (await d1.select().from(competitorAds).where(eq(competitorAds.id, shareData.competitorAdId)).limit(1))[0]
    if (!compAd) {
      return c.html('<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>광고를 찾을 수 없습니다</h2></body></html>', 404)
    }
    title = compAd.brandName
    thumbnailUrl = compAd.r2PosterUrl ?? ''
    if (!thumbnailUrl && compAd.images) {
      try { const imgs = JSON.parse(compAd.images); thumbnailUrl = imgs[0]?.url ?? '' } catch { /* ignore */ }
    }
    videoUrl = compAd.r2VideoUrl ?? ''
    if (!videoUrl && compAd.videos) {
      try { const vids = JSON.parse(compAd.videos); videoUrl = vids[0]?.url ?? '' } catch { /* ignore */ }
    }
    campaignName = `경쟁사 광고 — ${compAd.brandName}`
  } else if (shareData.adId) {
    // 기존 Meta 광고
    const ad = (await d1.select().from(ads).where(eq(ads.adId, shareData.adId)).limit(1))[0]
    if (!ad) {
      return c.html('<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>광고를 찾을 수 없습니다</h2></body></html>', 404)
    }

    // 관련 데이터 병렬 조회
    const [ogCreative, ogCampaign] = await Promise.all([
      ad.creativeId
        ? d1.select().from(adCreatives).where(eq(adCreatives.creativeId, ad.creativeId)).limit(1).then(r => r[0] ?? null)
        : Promise.resolve(null),
      ad.campaignId
        ? d1.select().from(campaignsTable).where(eq(campaignsTable.campaignId, ad.campaignId)).limit(1).then(r => r[0] ?? null)
        : Promise.resolve(null),
    ])
    const ogVideo = ogCreative?.videoId
      ? (await d1.select().from(adVideos).where(eq(adVideos.videoId, ogCreative.videoId)).limit(1))[0] ?? null
      : null

    title = ogCreative?.title || ad.name
    thumbnailUrl = ogCreative?.r2ImageUrl ?? ogCreative?.imageUrl ?? ogVideo?.r2PictureUrl ?? ogVideo?.pictureUrl ?? ogCreative?.r2ThumbnailUrl ?? ogCreative?.thumbnailUrl ?? ''
    videoUrl = ogVideo?.r2SourceUrl ?? ogVideo?.sourceUrl ?? ''
    campaignName = ogCampaign?.name || ''
  } else {
    return c.html('<html><body style="font-family:sans-serif;text-align:center;padding:60px"><h2>광고를 찾을 수 없습니다</h2></body></html>', 404)
  }

  // Let TanStack Start handle the actual page rendering
  // Just inject OG tags via the SSR catch-all
  // For Slack unfurl, we need OG tags in the initial HTML response
  const ua = c.req.header('User-Agent') || ''
  const isBot = /Slackbot|facebookexternalhit|Twitterbot|LinkedInBot|WhatsApp/i.test(ua)

  if (isBot) {
    // Return minimal HTML with OG tags for Slack unfurl
    return c.html(`<!DOCTYPE html>
<html>
<head>
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="캠페인: ${escapeHtml(campaignName)}" />
  <meta property="og:image" content="${escapeHtml(thumbnailUrl)}" />
  <meta property="og:type" content="video.other" />
  ${videoUrl ? `<meta property="og:video" content="${escapeHtml(videoUrl)}" />` : ''}
  <meta property="og:url" content="https://ads.egnis.net/share/${token}" />
  <meta property="og:site_name" content="Egnis Ads" />
</head>
<body></body>
</html>`)
  }

  // For real users, pass through to TanStack Start SSR
  return startHandler(c.req.raw)
})

/** API endpoint for share page — returns full ad detail (same as getAdDetail) */
app.get('/api/share/:token/data', async (c) => {
  const token = c.req.param('token')
  const raw = await c.env.KV.get(`share:${token}`)
  if (!raw) return c.json({ error: 'expired' }, 404)

  const shareData = JSON.parse(raw) as { adId?: string; competitorAdId?: number; dateStart?: string; dateEnd?: string }
  const d1 = createD1Client(c.env.DB)

  // 경쟁사 광고 공유
  if (shareData.competitorAdId) {
    const compAd = (await d1.select().from(competitorAds).where(eq(competitorAds.id, shareData.competitorAdId)).limit(1))[0]
    if (!compAd) return c.json({ error: 'not found' }, 404)

    let thumbUrl = compAd.r2PosterUrl ?? ''
    if (!thumbUrl && compAd.images) {
      try { const imgs = JSON.parse(compAd.images); thumbUrl = imgs[0]?.url ?? '' } catch { /* ignore */ }
    }
    let vidUrl: string | null = compAd.r2VideoUrl ?? null
    if (!vidUrl && compAd.videos) {
      try { const vids = JSON.parse(compAd.videos); vidUrl = vids[0]?.url ?? null } catch { /* ignore */ }
    }
    let platforms: string[] = []
    if (compAd.platforms) {
      try { platforms = JSON.parse(compAd.platforms) } catch { /* ignore */ }
    }

    return c.json({
      id: String(compAd.id),
      name: compAd.brandName,
      type: compAd.mediaType === 'video' ? 'video' : 'image',
      thumbnailUrl: thumbUrl,
      videoSourceUrl: vidUrl,
      campaignName: `경쟁사 — ${compAd.brandName}`,
      adsetName: '',
      title: compAd.brandName,
      body: compAd.body,
      callToAction: null,
      linkUrl: compAd.ctaLink,
      effectiveStatus: compAd.isActive ? 'ACTIVE' : 'INACTIVE',
      createdTime: compAd.adStartDate,
      videoLength: null,
      objective: null,
      optimizationGoal: null,
      impressions: 0, ctr: 0, linkClicks: 0, cpc: 0, spend: 0, cpm: 0,
      reach: null, frequency: null, conversions: 0, roas: 0, engagement: null,
      videoPlays: null, videoP25: null, videoP50: null, videoP75: null, videoP100: null,
      avgWatchTime: null, costPerThruplay: null, dailyTrend: null,
      // 경쟁사 전용 필드
      isCompetitor: true,
      platforms,
      adStartDate: compAd.adStartDate,
      libraryId: compAd.libraryId,
      defaultDateStart: null,
      defaultDateEnd: null,
    })
  }

  // 기존 Meta 광고 공유
  // Allow query param override for date range
  const dateStart = c.req.query('dateStart') ?? shareData.dateStart ?? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  const dateEnd = c.req.query('dateEnd') ?? shareData.dateEnd ?? new Date().toISOString().split('T')[0]
  const trendStart = new Date(new Date(dateEnd).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const ad = (await d1.select().from(ads).where(eq(ads.adId, shareData.adId!)).limit(1))[0]
  if (!ad) return c.json({ error: 'not found' }, 404)

  // 관련 데이터 병렬 조회 (순차 5쿼리 → 병렬)
  const [creative, video, campaign, adsetRow] = await Promise.all([
    ad.creativeId
      ? d1.select().from(adCreatives).where(eq(adCreatives.creativeId, ad.creativeId)).limit(1).then(r => r[0] ?? null)
      : Promise.resolve(null),
    ad.creativeId
      ? d1.select().from(adCreatives).where(eq(adCreatives.creativeId, ad.creativeId)).limit(1).then(async (cRows) => {
          const c = cRows[0]
          return c?.videoId
            ? d1.select().from(adVideos).where(eq(adVideos.videoId, c.videoId)).limit(1).then(r => r[0] ?? null)
            : null
        })
      : Promise.resolve(null),
    ad.campaignId
      ? d1.select().from(campaignsTable).where(eq(campaignsTable.campaignId, ad.campaignId)).limit(1).then(r => r[0] ?? null)
      : Promise.resolve(null),
    ad.adsetId
      ? d1.select().from(adsets).where(eq(adsets.adsetId, ad.adsetId)).limit(1).then(r => r[0] ?? null)
      : Promise.resolve(null),
  ])

  // Aggregate insights for date range
  const insightRows = await d1.select().from(dailyInsights).where(
    and(
      eq(dailyInsights.adId, shareData.adId!),
      eq(dailyInsights.level, 'ad'),
      sql`${dailyInsights.dateStart} >= ${dateStart}`,
      sql`${dailyInsights.dateStart} <= ${dateEnd}`,
    ),
  )

  const parseVideoMetric = (json: string | null): number => {
    if (!json) return 0
    try {
      const arr = JSON.parse(json) as { value: string }[]
      return arr.length > 0 ? parseFloat(arr[0].value) : 0
    } catch { return 0 }
  }

  let totalSpend = 0, totalImp = 0, totalClicks = 0, totalReach = 0
  let totalConv = 0, totalRevenue = 0, totalEngagement = 0
  let totalPlays = 0, totalP25 = 0, totalP50 = 0, totalP75 = 0, totalP100 = 0
  let avgWatchSum = 0, avgWatchCount = 0

  for (const row of insightRows) {
    totalSpend += row.spend ?? 0
    totalImp += row.impressions ?? 0
    totalClicks += row.clicks ?? 0
    totalReach += row.reach ?? 0
    totalConv += extractActionValue(row.actions, 'omni_purchase')
    totalRevenue += extractActionValue(row.actionValues, 'omni_purchase')
    totalEngagement += row.inlinePostEngagement ?? 0
    totalPlays += parseVideoMetric(row.videoPlayActions)
    totalP25 += parseVideoMetric(row.videoP25WatchedActions)
    totalP50 += parseVideoMetric(row.videoP50WatchedActions)
    totalP75 += parseVideoMetric(row.videoP75WatchedActions)
    totalP100 += parseVideoMetric(row.videoP100WatchedActions)
    const avgW = parseVideoMetric(row.videoAvgTimeWatchedActions)
    if (avgW > 0) { avgWatchSum += avgW; avgWatchCount++ }
  }

  // Daily trend
  const trendRows = insightRows.filter((r) => r.dateStart >= trendStart)
  const trendMap = new Map<string, { impressions: number; linkClicks: number }>()
  for (const row of trendRows) {
    const d = row.dateStart
    const existing = trendMap.get(d) ?? { impressions: 0, linkClicks: 0 }
    existing.impressions += row.impressions ?? 0
    existing.linkClicks += row.clicks ?? 0
    trendMap.set(d, existing)
  }
  const dailyTrend = [...trendMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, stats]) => ({ date, impressions: stats.impressions, linkClicks: stats.linkClicks }))

  const isVideo = !!creative?.videoId
  const frequency = totalReach > 0 ? totalImp / totalReach : 0

  // Extract link URL from object_story_spec
  let linkUrl: string | null = creative?.linkUrl ?? null
  if (!linkUrl && creative?.objectStorySpec) {
    try {
      const spec = JSON.parse(creative.objectStorySpec)
      linkUrl = spec?.video_data?.call_to_action?.value?.link ?? spec?.link_data?.link ?? null
    } catch {}
  }

  return c.json({
    id: ad.adId,
    name: ad.name,
    type: isVideo ? 'video' : 'image',
    thumbnailUrl: creative?.r2ImageUrl ?? creative?.imageUrl ?? video?.r2PictureUrl ?? video?.pictureUrl ?? creative?.r2ThumbnailUrl ?? creative?.thumbnailUrl ?? '',
    videoSourceUrl: video?.r2SourceUrl ?? video?.sourceUrl ?? null,
    campaignName: campaign?.name ?? '',
    adsetName: adsetRow?.name ?? '',
    title: creative?.title ?? null,
    body: creative?.body ?? null,
    callToAction: creative?.callToActionType ?? null,
    linkUrl,
    effectiveStatus: ad.effectiveStatus ?? null,
    createdTime: ad.createdTime ?? null,
    videoLength: video?.length ?? null,
    objective: campaign?.objective ?? null,
    optimizationGoal: adsetRow?.optimizationGoal ?? null,
    impressions: totalImp,
    ctr: totalImp > 0 ? (totalClicks / totalImp) * 100 : 0,
    linkClicks: totalClicks,
    cpc: totalClicks > 0 ? totalSpend / totalClicks : 0,
    spend: totalSpend,
    cpm: totalImp > 0 ? (totalSpend / totalImp) * 1000 : 0,
    reach: totalReach || null,
    frequency: frequency || null,
    conversions: totalConv,
    roas: totalSpend > 0 ? totalRevenue / totalSpend : 0,
    engagement: totalEngagement || null,
    videoPlays: totalPlays || null,
    videoP25: totalP25 || null,
    videoP50: totalP50 || null,
    videoP75: totalP75 || null,
    videoP100: totalP100 || null,
    avgWatchTime: avgWatchCount > 0 ? avgWatchSum / avgWatchCount : null,
    costPerThruplay: null,
    dailyTrend: dailyTrend.length > 0 ? dailyTrend : null,
    // Share metadata
    defaultDateStart: shareData.dateStart ?? dateStart,
    defaultDateEnd: shareData.dateEnd ?? dateEnd,
  })
})

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/* ──── Collector Proxy ──── */

const COLLECTOR_URL = 'https://egnis-marketing-collector.egnis.workers.dev'

app.post('/api/competitor-collect/:brandId', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  const brandId = c.req.param('brandId')
  try {
    const res = await fetch(`${COLLECTOR_URL}/competitor-collect/${brandId}`, { method: 'POST' })
    const body = await res.json()
    return c.json(body as Record<string, unknown>, res.status as 200)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return c.json({ error: 'collector_unavailable', message: msg }, 502)
  }
})

app.post('/api/competitor-backfill', async (c) => {
  const user = await resolveSessionUser(c.env.KV, c.req.raw)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)

  try {
    const res = await fetch(`${COLLECTOR_URL}/competitor-backfill`, { method: 'POST' })
    const body = await res.json()
    return c.json(body as Record<string, unknown>, res.status as 200)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return c.json({ error: 'collector_unavailable', message: msg }, 502)
  }
})

/* ──── tRPC Routes ──── */

app.all('/api/trpc/*', async (c) => {
  const d1 = createD1Client(c.env.DB)
  const user = await resolveSessionUser(c.env.KV, c.req.raw)

  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: c.req.raw,
    router: appRouter,
    createContext: () => ({ d1, kv: c.env.KV, user, encryptionSecret: c.env.ENCRYPTION_SECRET }),
  })
})

/* ──── SSR Catch-all ──── */

app.all('*', (c) => {
  return startHandler(c.req.raw)
})

export default {
  fetch: app.fetch,
}
