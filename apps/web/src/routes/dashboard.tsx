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
import type {CompareItem} from "../components/creative/CreativeCompare";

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

  // Compare items: for A/B compare in detail panel
  const compareItems: CompareItem[] = useMemo(
    () =>
      allAds.map((a) => ({
        id: a.adId,
        name: a.name,
        thumbnailUrl: a.thumbnailUrl,
        videoSourceUrl: a.videoSourceUrl,
        type: a.type,
        impressions: a.impressions,
        ctr: a.ctr,
        cpc: a.cpc,
        cpm: a.cpm,
        roas: a.roas,
        conversions: a.conversions,
        spend: a.spend,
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
        allAds={compareItems}
        accountId={accountId}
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
