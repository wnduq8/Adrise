import {
  useState,
  useMemo,
  useRef,
  useCallback,
  type MutableRefObject,
} from "react";
import {
  Box,
  Card,
  Chip,
  IconButton,
  Tab,
  Tabs,
  Typography,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {HoverVideoThumbnail} from "./HoverVideoThumbnail";
import {ShareButton} from "../common/ShareButton";
import {calcCvr, calcCpa, fmtPct} from "@adrise/core-meta-ads";
import {krwCompact} from "@adrise/core-formatting";

/** Single creative card data for the carousel */
export interface CarouselCreative {
  id: string;
  name: string;
  campaignName: string;
  thumbnailUrl: string;
  videoSourceUrl?: string;
  type: "video" | "image";
  impressions: number;
  linkClicks: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpm: number;
  roas: number;
  conversions: number;
  effectiveStatus?: string | null;
  campaignId?: string;
}

type SortTab = "ctr" | "roas" | "conversions" | "spend";

interface CreativeCarouselProps {
  /** Array of creative items to rank and display */
  items: CarouselCreative[];
  /** Campaign IDs that are running today (from today_spend) */
  todayActiveCampaigns?: string[];
  /** Fires when a card is clicked, e.g. to open detail panel */
  onCardClick?: (id: string) => void;
}

const TAB_LABELS: Record<SortTab, string> = {
  spend: "지출 기준",
  ctr: "CTR 기준",
  roas: "ROAS 기준",
  conversions: "전환수 기준",
};

const RANK_COLORS = ["#FFD700", "#C0C0C0", "#CD7F32"];

/**
 * Creative ranking carousel with tab-based sorting.
 * Shows 4 cards at a time on desktop, 2 on tablet, 1 on mobile.
 * Left/right navigation arrows for pagination.
 *
 * @see docs/constraints.md for design-token decisions.
 */
export function CreativeCarousel({
  items,
  todayActiveCampaigns,
  onCardClick,
}: CreativeCarouselProps) {
  const theme = useTheme();
  const isTablet = useMediaQuery(theme.breakpoints.down("lg"));
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const visibleCount = isMobile ? 1 : isTablet ? 3 : 5;

  const [tab, setTab] = useState<SortTab>("spend");
  const [startIdx, setStartIdx] = useState(0);
  const [activeOnly, setActiveOnly] = useState(false);

  const MIN_SPEND_FOR_RANKING = 200_000; // 지출 20만원 미만 제외

  const sorted = useMemo(() => {
    let copy = items.filter((c) => c.spend >= MIN_SPEND_FOR_RANKING);
    if (activeOnly && todayActiveCampaigns) {
      const activeSet = new Set(todayActiveCampaigns);
      copy = copy.filter(
        (c) =>
          c.effectiveStatus === "ACTIVE" &&
          c.campaignId &&
          activeSet.has(c.campaignId),
      );
    }
    switch (tab) {
      case "ctr":
        copy.sort((a, b) => b.ctr - a.ctr);
        break;
      case "roas":
        copy.sort((a, b) => b.roas - a.roas);
        break;
      case "conversions":
        copy.sort((a, b) => b.conversions - a.conversions);
        break;
      case "spend":
        copy.sort((a, b) => b.spend - a.spend);
        break;
    }
    return copy;
  }, [items, tab, activeOnly, todayActiveCampaigns]);

  const maxStart = Math.max(0, sorted.length - visibleCount);

  function handleTabChange(_: React.SyntheticEvent, v: SortTab) {
    setTab(v);
    setStartIdx(0);
  }

  function prev() {
    setStartIdx((s) => Math.max(0, s - 1));
  }

  function next() {
    setStartIdx((s) => Math.min(maxStart, s + 1));
  }

  const visible = sorted.slice(startIdx, startIdx + visibleCount);

  return (
    <Box
      sx={{display: "flex", flexDirection: "column", gap: 1, height: "100%"}}
    >
      {/* Tabs + Active filter */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Tabs
          value={tab}
          onChange={handleTabChange}
          variant="scrollable"
          scrollButtons={false}
          sx={{minHeight: 32}}
        >
          {(Object.keys(TAB_LABELS) as SortTab[]).map((key) => (
            <Tab
              key={key}
              value={key}
              label={TAB_LABELS[key]}
              sx={{minHeight: 32, py: 0.5, fontSize: "0.6875rem"}}
            />
          ))}
        </Tabs>
        <Chip
          label="실행 중만"
          size="small"
          variant={activeOnly ? "filled" : "outlined"}
          color={activeOnly ? "success" : "default"}
          onClick={() => {
            setActiveOnly((v) => !v);
            setStartIdx(0);
          }}
          sx={{fontSize: "0.625rem", height: 24, flexShrink: 0}}
        />
      </Box>

      {/* Carousel container */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          flex: 1,
          minHeight: 0,
        }}
      >
        {/* Left arrow */}
        <IconButton
          size="small"
          onClick={prev}
          disabled={startIdx === 0}
          sx={{flexShrink: 0}}
        >
          <ChevronLeftIcon fontSize="small" />
        </IconButton>

        {/* Cards */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: `repeat(${visibleCount}, 1fr)`,
            gap: 1,
            flex: 1,
            minWidth: 0,
          }}
        >
          {visible.map((item, i) => {
            const rank = startIdx + i + 1;
            return (
              <CreativeRankCard
                key={item.id}
                creative={item}
                rank={rank}
                onClick={() => onCardClick?.(item.id)}
              />
            );
          })}
        </Box>

        {/* Right arrow */}
        <IconButton
          size="small"
          onClick={next}
          disabled={startIdx >= maxStart}
          sx={{flexShrink: 0}}
        >
          <ChevronRightIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
}

/* ──── Individual rank card ──── */

function CreativeRankCard({
  creative,
  rank,
  onClick,
}: {
  creative: CarouselCreative;
  rank: number;
  onClick: () => void;
}) {
  const theme = useTheme();
  const badgeColor =
    rank <= 3 ? RANK_COLORS[rank - 1] : theme.palette.text.secondary;
  const fullscreenCloseRef = useRef(0);

  const handleFullscreenChange = useCallback((open: boolean) => {
    if (!open) {
      fullscreenCloseRef.current = Date.now();
    }
  }, []);

  const handleCardClick = useCallback(() => {
    if (Date.now() - fullscreenCloseRef.current < 300) return;
    onClick();
  }, [onClick]);

  return (
    <Card
      onClick={handleCardClick}
      sx={{
        cursor: "pointer",
        overflow: "hidden",
        transition: "box-shadow 0.15s",
        "&:hover": {boxShadow: theme.shadows[3]},
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Thumbnail — 고정 높이 + 호버 시 영상 재생 */}
      <Box sx={{position: "relative"}}>
        <HoverVideoThumbnail
          thumbnailUrl={creative.thumbnailUrl}
          videoSourceUrl={creative.videoSourceUrl}
          type={creative.type}
          id={creative.id}
          height={360}
          onFullscreenChange={handleFullscreenChange}
        />
        {/* Rank badge */}
        <Box
          sx={{
            position: "absolute",
            top: 4,
            left: 4,
            zIndex: 2,
            width: 22,
            height: 22,
            borderRadius: "50%",
            bgcolor: badgeColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography
            sx={{
              fontSize: "0.625rem",
              fontWeight: 700,
              color: rank <= 3 ? "#000" : "#fff",
              lineHeight: 1,
            }}
          >
            {rank}
          </Typography>
        </Box>
      </Box>

      {/* Info */}
      <Box sx={{p: 1.5, display: "flex", flexDirection: "column", gap: 0.5}}>
        <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between"}}>
          <Typography
            sx={{
              fontSize: "0.75rem",
              fontWeight: 700,
              color: "text.primary",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              flex: 1,
              minWidth: 0,
            }}
          >
            {creative.name}
          </Typography>
          <ShareButton adId={creative.id} />
        </Box>
        <Typography
          sx={{
            fontSize: "0.625rem",
            color: "text.secondary",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            mb: 0.5,
          }}
        >
          {creative.campaignName}
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 0.5,
          }}
        >
          <MetricInline
            label="노출"
            value={creative.impressions.toLocaleString("ko-KR")}
          />
          <MetricInline
            label="클릭"
            value={creative.linkClicks.toLocaleString("ko-KR")}
          />
          <MetricInline label="CTR" value={`${creative.ctr.toFixed(2)}%`} />
          <MetricInline label="CPC" value={krwCompact(creative.cpc)} />
          <MetricInline label="지출" value={krwCompact(creative.spend)} />
          <MetricInline label="CPM" value={krwCompact(creative.cpm)} />
          <MetricInline
            label="ROAS"
            value={`${(creative.roas * 100).toFixed(0)}`}
            highlight={creative.roas >= 3}
          />
          <MetricInline
            label="전환"
            value={creative.conversions.toLocaleString("ko-KR")}
          />
          <MetricInline
            label="CVR"
            value={fmtPct(calcCvr(creative.conversions, creative.linkClicks))}
          />
          <MetricInline
            label="CPA"
            value={calcCpa(creative.spend, creative.conversions) > 0 ? krwCompact(calcCpa(creative.spend, creative.conversions)) : "-"}
          />
        </Box>
      </Box>
    </Card>
  );
}

function MetricInline({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <Box sx={{display: "flex", flexDirection: "column"}}>
      <Typography
        sx={{fontSize: "0.625rem", color: "text.secondary", lineHeight: 1.3}}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: "0.6875rem",
          fontWeight: 600,
          color: highlight ? "#22C55E" : "text.primary",
          lineHeight: 1.3,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}
