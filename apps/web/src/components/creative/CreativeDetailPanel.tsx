import {
  Box,
  Divider,
  Drawer,
  IconButton,
  Typography,
  Chip,
  Tooltip,
  useTheme,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CloseIcon from "@mui/icons-material/Close";
import {ShareButton} from "../common/ShareButton";
import {VideoPlayer} from "../video/VideoPlayer";
import {EChartWrapper} from "../charts/EChartWrapper";
import type {EChartsOption} from "echarts";
import {useMemo} from "react";
import {calcCtr, calcCvr, calcCpc, calcCpa, calcCpm, calcRoas, fmtPct, objectiveLabel, optimizationGoalLabel} from "@adrise/core-meta-ads";
import {krwCompact} from "@adrise/core-formatting";

/** Full creative data for the detail panel */
export interface CreativeDetail {
  id: string;
  name: string;
  type: "video" | "image";
  thumbnailUrl: string;
  videoSourceUrl?: string;
  campaignName: string;
  adsetName: string;
  title?: string;
  body?: string;
  callToAction?: string;
  linkUrl?: string;
  /* Ad metadata */
  effectiveStatus?: string;
  createdTime?: string;
  objective?: string;
  optimizationGoal?: string;
  videoLength?: number;
  /* Performance metrics */
  impressions: number;
  ctr: number;
  linkClicks: number;
  cpc: number;
  spend: number;
  cpm: number;
  reach?: number;
  frequency?: number;
  conversions: number;
  roas: number;
  engagement?: number;
  /* Video-specific metrics */
  videoPlays?: number;
  videoP25?: number;
  videoP50?: number;
  videoP75?: number;
  videoP100?: number;
  avgWatchTime?: number;
  costPerThruplay?: number;
  /* Daily trend */
  dailyTrend?: {date: string; impressions: number; reach: number; linkClicks: number; spend: number; conversions: number; revenue: number}[];
}

interface CreativeDetailPanelProps {
  /** Whether the drawer is open */
  open: boolean;
  /** Close callback */
  onClose: () => void;
  /** Creative data to display, null when closed */
  creative: CreativeDetail | null;
}

/**
 * Right-side drawer panel (420px) for creative detail view.
 * Shows media preview, ad info, performance metrics, video funnel, daily trend.
 *
 * @see docs/constraints.md for design-token decisions.
 */
export function CreativeDetailPanel({
  open,
  onClose,
  creative,
}: CreativeDetailPanelProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const isVideo = creative?.type === "video";

  /* ──── Video watch funnel chart ──── */
  const funnelOption = useMemo<EChartsOption | null>(() => {
    if (!creative || !isVideo || !creative.videoPlays) return null;
    return {
      tooltip: {trigger: "item", textStyle: {fontSize: 13}},
      series: [
        {
          type: "funnel",
          left: 16,
          right: 16,
          top: 8,
          bottom: 8,
          gap: 2,
          label: {
            show: true,
            position: "inside",
            fontSize: 14,
            fontWeight: 700,
            color: "#FFFFFF",
            formatter: "{b}: {c}",
            textShadowColor: "rgba(0,0,0,0.6)",
            textShadowBlur: 3,
          },
          labelLine: {show: false},
          data: [
            {value: creative.videoPlays, name: "재생시작"},
            {value: creative.videoP25 ?? 0, name: "25% 도달"},
            {value: creative.videoP50 ?? 0, name: "50% 도달"},
            {value: creative.videoP75 ?? 0, name: "75% 도달"},
            {value: creative.videoP100 ?? 0, name: "완료"},
          ],
          itemStyle: {
            borderColor: isDark ? "#1A1D27" : "#FFFFFF",
            borderWidth: 1,
          },
          color: ["#2563EB", "#60A5FA", "#7C3AED", "#A78BFA", "#C4B5FD"],
        },
      ],
    };
  }, [creative, isVideo, isDark]);

  /* ──── Video retention bar chart (%) ──── */
  const retentionOption = useMemo<EChartsOption | null>(() => {
    if (!creative || !isVideo || !creative.videoPlays) return null;
    const plays = creative.videoPlays;
    const dur = creative.videoLength; // seconds (optional)
    const fmtSec = (s: number) => s >= 60 ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : `${Math.round(s)}초`;
    const colors = ["#2563EB", "#60A5FA", "#7C3AED", "#A78BFA", "#C4B5FD"];
    const stages = [
      {name: dur ? `시작 (0초)` : "재생시작", pct: 100},
      {name: dur ? `25% (${fmtSec(dur * 0.25)})` : "25%", pct: +((creative.videoP25 ?? 0) / plays * 100).toFixed(1)},
      {name: dur ? `50% (${fmtSec(dur * 0.5)})` : "50%", pct: +((creative.videoP50 ?? 0) / plays * 100).toFixed(1)},
      {name: dur ? `75% (${fmtSec(dur * 0.75)})` : "75%", pct: +((creative.videoP75 ?? 0) / plays * 100).toFixed(1)},
      {name: dur ? `완료 (${fmtSec(dur)})` : "완료", pct: +((creative.videoP100 ?? 0) / plays * 100).toFixed(1)},
    ];
    return {
      tooltip: {trigger: "axis", axisPointer: {type: "shadow"}, textStyle: {fontSize: 12}, formatter: (params: any) => {
        const p = Array.isArray(params) ? params[0] : params;
        return `${p.name}: ${p.value}%`;
      }},
      grid: {left: dur ? 100 : 56, right: 48, top: 4, bottom: 4},
      xAxis: {type: "value", max: 100, show: false},
      yAxis: {type: "category", data: stages.map(s => s.name).reverse(), axisTick: {show: false}, axisLine: {show: false}, axisLabel: {fontSize: 10, color: isDark ? "#CBD5E1" : "#475569"}},
      series: [{
        type: "bar",
        data: stages.map((s, i) => ({value: s.pct, itemStyle: {color: colors[i], borderRadius: [0, 3, 3, 0]}})).reverse(),
        barWidth: 18,
        label: {show: true, position: "insideRight", fontSize: 11, fontWeight: 600, color: "#FFFFFF", formatter: (p: any) => `${p.value}%`, textShadowColor: "rgba(0,0,0,0.4)", textShadowBlur: 2},
      }],
    };
  }, [creative, isVideo, isDark]);

  /* ──── Daily trend mini line chart ──── */
  // ── 일별 추이 차트 데이터 ──
  const trend = creative?.dailyTrend ?? [];
  const hasTrend = trend.length > 0;
  const trendDates = useMemo(() => trend.map((d) => d.date), [trend]);
  const labelColor = isDark ? "#CBD5E1" : "#475569";
  const gridColor = isDark ? "#1E293B" : "#F1F5F9";
  const axisLineColor = isDark ? "#475569" : "#E8ECF1";

  // 추세 계산: 최근 3일 vs 이전 3일
  const trendBadges = useMemo(() => {
    if (trend.length < 4) return null;
    const recent = trend.slice(-3);
    const prev = trend.slice(-6, -3);
    if (prev.length === 0) return null;

    const avg = (arr: number[]) => arr.reduce((s, v) => s + v, 0) / arr.length;
    const pctChange = (r: number, p: number) => p > 0 ? ((r - p) / p) * 100 : 0;

    const impR = avg(recent.map(d => d.impressions));
    const impP = avg(prev.map(d => d.impressions));
    const ctrR = avg(recent.map(d => calcCtr(d.linkClicks, d.impressions)));
    const ctrP = avg(prev.map(d => calcCtr(d.linkClicks, d.impressions)));
    const roasR = avg(recent.map(d => calcRoas(d.revenue, d.spend)));
    const roasP = avg(prev.map(d => calcRoas(d.revenue, d.spend)));

    const badge = (val: number) => val > 5 ? "up" : val < -5 ? "down" : "flat";
    return {
      impressions: { dir: badge(pctChange(impR, impP)), pct: pctChange(impR, impP) },
      ctr: { dir: badge(pctChange(ctrR, ctrP)), pct: pctChange(ctrR, ctrP) },
      roas: { dir: badge(pctChange(roasR, roasP)), pct: pctChange(roasR, roasP) },
    };
  }, [trend]);

  // 개별 독립 차트 생성 헬퍼
  const makeChart = (
    data: number[],
    color: string,
    yFormatter?: (v: number) => string,
    type: "line" | "bar" = "line",
  ): EChartsOption => ({
    tooltip: { trigger: "axis", textStyle: { fontSize: 11 } },
    grid: { left: 48, right: 12, top: 8, bottom: 4 },
    xAxis: { type: "category", data: trendDates, show: false },
    yAxis: {
      type: "value",
      axisLine: { show: false },
      splitLine: { lineStyle: { color: gridColor } },
      axisLabel: { fontSize: 9, color: labelColor, formatter: yFormatter },
    },
    series: [
      type === "bar"
        ? { type: "bar", data, barWidth: 10, itemStyle: { color, borderRadius: [2, 2, 0, 0] } }
        : { type: "line", data, smooth: true, symbol: "circle", symbolSize: 3, lineStyle: { color, width: 1.5 }, itemStyle: { color }, areaStyle: { color: `${color}15` } },
    ],
  });

  const trendCharts = useMemo(() => {
    if (!hasTrend) return null;
    return {
      impressions: makeChart(trend.map(d => d.impressions), "#2563EB", undefined, "bar"),
      clicks: makeChart(trend.map(d => d.linkClicks), "#22C55E"),
      conversions: makeChart(trend.map(d => d.conversions), "#7C3AED"),
      ctr: makeChart(trend.map(d => calcCtr(d.linkClicks, d.impressions)), "#2563EB", (v: number) => `${v.toFixed(1)}%`),
      cvr: makeChart(trend.map(d => calcCvr(d.conversions, d.linkClicks)), "#22C55E", (v: number) => `${v.toFixed(1)}%`),
      cpc: makeChart(trend.map(d => calcCpc(d.spend, d.linkClicks)), "#EF4444"),
      roas: makeChart(trend.map(d => calcRoas(d.revenue, d.spend) * 100), "#22C55E", (v: number) => `${v.toFixed(0)}`),
      frequency: makeChart(trend.map(d => d.reach > 0 ? d.impressions / d.reach : 0), "#F59E0B"),
      cpm: makeChart(trend.map(d => calcCpm(d.spend, d.impressions)), "#F97316"),
    };
  }, [trend, hasTrend, trendDates, labelColor, gridColor]);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: {xs: "100%", sm: 680},
          bgcolor: "background.paper",
        },
      }}
    >
      {creative && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            height: "100%",
            overflow: "auto",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: 2,
              py: 1.5,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: "0.875rem",
                  color: "text.primary",
                }}
              >
                소재 상세
              </Typography>
            </Box>
            <Box sx={{display: "flex", alignItems: "center", gap: 0.5}}>
              <ShareButton adId={creative.id} />
              <IconButton size="small" onClick={onClose}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          {/* Content */}
          <Box sx={{p: 2, display: "flex", flexDirection: "column", gap: 2}}>
            {/* Creative name + type */}
            <Box>
              <Typography
                sx={{
                  fontWeight: 600,
                  fontSize: "0.8125rem",
                  color: "text.primary",
                  mb: 0.5,
                }}
              >
                {creative.title || creative.name}
              </Typography>
              <Box sx={{display: "flex", gap: 0.5, flexWrap: "wrap"}}>
                <Chip
                  label={isVideo ? "\uD83C\uDFAC 영상" : "\uD83D\uDCF7 이미지"}
                  size="small"
                  variant="outlined"
                />
                {creative.effectiveStatus && (
                  <Chip
                    label={creative.effectiveStatus === "ACTIVE" ? "실행 중" : "일시정지"}
                    size="small"
                    color={creative.effectiveStatus === "ACTIVE" ? "success" : "default"}
                    variant="outlined"
                  />
                )}
                {isVideo && creative.videoLength && (
                  <Chip
                    label={`${creative.videoLength.toFixed(0)}초`}
                    size="small"
                    variant="outlined"
                  />
                )}
                {creative.createdTime && (
                  <Chip
                    label={`생성: ${creative.createdTime.split("T")[0]}`}
                    size="small"
                    variant="outlined"
                  />
                )}
              </Box>
            </Box>

            {/* Media preview */}
            {isVideo && creative.videoSourceUrl ? (
              <VideoPlayer
                src={creative.videoSourceUrl}
                poster={creative.thumbnailUrl || undefined}
              />
            ) : (
              <Box
                sx={{
                  width: "100%",
                  aspectRatio: "16/9",
                  borderRadius: 1,
                  overflow: "hidden",
                  bgcolor: isVideo ? "#2563EB" : "#7C3AED",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {creative.thumbnailUrl ? (
                  <Box
                    component="img"
                    src={creative.thumbnailUrl}
                    alt={creative.name}
                    sx={{width: "100%", height: "100%", objectFit: "cover"}}
                  />
                ) : (
                  <Typography
                    sx={{color: "#fff", fontWeight: 700, fontSize: "1.5rem"}}
                  >
                    {isVideo ? "V" : "I"}
                    {creative.id}
                  </Typography>
                )}
              </Box>
            )}

            {/* Ad info section */}
            <Box>
              <SectionLabel>광고 정보</SectionLabel>
              <InfoRow label="캠페인" value={creative.campaignName} />
              <InfoRow label="광고세트" value={creative.adsetName} />
              {creative.title && (
                <InfoRow label="제목" value={creative.title} />
              )}
              {creative.body && (
                <InfoRow label="텍스트" value={creative.body} />
              )}
              {creative.callToAction && (
                <InfoRow label="CTA" value={creative.callToAction} />
              )}
              {creative.linkUrl && (
                <InfoRow
                  label="URL"
                  value={creative.linkUrl}
                  href={creative.linkUrl}
                />
              )}
              <InfoRow label="캠페인 목표" value={objectiveLabel(creative.objective)} />
              <InfoRow label="최적화 목표" value={optimizationGoalLabel(creative.optimizationGoal)} />
            </Box>

            <Divider />

            {/* Performance metrics 2-column grid */}
            <Box>
              <SectionLabel>성과 지표</SectionLabel>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 1,
                }}
              >
                <MetricCell
                  label="노출"
                  value={creative.impressions.toLocaleString("ko-KR")}
                />
                <MetricCell label="CTR" value={`${creative.ctr.toFixed(2)}%`} />
                <MetricCell
                  label="링크클릭"
                  value={creative.linkClicks.toLocaleString("ko-KR")}
                />
                <MetricCell label="CPC" value={krwCompact(creative.cpc)} />
                <MetricCell label="지출" value={krwCompact(creative.spend)} />
                <MetricCell label="CPM" value={krwCompact(creative.cpm)} />
                <MetricCell
                  label="도달"
                  value={creative.reach?.toLocaleString("ko-KR") ?? "-"}
                />
                <MetricCell
                  label="빈도"
                  value={creative.frequency?.toFixed(1) ?? "-"}
                />
                <MetricCell
                  label="전환"
                  value={creative.conversions.toLocaleString("ko-KR")}
                />
                <MetricCell
                  label="ROAS"
                  value={`${(creative.roas * 100).toFixed(0)}`}
                  highlight={creative.roas >= 3}
                />
                <MetricCell
                  label="CVR"
                  value={fmtPct(calcCvr(creative.conversions, creative.linkClicks))}
                />
                <MetricCell
                  label="CPA"
                  value={calcCpa(creative.spend, creative.conversions) > 0 ? krwCompact(calcCpa(creative.spend, creative.conversions)) : "-"}
                />
                {creative.engagement !== undefined && (
                  <MetricCell
                    label="참여"
                    value={creative.engagement.toLocaleString("ko-KR")}
                    tooltip="좋아요 + 댓글 + 공유 합산"
                  />
                )}
                {creative.costPerThruplay !== undefined && (
                  <MetricCell
                    label="ThruPlay 비용"
                    value={krwCompact(creative.costPerThruplay)}
                    tooltip="영상 완전 시청 1회당 비용"
                  />
                )}
              </Box>
            </Box>

            {/* Video watch funnel */}
            {funnelOption && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>영상 시청 퍼널</SectionLabel>
                  <EChartWrapper option={funnelOption} height={240} />
                  {retentionOption && (
                    <Box sx={{mt: 1.5}}>
                      <Typography sx={{fontSize: "0.6875rem", fontWeight: 600, color: "text.secondary", mb: 0.5}}>
                        시청 잔존율
                      </Typography>
                      <EChartWrapper option={retentionOption} height={160} />
                    </Box>
                  )}
                  {creative.avgWatchTime !== undefined && (
                    <Typography
                      sx={{
                        fontSize: "0.6875rem",
                        color: "text.secondary",
                        mt: 0.5,
                      }}
                    >
                      평균 시청시간: {creative.avgWatchTime.toFixed(1)}초
                    </Typography>
                  )}
                </Box>
              </>
            )}

            {/* Daily trend — 소재 생명주기 */}
            {hasTrend && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>소재 생명주기 추이</SectionLabel>

                  {/* 추세 요약 배지 */}
                  {trendBadges && (
                    <Box sx={{display: "flex", gap: 1.5, mb: 1.5, flexWrap: "wrap", alignItems: "center"}}>
                      {([
                        {label: "노출", ...trendBadges.impressions},
                        {label: "CTR", ...trendBadges.ctr},
                        {label: "ROAS", ...trendBadges.roas},
                      ] as const).map(({label, dir, pct}) => (
                        <Box key={label} sx={{display: "flex", alignItems: "center", gap: 0.5, fontSize: "0.6875rem"}}>
                          <Typography sx={{fontSize: "0.6875rem", color: "text.secondary"}}>{label}</Typography>
                          <Typography sx={{
                            fontSize: "0.6875rem",
                            fontWeight: 700,
                            color: dir === "up" ? "#22C55E" : dir === "down" ? "#EF4444" : "text.disabled",
                          }}>
                            {dir === "up" ? "▲" : dir === "down" ? "▼" : "—"} {Math.abs(pct).toFixed(0)}%
                          </Typography>
                        </Box>
                      ))}
                      <Tooltip title="최근 3일 평균 vs 이전 3일 평균 비교" placement="top" arrow>
                        <InfoOutlinedIcon sx={{fontSize: 14, color: "text.disabled", cursor: "help"}} />
                      </Tooltip>
                    </Box>
                  )}

                  {trendCharts && (
                    <Box sx={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5}}>
                      {([
                        {label: "노출", chart: trendCharts.impressions, color: "#2563EB"},
                        {label: "클릭", chart: trendCharts.clicks, color: "#22C55E"},
                        {label: "전환", chart: trendCharts.conversions, color: "#7C3AED"},
                        {label: "CTR", chart: trendCharts.ctr, color: "#2563EB"},
                        {label: "CVR", chart: trendCharts.cvr, color: "#22C55E"},
                        {label: "CPC", chart: trendCharts.cpc, color: "#EF4444"},
                        {label: "ROAS", chart: trendCharts.roas, color: "#22C55E"},
                        {label: "CPM", chart: trendCharts.cpm, color: "#F97316"},
                        {label: "빈도", chart: trendCharts.frequency, color: "#F59E0B"},
                      ]).map(({label, chart, color}) => (
                        <Box key={label} sx={{border: "1px solid", borderColor: "divider", borderRadius: 1, p: 1}}>
                          <Typography sx={{fontSize: "0.625rem", fontWeight: 600, color, mb: 0.25}}>{label}</Typography>
                          <EChartWrapper option={chart} height={80} />
                        </Box>
                      ))}
                    </Box>
                  )}

                  <Typography sx={{fontSize: "0.5625rem", color: "text.disabled", mt: 1, lineHeight: 1.6}}>
                    추세: 최근 3일 vs 이전 3일 평균 비교. 빈도 상승 + CTR/ROAS 하락 시 소재 교체를 권장합니다.
                  </Typography>
                </Box>
              </>
            )}
          </Box>
        </Box>
      )}
    </Drawer>
  );
}

/* ──── Sub-components ──── */

function SectionLabel({children}: {children: React.ReactNode}) {
  return (
    <Typography
      sx={{
        fontSize: "0.6875rem",
        fontWeight: 600,
        color: "text.secondary",
        textTransform: "uppercase",
        letterSpacing: "0.02em",
        mb: 1,
      }}
    >
      {children}
    </Typography>
  );
}

function InfoRow({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <Box sx={{display: "flex", gap: 1, mb: 0.5}}>
      <Typography
        sx={{
          fontSize: "0.6875rem",
          color: "text.secondary",
          fontWeight: 500,
          minWidth: 56,
          flexShrink: 0,
        }}
      >
        {label}
      </Typography>
      {href ? (
        <Typography
          component="a"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            fontSize: "0.6875rem",
            color: "primary.main",
            wordBreak: "break-all",
            textDecoration: "none",
            "&:hover": {textDecoration: "underline"},
          }}
        >
          {value}
        </Typography>
      ) : (
        <Typography
          sx={{
            fontSize: "0.6875rem",
            color: "text.primary",
            wordBreak: "break-all",
          }}
        >
          {value}
        </Typography>
      )}
    </Box>
  );
}

function MetricCell({
  label,
  value,
  highlight,
  tooltip,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  tooltip?: string;
}) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        py: 0.5,
        px: 1,
        borderRadius: 0.5,
        bgcolor: "action.hover",
      }}
    >
      <Box sx={{display: "flex", alignItems: "center", gap: 0.25}}>
        <Typography
          sx={{fontSize: "0.6875rem", color: "text.secondary", fontWeight: 500}}
        >
          {label}
        </Typography>
        {tooltip && (
          <Tooltip title={tooltip} arrow placement="top">
            <InfoOutlinedIcon sx={{fontSize: 11, color: "text.disabled", cursor: "help"}} />
          </Tooltip>
        )}
      </Box>
      <Typography
        sx={{
          fontSize: "0.75rem",
          fontWeight: 600,
          color: highlight ? "#22C55E" : "text.primary",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}
