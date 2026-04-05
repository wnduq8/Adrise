import {useState, useMemo, useCallback} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {useQuery} from "@tanstack/react-query";
import {Box, Card, CircularProgress, Tooltip, Typography, useTheme} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import type {EChartsOption} from "echarts";
import dayjs from "dayjs";

import {trpc} from "../trpc/client";
import {calcCtr, calcCvr, calcCpa, calcRoas, calcAdCostRatio, fmtPct, fmtMultiplier} from "@adrise/core-meta-ads";
import {krwCompact, numCompact} from "@adrise/core-formatting";
import {useActiveAccount} from "../hooks/useActiveAccount";
import {DateRangeContext} from "../hooks/useDateRange";
import {KpiCard} from "../components/common/KpiCard";
import {DateRangePicker, presetToDateRange} from "../components/common/DateRangePicker";
import type {DatePreset, DateRange} from "../components/common/DateRangePicker";
import {EChartWrapper} from "../components/charts/EChartWrapper";
import {FunnelBanner} from "../components/creative/FunnelBanner";
import {CreativeCarousel} from "../components/creative/CreativeCarousel";
import type {CarouselCreative} from "../components/creative/CreativeCarousel";
import {CreativeTable} from "../components/creative/CreativeTable";
import type {CreativeTableRow} from "../components/creative/CreativeTable";
import {ScatterChart} from "../components/creative/ScatterChart";
import type {ScatterDataPoint} from "../components/creative/ScatterChart";
import {CreativeDetailPanel} from "../components/creative/CreativeDetailPanel";
import type {CreativeDetail} from "../components/creative/CreativeDetailPanel";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

/* ──── Dashboard page component ──── */

function DashboardPage() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const labelColor = isDark ? "#CBD5E1" : "#475569";

  const {accountId} = useActiveAccount();
  const [selectedAdId, setSelectedAdId] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState<DatePreset>("7d");
  const [dateRange, setDateRange] = useState<DateRange>(presetToDateRange("7d"));

  const handleDateChange = useCallback((preset: DatePreset, range: DateRange) => {
    setDatePreset(preset);
    setDateRange(range);
  }, []);

  /* ──── tRPC queries (date-aware) ──── */

  const availableDatesQuery = useQuery({
    ...trpc.dashboard.getAvailableDates.queryOptions({accountId: accountId!}),
    enabled: !!accountId,
    staleTime: 5 * 60 * 1000,
  });

  const { dateStart, dateEnd } = dateRange;

  // 오늘 실행 중인 캠페인 목록 (캐러셀 "실행 중만" 필터용)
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

  // Carousel: video ads grouped by videoId (same video across bid strategies = 1 card)
  const carouselItems: CarouselCreative[] = useMemo(() => {
    const videoAds = allAds.filter((a) => a.type === "video" && a.videoSourceUrl && a.videoId);

    // Group by videoId and aggregate metrics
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

  // Table: all ads
  const tableRows: CreativeTableRow[] = useMemo(
    () =>
      allAds.map((a) => ({
        id: a.adId,
        name: a.name,
        type: a.type,
        thumbnailUrl: a.thumbnailUrl,
        adsetName: a.adsetName,
        campaignName: a.campaignName,
        ctr: a.ctr,
        impressions: a.impressions,
        linkClicks: a.linkClicks,
        spend: a.spend,
        cpm: a.cpm,
        cpc: a.cpc,
        roas: a.roas,
        conversions: a.conversions,
      })),
    [allAds],
  );

  // Scatter: top 30 ads by spend
  const scatterData: ScatterDataPoint[] = useMemo(
    () =>
      [...allAds]
        .filter((a) => a.spend > 0)
        .sort((a, b) => b.spend - a.spend)
        .slice(0, 30)
        .map((a) => ({
          id: a.adId,
          name: a.name,
          linkClicks: a.linkClicks,
          cpc: a.cpc,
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

  /* ──── CTR trend chart option ──── */

  const ctrTrendOption: EChartsOption = useMemo(() => {
    const chartDays = trend.map((d) => dayjs(d.date).format("M/D"));
    const ctrDaily = trend.map((d) =>
      d.impressions > 0 ? (d.clicks / d.impressions) * 100 : 0,
    );

    return {
      tooltip: {
        trigger: "axis",
        textStyle: {fontSize: 13},
        formatter: (params: any) => {
          const p = params[0];
          return `${p.axisValue}<br/>CTR: ${p.value.toFixed(2)}%`;
        },
      },
      grid: {left: 48, right: 16, top: 12, bottom: 32},
      xAxis: {
        type: "category",
        data: chartDays,
        axisLine: {lineStyle: {color: isDark ? "#475569" : "#E8ECF1"}},
        axisLabel: {fontSize: 12, color: labelColor},
        axisTick: {show: false},
      },
      yAxis: {
        type: "value",
        axisLine: {show: false},
        splitLine: {lineStyle: {color: isDark ? "#1E293B" : "#F1F5F9"}},
        axisLabel: {
          fontSize: 12,
          color: labelColor,
          formatter: (v: number) => `${v.toFixed(1)}%`,
        },
      },
      series: [
        {
          name: "CTR",
          type: "line",
          data: ctrDaily,
          smooth: true,
          lineStyle: {color: "#2563EB", width: 2},
          areaStyle: {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                {offset: 0, color: "rgba(37,99,235,0.15)"},
                {offset: 1, color: "rgba(37,99,235,0)"},
              ],
            },
          },
          itemStyle: {color: "#2563EB"},
          symbol: "circle",
          symbolSize: 4,
        },
      ],
    };
  }, [trend, isDark, labelColor]);

  /* ──── Loading state ──── */

  if (!accountId) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 400,
        }}
      >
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
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography variant="h4">메타 광고</Typography>
        <DateRangePicker value={datePreset} availableDates={availableDatesQuery.data} onChange={handleDateChange} />
      </Box>

      <Typography sx={{fontSize: "0.6875rem", color: "text.secondary"}}>
        노출이 발생한 운영 중인 광고만 표시됩니다. 삭제·보관된 광고는 제외됩니다.
      </Typography>

      {/* ── Funnel Banner ── */}
      <FunnelBanner
        stages={[
          {label: "노출", value: periodTotals.impressions},
          {label: "링크 클릭", value: periodTotals.clicks},
          {label: "구매", value: periodTotals.conversions},
        ]}
      />

      {/* ── KPI cards ── */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, 1fr)",
            sm: "repeat(4, 1fr)",
            md: "repeat(4, 1fr)",
          },
          gap: 1.5,
        }}
      >
        {/* 1행: 비용 & 매출 */}
        <KpiCard
          label="지출"
          value={krwCompact(periodTotals.spend)}
        />
        <KpiCard
          label="매출"
          value={krwCompact(periodTotals.revenue)}
        />
        <KpiCard
          label="ROAS"
          value={fmtMultiplier(periodTotals.roas)}
        />
        <KpiCard
          label="광고비율"
          value={fmtPct(periodTotals.adCostRatio)}
        />
        {/* 2행: 전환 퍼널 */}
        <KpiCard
          label="노출"
          value={numCompact(periodTotals.impressions)}
        />
        <KpiCard
          label="클릭"
          value={periodTotals.clicks.toLocaleString("ko-KR")}
        />
        <KpiCard
          label="전환수"
          value={periodTotals.conversions.toLocaleString("ko-KR")}
        />
        <KpiCard
          label="CTR"
          value={fmtPct(periodTotals.ctr)}
        />
        <KpiCard
          label="CVR"
          value={fmtPct(periodTotals.cvr)}
        />
        <KpiCard
          label="CPA"
          value={krwCompact(periodTotals.cpa)}
        />
      </Box>

      {/* ── 소재 랭킹 ── */}
      <ChartCard title="🏆 소재 랭킹 — 영상별 광고 성과" tooltip="동일 영상이 여러 입찰 전략(전환값최대화, TCPA 등)으로 집행 중인 경우 성과가 합산되어 표시됩니다. 지출 20만원 미만 영상은 랭킹에서 제외됩니다.">
        {allAdsQuery.isLoading ? (
          <LoadingPlaceholder height={400} />
        ) : (
          <CreativeCarousel items={carouselItems} todayActiveCampaigns={todayActiveCampaignsQuery.data} onCardClick={openDetail} />
        )}
      </ChartCard>

      {/* ── CTR 추이 | 산점도 ── */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {xs: "1fr", md: "1fr 1fr"},
          gap: 1.5,
        }}
      >
        <ChartCard title="CTR 추이">
          {trendQuery.isLoading ? (
            <LoadingPlaceholder height={260} />
          ) : (
            <EChartWrapper option={ctrTrendOption} height={260} />
          )}
        </ChartCard>
        <ChartCard title="소재별 성과 분석 (산점도)" tooltip="광고비를 가장 많이 사용한 상위 30개 광고만 표시됩니다.">
          {allAdsQuery.isLoading ? (
            <LoadingPlaceholder height={260} />
          ) : (
            <ScatterChart data={scatterData} height={260} onBubbleClick={openDetail} />
          )}
        </ChartCard>
      </Box>

      {/* ── 전체 소재 성과 테이블 ── */}
      <ChartCard title="전체 광고 소재 성과 분석">
        {allAdsQuery.isLoading ? (
          <LoadingPlaceholder height={300} />
        ) : (
          <CreativeTable rows={tableRows} onRowClick={openDetail} />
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
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 600,
              color: "text.primary",
            }}
          >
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
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height,
      }}
    >
      <CircularProgress size={24} />
    </Box>
  );
}

