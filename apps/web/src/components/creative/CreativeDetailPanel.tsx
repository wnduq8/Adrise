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
  /* Daily trend (last 7 days) */
  dailyTrend?: {date: string; impressions: number; linkClicks: number}[];
}

interface CreativeDetailPanelProps {
  /** Whether the drawer is open */
  open: boolean;
  /** Close callback */
  onClose: () => void;
  /** Creative data to display, null when closed */
  creative: CreativeDetail | null;
}

/** Map Meta objective to Korean label */
function objectiveLabel(v?: string): string {
  const map: Record<string, string> = {
    OUTCOME_SALES: '구매',
    OUTCOME_ENGAGEMENT: '참여',
    OUTCOME_LEADS: '리드',
    OUTCOME_AWARENESS: '인지도',
    OUTCOME_TRAFFIC: '트래픽',
    OUTCOME_APP_PROMOTION: '앱 설치',
    CONVERSIONS: '전환',
    LINK_CLICKS: '트래픽',
    BRAND_AWARENESS: '브랜드 인지도',
    REACH: '도달',
  }
  return v ? map[v] ?? v : '-'
}

/** Map Meta optimization_goal to Korean label */
function goalLabel(v?: string): string {
  const map: Record<string, string> = {
    OFFSITE_CONVERSIONS: '웹사이트 전환',
    RETURN_ON_AD_SPEND: '광고비 대비 수익 (ROAS)',
    VALUE: '전환값 최대화',
    LINK_CLICKS: '링크 클릭',
    IMPRESSIONS: '노출',
    REACH: '도달',
    LANDING_PAGE_VIEWS: '랜딩페이지 조회',
    CONVERSATIONS: '메시지',
  }
  return v ? map[v] ?? v : '-'
}

/** Format large KRW values compactly */
function krw(v: number): string {
  if (v >= 100_000_000) return `₩${(v / 100_000_000).toFixed(1)}억`;
  if (v >= 10_000) return `₩${Math.round(v / 10_000)}만`;
  return `₩${v.toLocaleString("ko-KR")}`;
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

  /* ──── Daily trend mini line chart ──── */
  const trendOption = useMemo<EChartsOption | null>(() => {
    if (!creative?.dailyTrend?.length) return null;
    const dates = creative.dailyTrend.map((d) => d.date);
    const impressions = creative.dailyTrend.map((d) => d.impressions);
    const clicks = creative.dailyTrend.map((d) => d.linkClicks);

    return {
      tooltip: {
        trigger: "axis",
        textStyle: {fontSize: 13},
      },
      legend: {
        data: ["노출", "링크클릭"],
        bottom: 0,
        textStyle: {fontSize: 12, color: isDark ? "#CBD5E1" : "#475569"},
        itemWidth: 12,
        itemHeight: 10,
      },
      grid: {left: 48, right: 16, top: 12, bottom: 40},
      xAxis: {
        type: "category",
        data: dates,
        axisLabel: {fontSize: 12, color: isDark ? "#CBD5E1" : "#475569"},
        axisLine: {lineStyle: {color: isDark ? "#475569" : "#E8ECF1"}},
        axisTick: {show: false},
      },
      yAxis: [
        {
          type: "value",
          axisLine: {show: false},
          splitLine: {lineStyle: {color: isDark ? "#1E293B" : "#F1F5F9"}},
          axisLabel: {fontSize: 12, color: isDark ? "#CBD5E1" : "#475569"},
        },
      ],
      series: [
        {
          name: "노출",
          type: "line",
          data: impressions,
          smooth: true,
          symbol: "circle",
          symbolSize: 3,
          lineStyle: {color: "#2563EB", width: 1.5},
          itemStyle: {color: "#2563EB"},
        },
        {
          name: "링크클릭",
          type: "line",
          data: clicks,
          smooth: true,
          symbol: "circle",
          symbolSize: 3,
          lineStyle: {color: "#22C55E", width: 1.5},
          itemStyle: {color: "#22C55E"},
        },
      ],
    };
  }, [creative, isDark]);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: {xs: "100%", sm: 560},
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
              <InfoRow label="최적화 목표" value={goalLabel(creative.optimizationGoal)} />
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
                <MetricCell label="CPC" value={krw(creative.cpc)} />
                <MetricCell label="지출" value={krw(creative.spend)} />
                <MetricCell label="CPM" value={krw(creative.cpm)} />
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
                  value={`${creative.roas.toFixed(1)}x`}
                  highlight={creative.roas >= 3}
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
                    value={krw(creative.costPerThruplay)}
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

            {/* Daily trend */}
            {trendOption && (
              <>
                <Divider />
                <Box>
                  <SectionLabel>일별 추이 (최근 7일)</SectionLabel>
                  <EChartWrapper option={trendOption} height={240} />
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
