# Phase 4a: 대시보드 재구성 + 소재 카드 그리드 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 대시보드를 영상 소재 중심으로 재구성하고, KPI 서머리 바와 소재 카드 그리드 뷰를 추가한다.

**Architecture:** 신규 컴포넌트 2개(KpiSummaryBar, CreativeCardGrid) 생성 → dashboard.tsx 레이아웃 전면 재구성 (FunnelBanner/KPI그리드/ScatterChart/CreativeTable 제거, 서머리바+캐러셀+추이차트+카드그리드로 교체).

**Tech Stack:** React, MUI, ECharts, TanStack Query, dayjs

**Spec:** `docs/superpowers/specs/2026-04-05-phase4a-dashboard-redesign.md`

---

### Task 1: KpiSummaryBar 컴포넌트

**Files:**
- Create: `apps/web/src/components/common/KpiSummaryBar.tsx`

- [ ] **Step 1: 파일 생성**

```typescript
// apps/web/src/components/common/KpiSummaryBar.tsx
import { Box, Card, Divider, Typography } from '@mui/material'

interface KpiSummaryItem {
  label: string
  value: string
  change?: number
  positiveIsGood?: boolean
}

interface KpiSummaryBarProps {
  items: KpiSummaryItem[]
}

/**
 * Horizontal KPI summary bar — 핵심 지표 4개를 1줄에 표시.
 * 반응형: md+ 수평 1줄, xs/sm 2x2 그리드.
 */
export function KpiSummaryBar({ items }: KpiSummaryBarProps) {
  return (
    <Card sx={{ px: 2, py: 1.5 }}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: `repeat(${items.length}, 1fr)` },
          gap: { xs: 1.5, md: 0 },
        }}
      >
        {items.map((item, idx) => {
          const isPositive = item.change !== undefined && item.change >= 0
          const isGood = (item.positiveIsGood ?? true) ? isPositive : !isPositive
          const changeColor = item.change !== undefined ? (isGood ? '#10B981' : '#EF4444') : undefined

          return (
            <Box
              key={item.label}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: { xs: 0, md: 2 },
              }}
            >
              {/* Divider between items (desktop only, not before first) */}
              {idx > 0 && (
                <Divider
                  orientation="vertical"
                  flexItem
                  sx={{ display: { xs: 'none', md: 'block' }, mr: 2 }}
                />
              )}

              <Box sx={{ flex: 1 }}>
                <Typography
                  sx={{
                    fontSize: '0.6875rem',
                    color: 'text.secondary',
                    fontWeight: 500,
                    lineHeight: 1.2,
                    mb: 0.25,
                  }}
                >
                  {item.label}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: '1.25rem',
                      lineHeight: 1.2,
                      color: 'text.primary',
                    }}
                  >
                    {item.value}
                  </Typography>

                  {item.change !== undefined && (
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: '0.6875rem',
                        color: changeColor,
                        lineHeight: 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {isPositive ? '▲' : '▼'} {Math.abs(item.change).toFixed(1)}%
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )
        })}
      </Box>
    </Card>
  )
}
```

---

### Task 2: CreativeCardGrid 컴포넌트

**Files:**
- Create: `apps/web/src/components/creative/CreativeCardGrid.tsx`

- [ ] **Step 1: 파일 생성**

```typescript
// apps/web/src/components/creative/CreativeCardGrid.tsx
import { useState, useMemo } from 'react'
import { Box, Card, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { HoverVideoThumbnail } from './HoverVideoThumbnail'
import { fmtPct } from '@adrise/core-meta-ads'
import { krwCompact } from '@adrise/core-formatting'

export interface CreativeCardItem {
  adId: string
  name: string
  type: 'video' | 'image'
  thumbnailUrl: string
  videoSourceUrl?: string | null
  campaignName: string
  spend: number
  ctr: number
  roas: number
  conversions: number
  impressions: number
}

interface CreativeCardGridProps {
  items: CreativeCardItem[]
  onCardClick: (adId: string) => void
}

type SortKey = 'spend' | 'ctr' | 'roas' | 'conversions'

/**
 * 소재 카드 그리드 — 썸네일 + 핵심 지표 카드형.
 * 정렬: 지출(기본) / CTR / ROAS / 전환수
 */
export function CreativeCardGrid({ items, onCardClick }: CreativeCardGridProps) {
  const [sortBy, setSortBy] = useState<SortKey>('spend')

  const sorted = useMemo(() => {
    return [...items].sort((a, b) => b[sortBy] - a[sortBy])
  }, [items, sortBy])

  return (
    <Box>
      {/* Sort controls */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1.5 }}>
        <ToggleButtonGroup
          value={sortBy}
          exclusive
          onChange={(_, v) => v && setSortBy(v)}
          size="small"
        >
          <ToggleButton value="spend">지출</ToggleButton>
          <ToggleButton value="ctr">CTR</ToggleButton>
          <ToggleButton value="roas">ROAS</ToggleButton>
          <ToggleButton value="conversions">전환</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Card grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(4, 1fr)',
            lg: 'repeat(6, 1fr)',
          },
          gap: 1.5,
        }}
      >
        {sorted.map((item) => (
          <CreativeCard
            key={item.adId}
            item={item}
            onClick={() => onCardClick(item.adId)}
          />
        ))}
      </Box>

      {items.length === 0 && (
        <Typography sx={{ textAlign: 'center', py: 6, color: 'text.secondary', fontSize: '0.8125rem' }}>
          선택한 기간에 노출이 발생한 소재가 없습니다.
        </Typography>
      )}
    </Box>
  )
}

/* ──── Individual Card ──── */

function CreativeCard({
  item,
  onClick,
}: {
  item: CreativeCardItem
  onClick: () => void
}) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  return (
    <Card
      onClick={() => !isFullscreen && onClick()}
      sx={{
        cursor: 'pointer',
        transition: 'transform 0.15s, box-shadow 0.15s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      {/* Thumbnail */}
      <HoverVideoThumbnail
        id={item.adId}
        type={item.type}
        thumbnailUrl={item.thumbnailUrl}
        videoSourceUrl={item.videoSourceUrl ?? undefined}
        height={140}
        onFullscreenChange={setIsFullscreen}
      />

      {/* Info */}
      <Box sx={{ p: 1.25 }}>
        {/* Campaign name */}
        <Typography
          sx={{
            fontSize: '0.625rem',
            color: 'text.secondary',
            lineHeight: 1.2,
            mb: 0.5,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.campaignName}
        </Typography>

        {/* Metrics */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          <MetricRow label="CTR" value={fmtPct(item.ctr)} />
          <MetricRow label="ROAS" value={`${(item.roas * 100).toFixed(0)}%`} />
        </Box>

        {/* Spend */}
        <Typography
          sx={{
            fontSize: '0.6875rem',
            fontWeight: 600,
            color: 'text.primary',
            mt: 0.75,
          }}
        >
          {krwCompact(item.spend)} 지출
        </Typography>
      </Box>
    </Card>
  )
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>{label}</Typography>
      <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600, color: 'text.primary' }}>{value}</Typography>
    </Box>
  )
}
```

---

### Task 3: Dashboard 레이아웃 재구성

**Files:**
- Modify: `apps/web/src/routes/dashboard.tsx`

이 파일은 변경이 크므로 전체 교체합니다.

- [ ] **Step 1: 전체 교체**

```typescript
import {useState, useMemo, useCallback} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {useQuery} from "@tanstack/react-query";
import {Box, Card, CircularProgress, Tooltip, Typography, useTheme} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import type {EChartsOption} from "echarts";
import dayjs from "dayjs";

import {trpc} from "../trpc/client";
import {calcCtr, calcCvr, calcCpa, calcRoas, calcAdCostRatio, fmtPct, fmtMultiplier} from "@adrise/core-meta-ads";
import {krwCompact} from "@adrise/core-formatting";
import {useActiveAccount} from "../hooks/useActiveAccount";
import {DateRangeContext} from "../hooks/useDateRange";
import {DateRangePicker, presetToDateRange} from "../components/common/DateRangePicker";
import type {DatePreset, DateRange} from "../components/common/DateRangePicker";
import {KpiSummaryBar} from "../components/common/KpiSummaryBar";
import {EChartWrapper} from "../components/charts/EChartWrapper";
import {CreativeCarousel} from "../components/creative/CreativeCarousel";
import type {CarouselCreative} from "../components/creative/CreativeCarousel";
import {CreativeCardGrid} from "../components/creative/CreativeCardGrid";
import type {CreativeCardItem} from "../components/creative/CreativeCardGrid";
import {CreativeDetailPanel} from "../components/creative/CreativeDetailPanel";
import type {CreativeDetail} from "../components/creative/CreativeDetailPanel";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

/* ──── Dashboard page component ──── */

function DashboardPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const {accountId} = useActiveAccount();
  const [selectedAdId, setSelectedAdId] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState<DatePreset>("7d");
  const [dateRange, setDateRange] = useState<DateRange>(presetToDateRange("7d"));

  const handleDateChange = useCallback((preset: DatePreset, range: DateRange) => {
    setDatePreset(preset);
    setDateRange(range);
  }, []);

  /* ──── tRPC queries ──── */

  const availableDatesQuery = useQuery({
    ...trpc.dashboard.getAvailableDates.queryOptions({accountId: accountId!}),
    enabled: !!accountId,
    staleTime: 5 * 60 * 1000,
  });

  const {dateStart, dateEnd} = dateRange;

  const todayActiveCampaignsQuery = useQuery({
    ...trpc.dashboard.getTodayActiveCampaigns.queryOptions({accountId: accountId!}),
    enabled: !!accountId,
    staleTime: 5 * 60 * 1000,
  });

  const trendQuery = useQuery({
    ...trpc.dashboard.getDailyTrend.queryOptions({
      accountId: accountId!,
      dateStart,
      dateEnd,
    }),
    enabled: !!accountId,
  });

  const allAdsQuery = useQuery({
    ...trpc.creatives.listAllAds.queryOptions({
      accountId: accountId!,
      dateStart,
      dateEnd,
    }),
    enabled: !!accountId,
  });

  const detailQuery = useQuery({
    ...trpc.creatives.getAdDetail.queryOptions({adId: selectedAdId!}),
    enabled: !!selectedAdId,
  });

  /* ──── Derived data ──── */

  const trend = trendQuery.data ?? [];
  const allAds = allAdsQuery.data ?? [];

  // 선택 기간 합산
  const periodTotals = useMemo(() => {
    const impressions = trend.reduce((s, d) => s + d.impressions, 0);
    const clicks = trend.reduce((s, d) => s + d.clicks, 0);
    const spend = trend.reduce((s, d) => s + d.spend, 0);
    const conversions = trend.reduce((s, d) => s + d.conversions, 0);
    const revenue = trend.reduce((s, d) => s + (d.revenue ?? d.spend * d.roas), 0);
    return {
      impressions,
      clicks,
      spend,
      conversions,
      revenue,
      roas: calcRoas(revenue, spend),
      ctr: calcCtr(clicks, impressions),
      cvr: calcCvr(conversions, clicks),
      cpa: calcCpa(spend, conversions),
      adCostRatio: calcAdCostRatio(spend, revenue),
    };
  }, [trend]);

  // Carousel: video ads grouped by videoId
  const carouselItems: CarouselCreative[] = useMemo(() => {
    const videoAds = allAds.filter((a) => a.type === "video" && a.videoSourceUrl && a.videoId);

    const grouped = new Map<string, {
      videoId: string; name: string; campaignName: string; thumbnailUrl: string;
      videoSourceUrl: string; impressions: number; linkClicks: number; spend: number;
      revenue: number; conversions: number; campaignIds: Set<string>;
      hasActive: boolean; firstAdId: string;
    }>();

    for (const a of videoAds) {
      const vid = a.videoId!;
      const existing = grouped.get(vid);
      if (existing) {
        existing.impressions += a.impressions;
        existing.linkClicks += a.linkClicks;
        existing.spend += a.spend;
        existing.revenue += a.spend * a.roas;
        existing.conversions += a.conversions;
        if (a.campaignId) existing.campaignIds.add(a.campaignId);
        if (a.effectiveStatus === "ACTIVE") existing.hasActive = true;
      } else {
        grouped.set(vid, {
          videoId: vid,
          name: a.name,
          campaignName: a.campaignName,
          thumbnailUrl: a.thumbnailUrl,
          videoSourceUrl: a.videoSourceUrl!,
          impressions: a.impressions,
          linkClicks: a.linkClicks,
          spend: a.spend,
          revenue: a.spend * a.roas,
          conversions: a.conversions,
          campaignIds: new Set(a.campaignId ? [a.campaignId] : []),
          hasActive: a.effectiveStatus === "ACTIVE",
          firstAdId: a.adId,
        });
      }
    }

    return [...grouped.values()].map((g) => ({
      id: g.firstAdId,
      name: g.name,
      campaignName: g.campaignName,
      thumbnailUrl: g.thumbnailUrl,
      videoSourceUrl: g.videoSourceUrl,
      type: "video" as const,
      impressions: g.impressions,
      linkClicks: g.linkClicks,
      spend: g.spend,
      ctr: g.impressions > 0 ? (g.linkClicks / g.impressions) * 100 : 0,
      cpc: g.linkClicks > 0 ? g.spend / g.linkClicks : 0,
      cpm: g.impressions > 0 ? (g.spend / g.impressions) * 1000 : 0,
      roas: g.spend > 0 ? g.revenue / g.spend : 0,
      conversions: g.conversions,
      effectiveStatus: g.hasActive ? "ACTIVE" : "PAUSED",
      campaignId: [...g.campaignIds][0],
    }));
  }, [allAds]);

  // Card grid: all ads
  const cardGridItems: CreativeCardItem[] = useMemo(
    () =>
      allAds.map((a) => ({
        adId: a.adId,
        name: a.name,
        type: a.type,
        thumbnailUrl: a.thumbnailUrl,
        videoSourceUrl: a.videoSourceUrl,
        campaignName: a.campaignName,
        spend: a.spend,
        ctr: a.ctr,
        roas: a.roas,
        conversions: a.conversions,
        impressions: a.impressions,
      })),
    [allAds],
  );

  // Detail panel
  const selectedDetail: CreativeDetail | null = useMemo(() => {
    if (!detailQuery.data) return null;
    const d = detailQuery.data;
    return {
      id: d.id,
      name: d.name,
      type: d.type,
      thumbnailUrl: d.thumbnailUrl,
      videoSourceUrl: d.videoSourceUrl,
      campaignName: d.campaignName,
      adsetName: d.adsetName,
      title: d.title,
      body: d.body,
      callToAction: d.callToAction,
      linkUrl: d.linkUrl,
      impressions: d.impressions,
      ctr: d.ctr,
      linkClicks: d.linkClicks,
      cpc: d.cpc,
      spend: d.spend,
      cpm: d.cpm,
      reach: d.reach,
      frequency: d.frequency,
      conversions: d.conversions,
      roas: d.roas,
      engagement: d.engagement,
      effectiveStatus: d.effectiveStatus,
      createdTime: d.createdTime,
      videoLength: d.videoLength,
      objective: d.objective,
      optimizationGoal: d.optimizationGoal,
      videoPlays: d.videoPlays,
      videoP25: d.videoP25,
      videoP50: d.videoP50,
      videoP75: d.videoP75,
      videoP100: d.videoP100,
      avgWatchTime: d.avgWatchTime,
      costPerThruplay: d.costPerThruplay,
      dailyTrend: d.dailyTrend,
    };
  }, [detailQuery.data]);

  function openDetail(id: string) {
    setSelectedAdId(id);
  }

  function closeDetail() {
    setSelectedAdId(null);
  }

  /* ──── 일별 지출/매출 추이 차트 ──── */

  const spendRevenueTrendOption: EChartsOption = useMemo(() => {
    const chartDays = trend.map((d) => dayjs(d.date).format("M/D"));
    const spendDaily = trend.map((d) => d.spend);
    const revenueDaily = trend.map((d) => d.revenue ?? d.spend * d.roas);

    return {
      tooltip: {
        trigger: "axis",
        textStyle: {fontSize: 12},
      },
      legend: {
        data: ["지출", "매출"],
        right: 0,
        top: 0,
        textStyle: {fontSize: 11},
      },
      grid: {left: 56, right: 56, top: 32, bottom: 32},
      xAxis: {
        type: "category",
        data: chartDays,
        axisTick: {show: false},
      },
      yAxis: [
        {
          type: "value",
          name: "지출",
          nameTextStyle: {fontSize: 10},
          axisLabel: {
            fontSize: 10,
            formatter: (v: number) => krwCompact(v),
          },
        },
        {
          type: "value",
          name: "매출",
          nameTextStyle: {fontSize: 10},
          axisLabel: {
            fontSize: 10,
            formatter: (v: number) => krwCompact(v),
          },
        },
      ],
      series: [
        {
          name: "지출",
          type: "line",
          data: spendDaily,
          smooth: true,
          lineStyle: {color: "#22D3EE", width: 2},
          areaStyle: {
            color: {
              type: "linear",
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                {offset: 0, color: "rgba(34,211,238,0.15)"},
                {offset: 1, color: "rgba(34,211,238,0)"},
              ],
            },
          },
          itemStyle: {color: "#22D3EE"},
          symbol: "circle",
          symbolSize: 3,
        },
        {
          name: "매출",
          type: "line",
          yAxisIndex: 1,
          data: revenueDaily,
          smooth: true,
          lineStyle: {color: "#A78BFA", width: 2},
          areaStyle: {
            color: {
              type: "linear",
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                {offset: 0, color: "rgba(167,139,250,0.15)"},
                {offset: 1, color: "rgba(167,139,250,0)"},
              ],
            },
          },
          itemStyle: {color: "#A78BFA"},
          symbol: "circle",
          symbolSize: 3,
        },
      ],
    };
  }, [trend]);

  /* ──── Loading state ──── */

  if (!accountId) {
    return (
      <Box sx={{display: "flex", alignItems: "center", justifyContent: "center", height: 400}}>
        <Box sx={{textAlign: "center"}}>
          <CircularProgress size={32} sx={{mb: 2}} />
          <Typography variant="body2" color="text.secondary">
            광고 계정 로딩 중...
          </Typography>
        </Box>
      </Box>
    );
  }

  /* ──── Render ──── */

  return (
    <DateRangeContext.Provider value={{dateStart, dateEnd}}>
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      {/* ── Header ── */}
      <Box sx={{display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1}}>
        <Typography variant="h4">메타 광고</Typography>
        <DateRangePicker value={datePreset} availableDates={availableDatesQuery.data} onChange={handleDateChange} />
      </Box>

      {/* ── KPI Summary Bar ── */}
      <KpiSummaryBar
        items={[
          {label: "지출", value: krwCompact(periodTotals.spend)},
          {label: "매출", value: krwCompact(periodTotals.revenue)},
          {label: "ROAS", value: fmtMultiplier(periodTotals.roas)},
          {label: "전환수", value: periodTotals.conversions.toLocaleString("ko-KR")},
        ]}
      />

      {/* ── Top 소재 + 일별 추이 (2단) ── */}
      <Box sx={{display: "grid", gridTemplateColumns: {xs: "1fr", md: "1fr 1fr"}, gap: 1.5}}>
        <ChartCard title="🏆 Top 소재" tooltip="동일 영상이 여러 입찰 전략으로 집행 중인 경우 성과가 합산됩니다.">
          {allAdsQuery.isLoading ? (
            <LoadingPlaceholder height={340} />
          ) : (
            <CreativeCarousel items={carouselItems} todayActiveCampaigns={todayActiveCampaignsQuery.data} onCardClick={openDetail} />
          )}
        </ChartCard>

        <ChartCard title="📈 일별 추이 — 지출 / 매출">
          {trendQuery.isLoading ? (
            <LoadingPlaceholder height={340} />
          ) : (
            <EChartWrapper option={spendRevenueTrendOption} height={340} />
          )}
        </ChartCard>
      </Box>

      {/* ── 소재 카드 그리드 ── */}
      <ChartCard title="소재 성과">
        {allAdsQuery.isLoading ? (
          <LoadingPlaceholder height={300} />
        ) : (
          <CreativeCardGrid items={cardGridItems} onCardClick={openDetail} />
        )}
      </ChartCard>

      {/* ── Side panel ── */}
      <CreativeDetailPanel
        open={!!selectedAdId}
        onClose={closeDetail}
        creative={selectedDetail}
      />
    </Box>
    </DateRangeContext.Provider>
  );
}

/* ──── Sub-components ──── */

function ChartCard({
  title,
  tooltip,
  children,
}: {
  title: string;
  tooltip?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <Box sx={{p: 1.5}}>
        <Box sx={{display: "flex", alignItems: "center", gap: 0.5, mb: 1}}>
          <Typography sx={{fontSize: "0.75rem", fontWeight: 600, color: "text.primary"}}>
            {title}
          </Typography>
          {tooltip && (
            <Tooltip title={tooltip} arrow placement="top">
              <InfoOutlinedIcon sx={{fontSize: 14, color: "text.secondary", cursor: "help"}} />
            </Tooltip>
          )}
        </Box>
        {children}
      </Box>
    </Card>
  );
}

function LoadingPlaceholder({height}: {height: number}) {
  return (
    <Box sx={{display: "flex", alignItems: "center", justifyContent: "center", height}}>
      <CircularProgress size={24} />
    </Box>
  );
}
```

Key changes from current:
- Removed imports: `KpiCard`, `FunnelBanner`, `CreativeTable`, `ScatterChart`, `numCompact`
- Added imports: `KpiSummaryBar`, `CreativeCardGrid`
- Removed derived data: `tableRows`, `scatterData`, `ctrTrendOption`
- Added derived data: `cardGridItems`, `spendRevenueTrendOption`
- Layout: FunnelBanner+KPI grid → KpiSummaryBar (4 items)
- Layout: Carousel full-width → Carousel + trend chart side-by-side
- Layout: CTR+ScatterChart+Table → CreativeCardGrid
- Removed `labelColor` variable (no longer used, EChartWrapper handles theme)

---

### Task 4: 타입체크 + 커밋

- [ ] **Step 1: 타입체크**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 에러 0.

- [ ] **Step 2: 커밋**

```bash
git add -A
git commit -m "feat(dashboard): 영상 소재 중심 대시보드 재구성

Phase 4a: 대시보드 레이아웃 재구성 + 소재 카드 그리드

레이아웃:
- FunnelBanner + KPI 10개 그리드 → KpiSummaryBar (지출/매출/ROAS/전환수)
- 소재 캐러셀 + CTR 추이 → Top 소재 + 지출/매출 추이 2단
- 산점도 + 소재 테이블 → 소재 카드 그리드 (정렬 토글)

신규 컴포넌트:
- KpiSummaryBar: 수평 서머리 바 (반응형 2x2/1x4)
- CreativeCardGrid: 썸네일 카드 그리드 (2/3/4/6열 반응형, 정렬 토글)"
```
