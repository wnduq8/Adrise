import {useState, useMemo, useCallback} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {useQuery} from "@tanstack/react-query";
import {
  Box,
  Card,
  Chip,
  CircularProgress,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Tabs,
  Typography,
  useTheme,
} from "@mui/material";
import dayjs from "dayjs";
import type {EChartsOption} from "echarts";

import {trpc} from "../trpc/client";
import {useActiveAccount} from "../hooks/useActiveAccount";
import {DateRangePicker, presetToDateRange} from "../components/common/DateRangePicker";
import type {DatePreset, DateRange} from "../components/common/DateRangePicker";
import {EChartWrapper} from "../components/charts/EChartWrapper";
import {HoverVideoThumbnail} from "../components/creative/HoverVideoThumbnail";
import {CreativeDetailPanel} from "../components/creative/CreativeDetailPanel";
import {ShareButton} from "../components/common/ShareButton";
import {calcCtr, calcCvr, calcCpa, calcRoas, fmtPct, fmtMultiplier, STALE_TIME, OBJECTIVE_LABELS} from "@adrise/core-meta-ads";
import {krwCompact, numCompact} from "@adrise/core-formatting";

export const Route = createFileRoute("/analytics")({
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const {accountId} = useActiveAccount();
  const [tab, setTab] = useState(0);
  const [datePreset, setDatePreset] = useState<DatePreset>("7d");
  const [dateRange, setDateRange] = useState<DateRange>(presetToDateRange("7d"));

  const handleDateChange = useCallback((preset: DatePreset, range: DateRange) => {
    setDatePreset(preset);
    setDateRange(range);
  }, []);

  const availableDatesQuery = useQuery({
    ...trpc.dashboard.getAvailableDates.queryOptions({accountId: accountId!}),
    enabled: !!accountId,
    staleTime: STALE_TIME.SLOW,
  });

  if (!accountId) {
    return (
      <Box sx={{display: "flex", alignItems: "center", justifyContent: "center", height: 400}}>
        <CircularProgress size={32} />
      </Box>
    );
  }

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      <Box sx={{display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1}}>
        <Box>
          <Typography variant="h4">데이터 분석</Typography>
          <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mt: 0.5 }}>
            인구통계·플랫폼·지역 상세 분석 데이터는 최근 90일까지 제공됩니다.
          </Typography>
        </Box>
        <DateRangePicker value={datePreset} availableDates={availableDatesQuery.data} onChange={handleDateChange} />
      </Box>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{minHeight: 36, "& .MuiTab-root": {minHeight: 36, fontSize: "0.8125rem", py: 0.5}}}
      >
        <Tab label="캠페인 성과" />
        <Tab label="기간 비교" />
        <Tab label="오디언스" />
        <Tab label="플랫폼 · 지면" />
      </Tabs>
      {tab === 0 && <CampaignTab accountId={accountId} dateRange={dateRange} />}
      {tab === 1 && <PeriodCompareTab accountId={accountId} />}
      {tab === 2 && <AudienceTab accountId={accountId} dateRange={dateRange} />}
      {tab === 3 && <PlatformPositionTab accountId={accountId} dateRange={dateRange} />}
    </Box>
  );
}

/* ──── Shared ──── */

interface TabProps { accountId: string; dateRange: DateRange }

function SectionTitle({children}: {children: React.ReactNode}) {
  return <Typography sx={{fontSize: "0.8125rem", fontWeight: 700, mb: 1}}>{children}</Typography>;
}

function EmptyState({message}: {message: string}) {
  return <Box sx={{textAlign: "center", py: 8}}><Typography sx={{fontSize: "0.875rem", color: "text.secondary"}}>{message}</Typography></Box>;
}

function LoadingBox() {
  return <Box sx={{display: "flex", justifyContent: "center", py: 8}}><CircularProgress size={28} /></Box>;
}

const thSx = {fontSize: "0.75rem", fontWeight: 700} as const;
const tdSx = {fontSize: "0.75rem"} as const;

function MetricMini({label, value, highlight}: {label: string; value: string; highlight?: boolean}) {
  return (
    <Box sx={{display: "flex", flexDirection: "column"}}>
      <Typography sx={{fontSize: "0.625rem", color: "text.secondary", lineHeight: 1.3}}>{label}</Typography>
      <Typography sx={{fontSize: "0.6875rem", fontWeight: 600, color: highlight ? "#22C55E" : "text.primary", lineHeight: 1.3}}>{value}</Typography>
    </Box>
  );
}

/* ═══════════════════════════════════════════════
   Tab 1: 캠페인 성과
   ═══════════════════════════════════════════════ */

type CampaignSort = "spend" | "impressions" | "clicks" | "conversions" | "revenue" | "ctr" | "cvr" | "cpc" | "cpm" | "cpa" | "roas" | "name";

function CampaignTab({accountId, dateRange}: TabProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const labelColor = isDark ? "#CBD5E1" : "#475569";

  const [sortBy, setSortBy] = useState<CampaignSort>("spend");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [selectedAdId, setSelectedAdId] = useState<string | null>(null);
  const [adSortBy, setAdSortBy] = useState<"spend" | "ctr" | "roas" | "conversions" | "createdTime">("spend");

  // 서버 정렬은 spend desc 고정 (전체 반환), 프론트에서 필터 + 정렬
  const listQuery = useQuery({
    ...trpc.campaigns.list.queryOptions({
      accountId,
      dateStart: dateRange.dateStart,
      dateEnd: dateRange.dateEnd,
      sortBy: "spend",
      order: "desc",
      limit: 100,
      offset: 0,
    }),
    staleTime: STALE_TIME.NORMAL,
  });

  const trendQuery = useQuery({
    ...trpc.campaigns.getInsightsTrend.queryOptions({
      campaignId: selectedCampaignId!,
      dateStart: dateRange.dateStart,
      dateEnd: dateRange.dateEnd,
    }),
    enabled: !!selectedCampaignId,
    staleTime: STALE_TIME.NORMAL,
  });

  // 캠페인 상세: 구조 + 광고 성과
  const campaignDetailQuery = useQuery({
    ...trpc.campaigns.getById.queryOptions({campaignId: selectedCampaignId!}),
    enabled: !!selectedCampaignId,
    staleTime: STALE_TIME.SLOW,
  });

  const allAdsQuery = useQuery({
    ...trpc.creatives.listAllAds.queryOptions({accountId, dateStart: dateRange.dateStart, dateEnd: dateRange.dateEnd}),
    enabled: !!selectedCampaignId,
    staleTime: STALE_TIME.NORMAL,
  });

  const campaignAds = useMemo(() =>
    (allAdsQuery.data ?? []).filter(a => a.campaignId === selectedCampaignId),
    [allAdsQuery.data, selectedCampaignId],
  );

  const adDetailQuery = useQuery({
    ...trpc.creatives.getAdDetail.queryOptions({adId: selectedAdId!}),
    enabled: !!selectedAdId,
    staleTime: STALE_TIME.NORMAL,
  });

  const [statusFilter, setStatusFilter] = useState<"all" | "ACTIVE" | "PAUSED">("all");

  const items = useMemo(() => {
    let list = (listQuery.data?.items ?? []).filter(c => c.spend > 0);
    if (statusFilter !== "all") list = list.filter(c => c.effectiveStatus === statusFilter);
    // 프론트 정렬
    list.sort((a, b) => {
      let cmp: number;
      if (sortBy === "name") cmp = a.name.localeCompare(b.name);
      else cmp = ((a as any)[sortBy] ?? 0) - ((b as any)[sortBy] ?? 0);
      return sortOrder === "desc" ? -cmp : cmp;
    });
    return list;
  }, [listQuery.data, statusFilter, sortBy, sortOrder]);
  const trend = trendQuery.data ?? [];

  // 합산 KPI
  const totals = useMemo(() => {
    const spend = items.reduce((s, c) => s + c.spend, 0);
    const revenue = items.reduce((s, c) => s + c.revenue, 0);
    const conversions = items.reduce((s, c) => s + c.conversions, 0);
    return { spend, revenue, conversions, roas: calcRoas(revenue, spend) };
  }, [items]);

  function handleSort(col: CampaignSort) {
    if (sortBy === col) setSortOrder(o => o === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortOrder("desc"); }
  }

  // 캠페인 추이 차트 (4개 독립)
  const trendCharts = useMemo(() => {
    if (trend.length === 0) return null;
    const dates = trend.map(d => d.date);
    const makeChart = (data: number[], color: string, fmt?: (v: number) => string): EChartsOption => ({
      tooltip: {trigger: "axis", textStyle: {fontSize: 11}},
      grid: {left: 48, right: 12, top: 8, bottom: 4},
      xAxis: {type: "category", data: dates, show: false},
      yAxis: {type: "value", axisLine: {show: false}, splitLine: {lineStyle: {color: isDark ? "#1E293B" : "#F1F5F9"}}, axisLabel: {fontSize: 9, color: labelColor, formatter: fmt}},
      series: [{type: "line", data, smooth: true, symbol: "circle", symbolSize: 3, lineStyle: {color, width: 1.5}, itemStyle: {color}, areaStyle: {color: `${color}15`}}],
    });
    return {
      spend: makeChart(trend.map(d => d.spend), "#2563EB"),
      roas: makeChart(trend.map(d => d.roas * 100), "#22C55E", (v: number) => `${v.toFixed(0)}`),
      conversions: makeChart(trend.map(d => d.conversions), "#7C3AED"),
      ctr: makeChart(trend.map(d => d.ctr), "#F59E0B", (v: number) => `${v.toFixed(1)}%`),
      cpa: makeChart(trend.map(d => d.conversions > 0 ? d.spend / d.conversions : 0), "#EF4444"),
      cpm: makeChart(trend.map(d => d.cpm), "#F97316"),
    };
  }, [trend, isDark, labelColor]);

  if (listQuery.isLoading) return <LoadingBox />;
  if (items.length === 0) return <EmptyState message="선택한 기간에 캠페인 데이터가 없습니다." />;

  const selectedName = items.find(c => c.campaignId === selectedCampaignId)?.name;

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      {/* 합산 KPI */}
      <Box sx={{display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1.5}}>
        <Card sx={{p: 1.5}}>
          <Typography sx={{fontSize: "0.6875rem", color: "text.secondary"}}>총 지출</Typography>
          <Typography sx={{fontSize: "1.125rem", fontWeight: 700}}>{krwCompact(totals.spend)}</Typography>
        </Card>
        <Card sx={{p: 1.5}}>
          <Typography sx={{fontSize: "0.6875rem", color: "text.secondary"}}>총 매출</Typography>
          <Typography sx={{fontSize: "1.125rem", fontWeight: 700}}>{krwCompact(totals.revenue)}</Typography>
        </Card>
        <Card sx={{p: 1.5}}>
          <Typography sx={{fontSize: "0.6875rem", color: "text.secondary"}}>평균 ROAS</Typography>
          <Typography sx={{fontSize: "1.125rem", fontWeight: 700, color: totals.roas >= 3 ? "#22C55E" : totals.roas >= 1 ? "text.primary" : "#EF4444"}}>{fmtMultiplier(totals.roas)}</Typography>
        </Card>
        <Card sx={{p: 1.5}}>
          <Typography sx={{fontSize: "0.6875rem", color: "text.secondary"}}>총 전환</Typography>
          <Typography sx={{fontSize: "1.125rem", fontWeight: 700}}>{totals.conversions.toLocaleString("ko-KR")}</Typography>
        </Card>
      </Box>

      {/* 상태 필터 */}
      <Box sx={{display: "flex", gap: 0.5}}>
        {(["all", "ACTIVE", "PAUSED"] as const).map(s => (
          <Chip key={s} label={s === "all" ? "전체" : s === "ACTIVE" ? "실행중" : "정지"} size="small" variant={statusFilter === s ? "filled" : "outlined"} color={statusFilter === s ? "primary" : "default"} onClick={() => setStatusFilter(s)} sx={{fontSize: "0.6875rem", height: 26}} />
        ))}
        <Typography sx={{fontSize: "0.6875rem", color: "text.disabled", ml: 1, alignSelf: "center"}}>{items.length}개 캠페인</Typography>
      </Box>

      {/* 캠페인 성과 테이블 */}
      <Typography sx={{fontSize: "0.625rem", color: "text.disabled"}}>← 가로 스크롤로 더 많은 지표를 확인하세요</Typography>
      <Card>
        <TableContainer sx={{overflowX: "auto"}}>
          <Table size="small" sx={{minWidth: 1100}}>
            <TableHead>
              <TableRow>
                <TableCell sx={{...thSx, position: "sticky", left: 0, bgcolor: "background.paper", zIndex: 1, minWidth: 180}}>
                  <TableSortLabel active={sortBy === "name"} direction={sortBy === "name" ? sortOrder : "desc"} onClick={() => handleSort("name")}>캠페인</TableSortLabel>
                </TableCell>
                <TableCell sx={thSx}>상태</TableCell>
                <TableCell sx={thSx}>시작일</TableCell>
                <TableCell sx={thSx}>목표</TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "spend"} direction={sortBy === "spend" ? sortOrder : "desc"} onClick={() => handleSort("spend")}>지출</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "impressions"} direction={sortBy === "impressions" ? sortOrder : "desc"} onClick={() => handleSort("impressions")}>노출</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "clicks"} direction={sortBy === "clicks" ? sortOrder : "desc"} onClick={() => handleSort("clicks")}>클릭</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "conversions"} direction={sortBy === "conversions" ? sortOrder : "desc"} onClick={() => handleSort("conversions")}>전환</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "revenue"} direction={sortBy === "revenue" ? sortOrder : "desc"} onClick={() => handleSort("revenue")}>매출</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "ctr"} direction={sortBy === "ctr" ? sortOrder : "desc"} onClick={() => handleSort("ctr")}>CTR</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "cvr"} direction={sortBy === "cvr" ? sortOrder : "desc"} onClick={() => handleSort("cvr")}>CVR</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "cpc"} direction={sortBy === "cpc" ? sortOrder : "desc"} onClick={() => handleSort("cpc")}>CPC</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "cpm"} direction={sortBy === "cpm" ? sortOrder : "desc"} onClick={() => handleSort("cpm")}>CPM</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "cpa"} direction={sortBy === "cpa" ? sortOrder : "desc"} onClick={() => handleSort("cpa")}>CPA</TableSortLabel>
                </TableCell>
                <TableCell align="right" sx={thSx}>
                  <TableSortLabel active={sortBy === "roas"} direction={sortBy === "roas" ? sortOrder : "desc"} onClick={() => handleSort("roas")}>ROAS</TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map(c => (
                <TableRow
                  key={c.campaignId}
                  hover
                  selected={selectedCampaignId === c.campaignId}
                  onClick={() => setSelectedCampaignId(selectedCampaignId === c.campaignId ? null : c.campaignId)}
                  sx={{cursor: "pointer"}}
                >
                  <TableCell sx={{...tdSx, fontWeight: 600, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", position: "sticky", left: 0, bgcolor: "background.paper", zIndex: 1}}>{c.name}</TableCell>
                  <TableCell>
                    <Chip label={c.effectiveStatus === "ACTIVE" ? "실행중" : c.effectiveStatus === "PAUSED" ? "정지" : c.effectiveStatus ?? "-"} size="small" color={c.effectiveStatus === "ACTIVE" ? "success" : "default"} variant="outlined" sx={{fontSize: "0.5625rem", height: 20}} />
                  </TableCell>
                  <TableCell sx={{fontSize: "0.6875rem", color: "text.secondary", whiteSpace: "nowrap"}}>{c.startTime ? dayjs(c.startTime).format("YY.M.D") : "-"}</TableCell>
                  <TableCell sx={{fontSize: "0.6875rem", color: "text.secondary"}}>{OBJECTIVE_LABELS[c.objective ?? ""] ?? c.objective ?? "-"}</TableCell>
                  <TableCell align="right" sx={{...tdSx, fontWeight: 600}}>{krwCompact(c.spend)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(c.impressions)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(c.clicks)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{c.conversions > 0 ? c.conversions.toLocaleString("ko-KR") : "-"}</TableCell>
                  <TableCell align="right" sx={tdSx}>{c.revenue > 0 ? krwCompact(c.revenue) : "-"}</TableCell>
                  <TableCell align="right" sx={tdSx}>{fmtPct(c.ctr)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{fmtPct(c.cvr)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{krwCompact(c.cpc)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{krwCompact(c.cpm)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{c.cpa > 0 ? krwCompact(c.cpa) : "-"}</TableCell>
                  <TableCell align="right" sx={{...tdSx, fontWeight: 600, color: c.roas >= 3 ? "#22C55E" : c.roas >= 1 ? "text.primary" : "#EF4444", bgcolor: c.roas >= 3 ? "rgba(34,197,94,0.08)" : c.roas > 0 && c.roas < 1 ? "rgba(239,68,68,0.06)" : undefined}}>
                    {c.roas > 0 ? fmtMultiplier(c.roas) : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* 캠페인 상세 */}
      {selectedCampaignId && (() => {
        const campaign = campaignDetailQuery.data;
        const campItem = items.find(c => c.campaignId === selectedCampaignId);

        return (
          <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
            {/* 캠페인 헤더 */}
            <Card sx={{p: 2}}>
              <Typography sx={{fontSize: "1rem", fontWeight: 700, mb: 0.5}}>{campItem?.name ?? campaign?.campaign?.name ?? "캠페인"}</Typography>
              <Box sx={{display: "flex", gap: 2, flexWrap: "wrap", fontSize: "0.75rem", color: "text.secondary"}}>
                {campItem?.effectiveStatus && <Chip label={campItem.effectiveStatus === "ACTIVE" ? "실행중" : "정지"} size="small" color={campItem.effectiveStatus === "ACTIVE" ? "success" : "default"} variant="outlined" sx={{fontSize: "0.625rem", height: 20}} />}
                {campItem?.objective && <Typography sx={{fontSize: "0.75rem"}}>{OBJECTIVE_LABELS[campItem.objective] ?? campItem.objective}</Typography>}
                {campaign?.campaign?.dailyBudget != null && campaign.campaign.dailyBudget > 0 && <Typography sx={{fontSize: "0.75rem"}}>일일 예산: {krwCompact(campaign.campaign.dailyBudget)}</Typography>}
              </Box>
            </Card>

            {/* 캠페인 KPI */}
            {campItem && (
              <Box sx={{display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 1.5}}>
                <Card sx={{p: 1.5}}>
                  <Typography sx={{fontSize: "0.625rem", color: "text.secondary"}}>지출</Typography>
                  <Typography sx={{fontSize: "1rem", fontWeight: 700}}>{krwCompact(campItem.spend)}</Typography>
                </Card>
                <Card sx={{p: 1.5}}>
                  <Typography sx={{fontSize: "0.625rem", color: "text.secondary"}}>매출</Typography>
                  <Typography sx={{fontSize: "1rem", fontWeight: 700}}>{krwCompact(campItem.revenue)}</Typography>
                </Card>
                <Card sx={{p: 1.5}}>
                  <Typography sx={{fontSize: "0.625rem", color: "text.secondary"}}>ROAS</Typography>
                  <Typography sx={{fontSize: "1rem", fontWeight: 700, color: campItem.roas >= 3 ? "#22C55E" : campItem.roas >= 1 ? "text.primary" : "#EF4444"}}>{fmtMultiplier(campItem.roas)}</Typography>
                </Card>
                <Card sx={{p: 1.5}}>
                  <Typography sx={{fontSize: "0.625rem", color: "text.secondary"}}>전환</Typography>
                  <Typography sx={{fontSize: "1rem", fontWeight: 700}}>{campItem.conversions.toLocaleString("ko-KR")}</Typography>
                </Card>
                <Card sx={{p: 1.5}}>
                  <Typography sx={{fontSize: "0.625rem", color: "text.secondary"}}>CTR</Typography>
                  <Typography sx={{fontSize: "1rem", fontWeight: 700}}>{fmtPct(campItem.ctr)}</Typography>
                </Card>
                <Card sx={{p: 1.5}}>
                  <Typography sx={{fontSize: "0.625rem", color: "text.secondary"}}>CPA</Typography>
                  <Typography sx={{fontSize: "1rem", fontWeight: 700}}>{campItem.cpa > 0 ? krwCompact(campItem.cpa) : "-"}</Typography>
                </Card>
              </Box>
            )}

            {/* 일별 추이 */}
            <Card sx={{p: 2}}>
              <SectionTitle>일별 추이</SectionTitle>
              {trendQuery.isLoading ? <LoadingBox /> : trendCharts ? (
                <Box sx={{display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 1.5}}>
                  {([
                    {label: "지출", chart: trendCharts.spend, color: "#2563EB"},
                    {label: "ROAS", chart: trendCharts.roas, color: "#22C55E"},
                    {label: "전환", chart: trendCharts.conversions, color: "#7C3AED"},
                    {label: "CTR", chart: trendCharts.ctr, color: "#F59E0B"},
                    {label: "CPA", chart: trendCharts.cpa, color: "#EF4444"},
                    {label: "CPM", chart: trendCharts.cpm, color: "#F97316"},
                  ]).map(({label, chart, color}) => (
                    <Box key={label} sx={{border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1}}>
                      <Typography sx={{fontSize: "0.625rem", fontWeight: 600, color, mb: 0.25}}>{label}</Typography>
                      <EChartWrapper option={chart} height={80} />
                    </Box>
                  ))}
                </Box>
              ) : <EmptyState message="추이 데이터가 없습니다." />}
            </Card>

            {/* 소재별 성과 */}
            <Card sx={{p: 2}}>
              <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1}}>
                <SectionTitle>소재별 성과 ({campaignAds.length}개)</SectionTitle>
                <Box sx={{display: "flex", gap: 0.5}}>
                  {(["spend", "ctr", "roas", "conversions", "createdTime"] as const).map(s => (
                    <Chip key={s} label={s === "spend" ? "지출순" : s === "ctr" ? "CTR순" : s === "roas" ? "ROAS순" : s === "conversions" ? "전환순" : "시작일순"} size="small" variant={adSortBy === s ? "filled" : "outlined"} color={adSortBy === s ? "primary" : "default"} onClick={() => setAdSortBy(s)} sx={{fontSize: "0.625rem", height: 22}} />
                  ))}
                </Box>
              </Box>
              {allAdsQuery.isLoading ? <LoadingBox /> : campaignAds.length === 0 ? (
                <EmptyState message="해당 캠페인에 성과 데이터가 있는 광고가 없습니다." />
              ) : (
                <Box sx={{display: "grid", gridTemplateColumns: {xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)", lg: "repeat(4, 1fr)"}, gap: 2}}>
                  {[...campaignAds].sort((a, b) => {
                    if (adSortBy === "createdTime") return (b.createdTime ?? "").localeCompare(a.createdTime ?? "");
                    return ((b as any)[adSortBy] ?? 0) - ((a as any)[adSortBy] ?? 0);
                  }).map(ad => (
                    <Card key={ad.adId} onClick={() => setSelectedAdId(ad.adId)} sx={{cursor: "pointer", "&:hover": {boxShadow: 4}, transition: "box-shadow 0.15s", display: "flex", flexDirection: "column"}}>
                      <HoverVideoThumbnail
                        thumbnailUrl={ad.thumbnailUrl}
                        videoSourceUrl={ad.type === "video" ? (ad.videoSourceUrl ?? undefined) : undefined}
                        type={ad.type}
                        id={ad.adId}
                        height={280}
                      />
                      <Box sx={{p: 1.5, display: "flex", flexDirection: "column", gap: 0.5, flex: 1}}>
                        <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between"}}>
                          <Typography sx={{fontSize: "0.75rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0}}>{ad.name}</Typography>
                          <ShareButton adId={ad.adId} />
                        </Box>
                        <Box sx={{display: "flex", alignItems: "center", gap: 0.5, mb: 0.5}}>
                          <Typography sx={{fontSize: "0.625rem", color: "text.secondary", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1}}>{ad.adsetName}</Typography>
                          {ad.createdTime && <Typography sx={{fontSize: "0.5625rem", color: "text.disabled", whiteSpace: "nowrap"}}>{dayjs(ad.createdTime).format("YY.M.D")}</Typography>}
                        </Box>
                        <Box sx={{display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0.5}}>
                          <MetricMini label="노출" value={numCompact(ad.impressions)} />
                          <MetricMini label="클릭" value={numCompact(ad.linkClicks)} />
                          <MetricMini label="CTR" value={fmtPct(ad.ctr)} />
                          <MetricMini label="CPC" value={krwCompact(ad.cpc)} />
                          <MetricMini label="지출" value={krwCompact(ad.spend)} />
                          <MetricMini label="CPM" value={krwCompact(ad.cpm)} />
                          <MetricMini label="ROAS" value={ad.roas > 0 ? fmtMultiplier(ad.roas) : "-"} highlight={ad.roas >= 3} />
                          <MetricMini label="전환" value={ad.conversions > 0 ? ad.conversions.toLocaleString("ko-KR") : "-"} />
                          <MetricMini label="CVR" value={fmtPct(calcCvr(ad.conversions, ad.linkClicks))} />
                          <MetricMini label="CPA" value={calcCpa(ad.spend, ad.conversions) > 0 ? krwCompact(calcCpa(ad.spend, ad.conversions)) : "-"} />
                        </Box>
                      </Box>
                    </Card>
                  ))}
                </Box>
              )}
            </Card>
          </Box>
        );
      })()}

      {/* 광고 상세 패널 */}
      <CreativeDetailPanel
        open={!!selectedAdId}
        onClose={() => setSelectedAdId(null)}
        creative={adDetailQuery.data ? {
          id: adDetailQuery.data.id,
          name: adDetailQuery.data.name,
          type: adDetailQuery.data.type as "video" | "image",
          thumbnailUrl: adDetailQuery.data.thumbnailUrl,
          videoSourceUrl: adDetailQuery.data.videoSourceUrl ?? undefined,
          campaignName: adDetailQuery.data.campaignName,
          adsetName: adDetailQuery.data.adsetName,
          title: adDetailQuery.data.title ?? undefined,
          body: adDetailQuery.data.body ?? undefined,
          callToAction: adDetailQuery.data.callToAction ?? undefined,
          linkUrl: adDetailQuery.data.linkUrl ?? undefined,
          effectiveStatus: adDetailQuery.data.effectiveStatus ?? undefined,
          createdTime: adDetailQuery.data.createdTime ?? undefined,
          videoLength: adDetailQuery.data.videoLength ?? undefined,
          objective: adDetailQuery.data.objective ?? undefined,
          optimizationGoal: adDetailQuery.data.optimizationGoal ?? undefined,
          impressions: adDetailQuery.data.impressions,
          ctr: adDetailQuery.data.ctr,
          linkClicks: adDetailQuery.data.linkClicks,
          cpc: adDetailQuery.data.cpc,
          spend: adDetailQuery.data.spend,
          cpm: adDetailQuery.data.cpm,
          reach: adDetailQuery.data.reach ?? undefined,
          frequency: adDetailQuery.data.frequency ?? undefined,
          conversions: adDetailQuery.data.conversions,
          roas: adDetailQuery.data.roas,
          engagement: adDetailQuery.data.engagement ?? undefined,
          videoPlays: adDetailQuery.data.videoPlays ?? undefined,
          videoP25: adDetailQuery.data.videoP25 ?? undefined,
          videoP50: adDetailQuery.data.videoP50 ?? undefined,
          videoP75: adDetailQuery.data.videoP75 ?? undefined,
          videoP100: adDetailQuery.data.videoP100 ?? undefined,
          avgWatchTime: adDetailQuery.data.avgWatchTime ?? undefined,
          costPerThruplay: adDetailQuery.data.costPerThruplay ?? undefined,
          dailyTrend: adDetailQuery.data.dailyTrend ?? undefined,
        } : null}
        accountId={accountId}
      />
    </Box>
  );
}

/* ═══════════════════════════════════════════════
   Tab 2: 기간 비교
   ═══════════════════════════════════════════════ */

function PeriodCompareTab({accountId}: {accountId: string}) {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("daily");

  const dailyQuery = useQuery({...trpc.reports.getDaily.queryOptions({accountId}), enabled: period === "daily", staleTime: STALE_TIME.FAST});
  const weeklyQuery = useQuery({...trpc.reports.getWeekly.queryOptions({accountId}), enabled: period === "weekly", staleTime: STALE_TIME.NORMAL});
  const monthlyQuery = useQuery({...trpc.reports.getMonthly.queryOptions({accountId}), enabled: period === "monthly", staleTime: STALE_TIME.NORMAL});

  const activeQuery = period === "daily" ? dailyQuery : period === "weekly" ? weeklyQuery : monthlyQuery;
  const data = activeQuery.data;
  const periodLabel = useMemo(() => {
    if (!data) return "";
    if (period === "daily") {
      const d = data as any;
      return `${dayjs(d.currentDate).format("M/D")} vs ${dayjs(d.previousDate).format("M/D")}`;
    }
    const p = (data as any).period;
    if (!p) return "";
    return `${dayjs(p.currentStart).format("M/D")}~${dayjs(p.currentEnd).format("M/D")} vs ${dayjs(p.previousStart).format("M/D")}~${dayjs(p.previousEnd).format("M/D")}`;
  }, [data, period]);

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      <Box sx={{display: "flex", gap: 0.5}}>
        {(["daily", "weekly", "monthly"] as const).map(p => (
          <Chip key={p} label={p === "daily" ? "일간" : p === "weekly" ? "주간" : "월간"} size="small" variant={period === p ? "filled" : "outlined"} color={period === p ? "primary" : "default"} onClick={() => setPeriod(p)} sx={{fontSize: "0.75rem", height: 28}} />
        ))}
      </Box>

      {activeQuery.isLoading ? <LoadingBox /> : !data ? <EmptyState message="비교 데이터가 없습니다." /> : (
        <>
          <Typography sx={{fontSize: "0.8125rem", fontWeight: 600, color: "text.secondary"}}>{periodLabel}</Typography>
          <Box sx={{display: "grid", gridTemplateColumns: {xs: "repeat(2, 1fr)", sm: "repeat(3, 1fr)", md: "repeat(5, 1fr)"}, gap: 1.5}}>
            <CompareCard label="지출" current={krwCompact(data.current.spend)} previous={krwCompact(data.previous.spend)} change={data.change.spend} positiveIsGood={false} />
            <CompareCard label="노출" current={numCompact(data.current.impressions)} previous={numCompact(data.previous.impressions)} change={data.change.impressions} />
            <CompareCard label="클릭" current={numCompact(data.current.clicks)} previous={numCompact(data.previous.clicks)} change={data.change.clicks} />
            <CompareCard label="전환" current={data.current.conversions.toLocaleString("ko-KR")} previous={data.previous.conversions.toLocaleString("ko-KR")} change={data.change.conversions} />
            <CompareCard label="매출" current={krwCompact(data.current.revenue)} previous={krwCompact(data.previous.revenue)} change={data.change.revenue} />
            <CompareCard label="ROAS" current={fmtMultiplier(data.current.roas)} previous={fmtMultiplier(data.previous.roas)} change={data.change.roas} />
            <CompareCard label="CTR" current={fmtPct(data.current.ctr)} previous={fmtPct(data.previous.ctr)} change={data.change.ctr} />
            <CompareCard label="CPC" current={krwCompact(data.current.cpc)} previous={krwCompact(data.previous.cpc)} change={data.change.cpc} positiveIsGood={false} />
            <CompareCard label="CPM" current={krwCompact(data.current.cpm)} previous={krwCompact(data.previous.cpm)} change={data.change.cpm} positiveIsGood={false} />
            <CompareCard label="CVR" current={fmtPct(calcCvr(data.current.conversions, data.current.clicks))} change={(() => { const p = calcCvr(data.previous.conversions, data.previous.clicks); return p === 0 ? 0 : ((calcCvr(data.current.conversions, data.current.clicks) - p) / p) * 100; })()} />
          </Box>

          {"campaigns" in data && (data.campaigns as any[])?.length > 0 && (
            <Card>
              <Box sx={{p: 1.5}}><SectionTitle>캠페인별 상세</SectionTitle></Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={thSx}>캠페인</TableCell>
                      <TableCell align="right" sx={thSx}>지출</TableCell>
                      <TableCell align="right" sx={thSx}>노출</TableCell>
                      <TableCell align="right" sx={thSx}>클릭</TableCell>
                      <TableCell align="right" sx={thSx}>전환</TableCell>
                      <TableCell align="right" sx={thSx}>CVR</TableCell>
                      <TableCell align="right" sx={thSx}>CPA</TableCell>
                      <TableCell align="right" sx={thSx}>ROAS</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(data.campaigns as any[]).filter((c: any) => c.spend > 0).map((c: any) => (
                      <TableRow key={c.campaignId} hover>
                        <TableCell sx={{...tdSx, fontWeight: 600, maxWidth: 180}}>{c.campaignName}</TableCell>
                        <TableCell align="right" sx={tdSx}>{krwCompact(c.spend)}</TableCell>
                        <TableCell align="right" sx={tdSx}>{numCompact(c.impressions)}</TableCell>
                        <TableCell align="right" sx={tdSx}>{numCompact(c.clicks)}</TableCell>
                        <TableCell align="right" sx={tdSx}>{c.conversions}</TableCell>
                        <TableCell align="right" sx={tdSx}>{fmtPct(calcCvr(c.conversions, c.clicks))}</TableCell>
                        <TableCell align="right" sx={tdSx}>{calcCpa(c.spend, c.conversions) > 0 ? krwCompact(calcCpa(c.spend, c.conversions)) : "-"}</TableCell>
                        <TableCell align="right" sx={tdSx}>{c.roas > 0 ? fmtMultiplier(c.roas) : "-"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          )}
        </>
      )}
    </Box>
  );
}

/* ═══════════════════════════════════════════════
   Tab 3: 오디언스
   ═══════════════════════════════════════════════ */

function AudienceTab({accountId, dateRange}: TabProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const labelColor = isDark ? "#CBD5E1" : "#475569";

  const query = useQuery({
    ...trpc.breakdowns.getByType.queryOptions({accountId, breakdownType: "age_gender", dateStart: dateRange.dateStart, dateEnd: dateRange.dateEnd, level: "ad"}),
    staleTime: STALE_TIME.NORMAL,
  });

  const data = useMemo(() =>
    ((query.data ?? []) as {age: string; gender: string; impressions: number; reach: number; clicks: number; spend: number; conversions: number; ctr: number; cpc: number; spendShare: number}[])
      .filter(d => d.spend > 0 && d.age !== "Unknown"),
    [query.data]);

  const byAge = useMemo(() => {
    const map = new Map<string, {impressions: number; clicks: number; spend: number; conversions: number}>();
    for (const d of data) {
      const ex = map.get(d.age) ?? {impressions: 0, clicks: 0, spend: 0, conversions: 0};
      ex.impressions += d.impressions; ex.clicks += d.clicks; ex.spend += d.spend; ex.conversions += d.conversions;
      map.set(d.age, ex);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [data]);

  const byGender = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of data) map.set(d.gender, (map.get(d.gender) ?? 0) + d.spend);
    return [...map.entries()];
  }, [data]);

  const ageChart = useMemo<EChartsOption | null>(() => {
    if (byAge.length === 0) return null;
    return {
      tooltip: {trigger: "axis", textStyle: {fontSize: 11}},
      grid: {left: 80, right: 16, top: 8, bottom: 24},
      xAxis: {type: "value", axisLabel: {fontSize: 10, color: labelColor}},
      yAxis: {type: "category", data: byAge.map(([age]) => age), axisLabel: {fontSize: 10, color: labelColor}},
      series: [{type: "bar", data: byAge.map(([, v]) => v.spend), itemStyle: {color: "#2563EB", borderRadius: [0, 4, 4, 0]}, barWidth: 16}],
    };
  }, [byAge, labelColor]);

  const genderChart = useMemo<EChartsOption | null>(() => {
    if (byGender.length === 0) return null;
    const labels: Record<string, string> = {male: "남성", female: "여성", unknown: "미분류"};
    return {
      tooltip: {trigger: "item", formatter: "{b}: {c} ({d}%)", textStyle: {fontSize: 11}},
      series: [{type: "pie", radius: ["45%", "70%"], data: byGender.map(([g, v]) => ({name: labels[g] ?? g, value: Math.round(v)})), label: {fontSize: 11}, itemStyle: {borderRadius: 4}}],
    };
  }, [byGender]);

  // 복합 인사이트 도출: 지출 비중 + 효율을 함께 고려
  const insights = useMemo(() => {
    if (data.length === 0) return null;
    const totalSpend = data.reduce((s, d) => s + d.spend, 0);
    if (totalSpend === 0) return null;

    // 유의미한 표본만 (클릭 100+, 지출 비중 1%+)
    const significant = data
      .filter(d => d.clicks >= 100 && (d.spend / totalSpend) * 100 >= 1)
      .map(d => ({
        ...d,
        cvr: calcCvr(d.conversions, d.clicks),
        cpa: calcCpa(d.spend, d.conversions),
        share: (d.spend / totalSpend) * 100,
        label: `${d.age} ${d.gender === "male" ? "남성" : d.gender === "female" ? "여성" : "미분류"}`,
      }));

    if (significant.length === 0) return null;

    const result: {icon: string; text: string; color: string}[] = [];

    // 1. 최대 지출 타겟 (핵심 타겟)
    const topSpend = significant.reduce((a, b) => a.spend > b.spend ? a : b);
    result.push({
      icon: "💰",
      text: `핵심 타겟: ${topSpend.label} — 지출 ${topSpend.share.toFixed(0)}%, CTR ${fmtPct(topSpend.ctr)}, CVR ${fmtPct(topSpend.cvr)}`,
      color: "#2563EB",
    });

    // 2. 최고 CVR 타겟 (효율 최고 — 핵심 타겟과 다를 때만)
    const topCvr = significant.filter(d => d.conversions > 0).reduce((a, b) => a.cvr > b.cvr ? a : b, significant[0]);
    if (topCvr && topCvr.label !== topSpend.label && topCvr.cvr > 0) {
      result.push({
        icon: "🎯",
        text: `효율 최고: ${topCvr.label} — CVR ${fmtPct(topCvr.cvr)}, CPA ${topCvr.cpa > 0 ? krwCompact(topCvr.cpa) : "-"} (지출 ${topCvr.share.toFixed(0)}%)`,
        color: "#22C55E",
      });
    }

    // 3. 확대 기회 (CTR 높은데 지출 비중 낮은 타겟)
    const opportunity = significant
      .filter(d => d.share < 10 && d.ctr > topSpend.ctr)
      .sort((a, b) => b.ctr - a.ctr)[0];
    if (opportunity) {
      result.push({
        icon: "📈",
        text: `확대 기회: ${opportunity.label} — CTR ${fmtPct(opportunity.ctr)}로 높지만 지출 ${opportunity.share.toFixed(1)}%만 배분`,
        color: "#F59E0B",
      });
    }

    return result.length > 0 ? result : null;
  }, [data]);

  if (query.isLoading) return <LoadingBox />;
  if (data.length === 0) return <EmptyState message="선택한 기간에 오디언스 데이터가 없습니다." />;

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      {/* 복합 인사이트 */}
      {insights && (
        <Card sx={{p: 1.5}}>
          <Box sx={{display: "flex", flexDirection: "column", gap: 0.75}}>
            {insights.map((ins, i) => (
              <Box key={i} sx={{display: "flex", alignItems: "center", gap: 1}}>
                <Typography sx={{fontSize: "0.8125rem"}}>{ins.icon}</Typography>
                <Typography sx={{fontSize: "0.75rem", fontWeight: 600, color: ins.color}}>{ins.text}</Typography>
              </Box>
            ))}
          </Box>
        </Card>
      )}

      <Box sx={{display: "grid", gridTemplateColumns: {xs: "1fr", md: "2fr 1fr"}, gap: 2}}>
        <Card sx={{p: 2}}>
          <SectionTitle>연령대별 지출</SectionTitle>
          {ageChart && <EChartWrapper option={ageChart} height={byAge.length * 36 + 40} />}
        </Card>
        <Card sx={{p: 2}}>
          <SectionTitle>성별 지출 비율</SectionTitle>
          {genderChart && <EChartWrapper option={genderChart} height={220} />}
        </Card>
      </Box>
      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={thSx}>연령</TableCell>
                <TableCell sx={thSx}>성별</TableCell>
                <TableCell align="right" sx={thSx}>노출</TableCell>
                <TableCell align="right" sx={thSx}>클릭</TableCell>
                <TableCell align="right" sx={thSx}>지출</TableCell>
                <TableCell align="right" sx={thSx}>CTR</TableCell>
                <TableCell align="right" sx={thSx}>CVR</TableCell>
                <TableCell align="right" sx={thSx}>CPA</TableCell>
                <TableCell align="right" sx={thSx}>비중</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((d, i) => (
                <TableRow key={i} hover>
                  <TableCell sx={tdSx}>{d.age}</TableCell>
                  <TableCell sx={tdSx}>{d.gender === "male" ? "남" : d.gender === "female" ? "여" : "미분류"}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(d.impressions)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(d.clicks)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{krwCompact(d.spend)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{fmtPct(d.ctr)}</TableCell>
                  <TableCell align="right" sx={{...tdSx, color: d.clicks < 30 ? "text.disabled" : undefined}}>{fmtPct(calcCvr(d.conversions, d.clicks))}{d.clicks < 30 && " *"}</TableCell>
                  <TableCell align="right" sx={{...tdSx, color: d.clicks < 30 ? "text.disabled" : undefined}}>{calcCpa(d.spend, d.conversions) > 0 ? krwCompact(calcCpa(d.spend, d.conversions)) : "-"}{d.clicks < 30 && d.conversions > 0 && " *"}</TableCell>
                  <TableCell align="right" sx={tdSx}>{Number.isFinite(d.spendShare) ? d.spendShare.toFixed(1) : "0.0"}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
      {data.some(d => d.clicks < 30) && (
        <Typography sx={{fontSize: "0.625rem", color: "text.disabled"}}>* 클릭 30건 미만 — 통계적 신뢰도가 낮을 수 있습니다</Typography>
      )}
    </Box>
  );
}

/* ═══════════════════════════════════════════════
   Tab 4: 플랫폼 · 지면 (통합)
   ═══════════════════════════════════════════════ */

function PlatformPositionTab({accountId, dateRange}: TabProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const labelColor = isDark ? "#CBD5E1" : "#475569";

  const platformQuery = useQuery({
    ...trpc.breakdowns.getByType.queryOptions({accountId, breakdownType: "publisher_platform", dateStart: dateRange.dateStart, dateEnd: dateRange.dateEnd, level: "ad"}),
    staleTime: STALE_TIME.NORMAL,
  });
  const positionQuery = useQuery({
    ...trpc.breakdowns.getByType.queryOptions({accountId, breakdownType: "platform_position", dateStart: dateRange.dateStart, dateEnd: dateRange.dateEnd, level: "ad"}),
    staleTime: STALE_TIME.NORMAL,
  });

  const platforms = useMemo(() =>
    ((platformQuery.data ?? []) as {platform: string; impressions: number; reach: number; clicks: number; spend: number; conversions: number; ctr: number; cpc: number; spendShare: number}[])
      .filter(d => d.spend > 0 && d.platform !== "unknown"),
    [platformQuery.data]);
  const positions = useMemo(() =>
    ((positionQuery.data ?? []) as {publisherPlatform: string; platformPosition: string; impressions: number; reach: number; clicks: number; spend: number; conversions: number; ctr: number; cpc: number; spendShare: number}[])
      .filter(d => d.spend > 0 && d.publisherPlatform !== "unknown" && d.platformPosition !== "unknown"),
    [positionQuery.data]);

  const [showAllPositions, setShowAllPositions] = useState(false);
  const PLABELS: Record<string, string> = {facebook: "Facebook", instagram: "Instagram", audience_network: "AN", messenger: "Messenger", threads: "Threads"};

  const platformDonut = useMemo<EChartsOption | null>(() => {
    if (platforms.length === 0) return null;
    return {
      tooltip: {trigger: "item", formatter: (p: any) => `${p.name}: ${krwCompact(p.value)} (${p.percent}%)`, textStyle: {fontSize: 11}},
      series: [{type: "pie", radius: ["45%", "70%"], data: platforms.map(d => ({name: PLABELS[d.platform] ?? d.platform, value: Math.round(d.spend)})), label: {fontSize: 11}, itemStyle: {borderRadius: 4}}],
    };
  }, [platforms]);

  const positionBar = useMemo<EChartsOption | null>(() => {
    if (positions.length === 0) return null;
    const top8 = positions.slice(0, 8);
    return {
      tooltip: {trigger: "axis", textStyle: {fontSize: 11}},
      grid: {left: 120, right: 16, top: 8, bottom: 24},
      xAxis: {type: "value", axisLabel: {fontSize: 10, color: labelColor}},
      yAxis: {type: "category", data: top8.map(d => d.platformPosition).reverse(), axisLabel: {fontSize: 9, color: labelColor}},
      series: [{type: "bar", data: top8.map(d => d.spend).reverse(), itemStyle: {color: "#2563EB", borderRadius: [0, 4, 4, 0]}, barWidth: 14}],
    };
  }, [positions, labelColor]);

  if (platformQuery.isLoading || positionQuery.isLoading) return <LoadingBox />;
  if (platforms.length === 0 && positions.length === 0) return <EmptyState message="선택한 기간에 플랫폼/지면 데이터가 없습니다." />;

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      {/* 차트 */}
      <Box sx={{display: "grid", gridTemplateColumns: {xs: "1fr", md: "1fr 1fr"}, gap: 2}}>
        <Card sx={{p: 2}}>
          <SectionTitle>플랫폼별 지출 비율</SectionTitle>
          {platformDonut && <EChartWrapper option={platformDonut} height={240} />}
        </Card>
        <Card sx={{p: 2}}>
          <SectionTitle>지면별 지출 Top 8</SectionTitle>
          {positionBar && <EChartWrapper option={positionBar} height={240} />}
        </Card>
      </Box>

      {/* 플랫폼 테이블 */}
      <Card>
        <Box sx={{p: 1.5}}><SectionTitle>플랫폼별 성과</SectionTitle></Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={thSx}>플랫폼</TableCell>
                <TableCell align="right" sx={thSx}>노출</TableCell>
                <TableCell align="right" sx={thSx}>클릭</TableCell>
                <TableCell align="right" sx={thSx}>전환</TableCell>
                <TableCell align="right" sx={thSx}>지출</TableCell>
                <TableCell align="right" sx={thSx}>CTR</TableCell>
                <TableCell align="right" sx={thSx}>CPC</TableCell>
                <TableCell align="right" sx={thSx}>CVR</TableCell>
                <TableCell align="right" sx={thSx}>비중</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {platforms.map(d => (
                <TableRow key={d.platform} hover>
                  <TableCell sx={{...tdSx, fontWeight: 600}}>{PLABELS[d.platform] ?? d.platform}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(d.impressions)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(d.clicks)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{d.conversions}</TableCell>
                  <TableCell align="right" sx={tdSx}>{krwCompact(d.spend)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{fmtPct(d.ctr)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{krwCompact(d.cpc)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{fmtPct(calcCvr(d.conversions, d.clicks))}</TableCell>
                  <TableCell align="right" sx={tdSx}>{Number.isFinite(d.spendShare) ? d.spendShare.toFixed(1) : "0.0"}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* 지면 테이블 */}
      <Card>
        <Box sx={{p: 1.5}}><SectionTitle>지면별 성과</SectionTitle></Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={thSx}>플랫폼</TableCell>
                <TableCell sx={thSx}>지면</TableCell>
                <TableCell align="right" sx={thSx}>노출</TableCell>
                <TableCell align="right" sx={thSx}>클릭</TableCell>
                <TableCell align="right" sx={thSx}>전환</TableCell>
                <TableCell align="right" sx={thSx}>지출</TableCell>
                <TableCell align="right" sx={thSx}>CTR</TableCell>
                <TableCell align="right" sx={thSx}>CPC</TableCell>
                <TableCell align="right" sx={thSx}>CVR</TableCell>
                <TableCell align="right" sx={thSx}>비중</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(showAllPositions ? positions : positions.filter(d => d.spendShare >= 0.1)).map((d, i) => (
                <TableRow key={i} hover>
                  <TableCell sx={{...tdSx, fontWeight: 600}}>{PLABELS[d.publisherPlatform] ?? d.publisherPlatform}</TableCell>
                  <TableCell sx={tdSx}>{d.platformPosition}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(d.impressions)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{numCompact(d.clicks)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{d.conversions}</TableCell>
                  <TableCell align="right" sx={tdSx}>{krwCompact(d.spend)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{fmtPct(d.ctr)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{krwCompact(d.cpc)}</TableCell>
                  <TableCell align="right" sx={tdSx}>{fmtPct(calcCvr(d.conversions, d.clicks))}</TableCell>
                  <TableCell align="right" sx={tdSx}>{Number.isFinite(d.spendShare) ? d.spendShare.toFixed(1) : "0.0"}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {positions.filter(d => d.spendShare < 0.1).length > 0 && (
          <Box sx={{p: 1, textAlign: "center"}}>
            <Chip
              label={showAllPositions ? "주요 지면만 보기" : `소액 지면 ${positions.filter(d => d.spendShare < 0.1).length}개 더 보기`}
              size="small"
              variant="outlined"
              onClick={() => setShowAllPositions(!showAllPositions)}
              sx={{fontSize: "0.6875rem"}}
            />
          </Box>
        )}
      </Card>
    </Box>
  );
}

/* ──── Compare Card ──── */

function CompareCard({label, current, previous, change, positiveIsGood = true}: {label: string; current: string; previous?: string; change: number; positiveIsGood?: boolean}) {
  const isPositive = change >= 0;
  const isGood = positiveIsGood ? isPositive : !isPositive;
  return (
    <Card sx={{p: 1.5}}>
      <Typography sx={{fontSize: "0.6875rem", color: "text.secondary", mb: 0.25}}>{label}</Typography>
      <Typography sx={{fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.2}}>{current}</Typography>
      <Box sx={{display: "flex", alignItems: "center", gap: 0.75, mt: 0.25}}>
        {change !== 0 && Number.isFinite(change) && (
          <Typography sx={{fontSize: "0.6875rem", fontWeight: 600, color: isGood ? "#22C55E" : "#EF4444"}}>
            {isPositive ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%
          </Typography>
        )}
        {previous && <Typography sx={{fontSize: "0.5625rem", color: "text.disabled"}}>이전: {previous}</Typography>}
      </Box>
    </Card>
  );
}
