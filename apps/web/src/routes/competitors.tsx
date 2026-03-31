import {useState, useCallback, useMemo, useRef, useEffect} from "react";
import {createFileRoute} from "@tanstack/react-router";
import {useQuery, useMutation, useQueryClient} from "@tanstack/react-query";
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tab,
  TextField,
  Snackbar,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LaunchIcon from "@mui/icons-material/Launch";
import ShareIcon from "@mui/icons-material/Share";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import SyncIcon from "@mui/icons-material/Sync";
import LinearProgress from "@mui/material/LinearProgress";
import dayjs from "dayjs";

import {HoverVideoThumbnail} from "../components/creative/HoverVideoThumbnail";

import {trpc} from "../trpc/client";
import {useActiveAccount} from "../hooks/useActiveAccount";

export const Route = createFileRoute("/competitors")({
  component: CompetitorsPage,
});

const COUNTRIES = [
  {code: "KR", label: "한국"},
  {code: "US", label: "미국"},
  {code: "JP", label: "일본"},
  {code: "GB", label: "영국"},
  {code: "DE", label: "독일"},
  {code: "FR", label: "프랑스"},
  {code: "TW", label: "대만"},
  {code: "SG", label: "싱가포르"},
  {code: "ALL", label: "전체"},
];

type SortBy = "newest" | "oldest";
type MediaFilter = "all" | "video" | "image";

/* ──── Main Page ──── */

function CompetitorsPage() {
  const {accountId} = useActiveAccount();
  const [tab, setTab] = useState(0);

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
        <CircularProgress size={32} />
      </Box>
    );
  }

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{
          minHeight: 36,
          "& .MuiTab-root": {minHeight: 36, fontSize: "0.8125rem", py: 0.5},
        }}
      >
        <Tab label="소재 갤러리" />
        <Tab label="브랜드 설정" />
      </Tabs>
      {tab === 0 && <GalleryTab accountId={accountId} />}
      {tab === 1 && <BrandSettingsTab accountId={accountId} />}
    </Box>
  );
}

/* ──── Tab 0: Gallery ──── */

function GalleryTab({accountId}: {accountId: string}) {
  const [selectedBrandIds, setSelectedBrandIds] = useState<Set<number>>(
    new Set(),
  );
  const [mediaType, setMediaType] = useState<MediaFilter>("all");
  const [activeOnly, setActiveOnly] = useState(true);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [selectedAdId, setSelectedAdId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  // Infinite scroll — single query + accumulate pattern
  const [offset, setOffset] = useState(0);
  const [accumulated, setAccumulated] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Build a stable filter key to detect changes
  const filterKey = `${accountId}-${[...selectedBrandIds].sort().join(",")}-${mediaType}-${activeOnly}-${favoritesOnly}-${search}-${sortBy}`;
  const prevFilterKey = useRef(filterKey);

  // Reset accumulated data when any filter changes
  if (prevFilterKey.current !== filterKey) {
    prevFilterKey.current = filterKey;
    setAccumulated([]);
    setOffset(0);
    setHasMore(true);
  }

  const statsQuery = useQuery({
    ...trpc.competitors.getBrandStats.queryOptions({accountId}),
    staleTime: 60_000,
  });

  const stats = statsQuery.data ?? [];
  const allBrandIds = useMemo(
    () => new Set(stats.map((s) => s.brand.id)),
    [stats],
  );
  const isAllSelected =
    selectedBrandIds.size === 0 || selectedBrandIds.size === allBrandIds.size;
  const activeBrandIds = isAllSelected ? undefined : [...selectedBrandIds];

  const adsQuery = useQuery({
    ...trpc.competitors.listAds.queryOptions({
      accountId,
      brandIds: activeBrandIds,
      mediaType,
      activeOnly,
      search: search || undefined,
      sortBy,
      limit: 30,
      offset,
    }),
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });

  // Accumulate results when new data arrives
  const lastDataRef = useRef<any[] | undefined>(undefined);
  useEffect(() => {
    const data = adsQuery.data;
    if (!data || data === lastDataRef.current) return;
    lastDataRef.current = data;

    if (offset === 0) {
      setAccumulated(data);
    } else {
      setAccumulated((prev) => {
        const seen = new Set(prev.map((a) => a.id));
        return [...prev, ...data.filter((a: any) => !seen.has(a.id))];
      });
    }
    setHasMore(data.length >= 30);
  }, [adsQuery.data, offset]);

  const allAds = accumulated;
  const isInitialLoading = offset === 0 && adsQuery.isLoading;
  const isLoadingMore = offset > 0 && adsQuery.isFetching;

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || adsQuery.isFetching) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setOffset((prev) => prev + 30);
        }
      },
      {rootMargin: "300px"},
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, adsQuery.isFetching, accumulated.length]);

  // Favorites: check which ads are favorited
  const adIds = useMemo(() => allAds.map((a: any) => a.id), [allAds]);
  const favCheckQuery = useQuery({
    ...trpc.competitors.checkFavorites.queryOptions({adIds}),
    enabled: adIds.length > 0,
    staleTime: 30_000,
  });
  const favoriteSet = useMemo(() => new Set(favCheckQuery.data ?? []), [favCheckQuery.data]);

  const toggleFavMutation = useMutation({
    ...trpc.competitors.toggleFavorite.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [["competitors", "checkFavorites"]]});
      queryClient.invalidateQueries({queryKey: [["competitors", "listFavorites"]]});
    },
  });

  // Favorites-only list
  const favListQuery = useQuery({
    ...trpc.competitors.listFavorites.queryOptions({accountId, limit: 100, offset: 0}),
    enabled: favoritesOnly,
    staleTime: 30_000,
  });

  const displayAds = favoritesOnly ? (favListQuery.data ?? []) : allAds;

  const detailQuery = useQuery({
    ...trpc.competitors.getAd.queryOptions({id: selectedAdId!}),
    enabled: !!selectedAdId,
  });

  const handleBrandToggle = useCallback((brandId: number) => {
    setSelectedBrandIds((prev) => {
      const next = new Set(prev);
      if (next.has(brandId)) next.delete(brandId);
      else next.add(brandId);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedBrandIds(new Set());
  }, []);

  const handleFilterReset = useCallback(() => {
    setSelectedBrandIds(new Set());
    setMediaType("all");
    setActiveOnly(true);
    setFavoritesOnly(false);
    setSearch("");
    setSortBy("newest");
  }, []);

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2.5}}>
      {/* ── Brand Stats ── */}
      {stats.length > 0 && (
        <Box
          sx={{display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center"}}
        >
          <Chip
            label={`전체 ${stats.reduce((s, b) => s + b.total, 0)}`}
            size="small"
            variant={isAllSelected ? "filled" : "outlined"}
            color={isAllSelected ? "primary" : "default"}
            onClick={handleSelectAll}
            sx={{fontSize: "0.75rem", height: 28, fontWeight: 600}}
          />
          {stats.map((s) => {
            const selected = selectedBrandIds.has(s.brand.id);
            return (
              <Chip
                key={s.brand.id}
                label={
                  <Box sx={{display: "flex", alignItems: "center", gap: 0.75}}>
                    <span>{s.brand.displayName}</span>
                    <Box
                      sx={{display: "flex", gap: 0.25, fontSize: "0.625rem"}}
                    >
                      <Box
                        component="span"
                        sx={{
                          color: selected ? "#86EFAC" : "success.main",
                          fontWeight: 700,
                        }}
                      >
                        {s.totalActive}
                      </Box>
                      <Box
                        component="span"
                        sx={{
                          color: selected
                            ? "rgba(255,255,255,0.5)"
                            : "text.disabled",
                        }}
                      >
                        /
                      </Box>
                      <Box
                        component="span"
                        sx={{
                          color: selected
                            ? "rgba(255,255,255,0.7)"
                            : "text.disabled",
                        }}
                      >
                        {s.total}
                      </Box>
                    </Box>
                  </Box>
                }
                size="small"
                variant={selected ? "filled" : "outlined"}
                color={selected ? "primary" : "default"}
                onClick={() => handleBrandToggle(s.brand.id)}
                sx={{fontSize: "0.75rem", height: 28}}
              />
            );
          })}
        </Box>
      )}

      {/* ── Filter & Sort Bar ── */}
      <Box
        sx={{display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap"}}
      >
        {/* Media type */}
        <Box sx={{display: "flex", gap: 0.5}}>
          {(["all", "video", "image"] as const).map((t) => (
            <Chip
              key={t}
              label={t === "all" ? "전체" : t === "video" ? "영상" : "이미지"}
              size="small"
              variant={mediaType === t ? "filled" : "outlined"}
              color={mediaType === t ? "primary" : "default"}
              onClick={() => setMediaType(t)}
              sx={{fontSize: "0.6875rem", height: 26}}
            />
          ))}
        </Box>

        {/* Active status */}
        <Chip
          label={activeOnly ? "활성만" : "전체 상태"}
          size="small"
          variant="outlined"
          color={activeOnly ? "success" : "default"}
          onClick={() => setActiveOnly(!activeOnly)}
          sx={{fontSize: "0.6875rem", height: 26}}
        />

        {/* Favorites */}
        <Chip
          icon={<StarIcon sx={{fontSize: 14}} />}
          label="즐겨찾기"
          size="small"
          variant={favoritesOnly ? "filled" : "outlined"}
          color={favoritesOnly ? "warning" : "default"}
          onClick={() => setFavoritesOnly(!favoritesOnly)}
          sx={{fontSize: "0.6875rem", height: 26}}
        />

        {/* Sort */}
        <Select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortBy)}
          size="small"
          sx={{
            "& .MuiSelect-select": {py: 0.5, fontSize: "0.75rem"},
            height: 28,
          }}
        >
          <MenuItem value="newest" sx={{fontSize: "0.75rem"}}>
            최신순
          </MenuItem>
          <MenuItem value="oldest" sx={{fontSize: "0.75rem"}}>
            오래된순
          </MenuItem>
        </Select>

        {/* Search */}
        <TextField
          placeholder="광고 카피 검색..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{
            ml: "auto",
            width: 220,
            "& input": {fontSize: "0.8125rem", py: 0.75},
          }}
        />

        {/* Reset */}
        {(selectedBrandIds.size > 0 ||
          mediaType !== "all" ||
          !activeOnly ||
          favoritesOnly ||
          search ||
          sortBy !== "newest") && (
          <Chip
            label="필터 초기화"
            size="small"
            variant="outlined"
            onDelete={handleFilterReset}
            sx={{fontSize: "0.6875rem", height: 26}}
          />
        )}
      </Box>

      {/* ── Ad Grid ── */}
      {isInitialLoading ? (
        <Box sx={{display: "flex", justifyContent: "center", py: 10}}>
          <CircularProgress size={32} />
        </Box>
      ) : displayAds.length === 0 && !isInitialLoading ? (
        <Box sx={{textAlign: "center", py: 10}}>
          <Typography
            sx={{
              fontSize: "0.9375rem",
              color: "text.secondary",
              fontWeight: 500,
            }}
          >
            {favoritesOnly
              ? "즐겨찾기한 광고가 없습니다."
              : stats.length === 0
                ? "브랜드 설정 탭에서 경쟁 브랜드를 먼저 등록하세요."
                : "조건에 맞는 광고가 없습니다."}
          </Typography>
        </Box>
      ) : (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(1, 1fr)",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
                lg: "repeat(4, 1fr)",
              },
              gap: 2,
            }}
          >
            {displayAds.map((ad: any) => (
              <AdCard
                key={ad.id}
                ad={ad}
                isFavorited={favoriteSet.has(ad.id)}
                onToggleFavorite={() => toggleFavMutation.mutate({adId: ad.id})}
                onClick={() => setSelectedAdId(ad.id)}
              />
            ))}
          </Box>

          {/* Infinite scroll sentinel */}
          <Box ref={sentinelRef} sx={{height: 1}} />
          {isLoadingMore && (
            <Box sx={{display: "flex", justifyContent: "center", py: 3}}>
              <CircularProgress size={24} />
            </Box>
          )}
          {!hasMore && displayAds.length > 0 && !favoritesOnly && (
            <Typography
              sx={{
                textAlign: "center",
                fontSize: "0.8125rem",
                color: "text.disabled",
                py: 2,
              }}
            >
              모든 광고를 불러왔습니다 ({displayAds.length}개)
            </Typography>
          )}
        </>
      )}

      {/* Detail Drawer */}
      <AdDetailDrawer
        ad={detailQuery.data ?? null}
        open={!!selectedAdId}
        onClose={() => setSelectedAdId(null)}
        isFavorited={selectedAdId ? favoriteSet.has(selectedAdId) : false}
        onToggleFavorite={() => selectedAdId && toggleFavMutation.mutate({adId: selectedAdId})}
      />
    </Box>
  );
}

/* ──── Ad Card ──── */

interface AdCardProps {
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
  ad: {
    id: number;
    libraryId: string;
    brandName: string;
    brandImg: string | null;
    body: string | null;
    images: string | null;
    videos: string | null;
    r2VideoUrl: string | null;
    r2PosterUrl: string | null;
    mediaType: string | null;
    adStartDate: string | null;
    isActive: boolean;
    platforms: string | null;
  };
  onClick: () => void;
}

function AdCard({ad, onClick, isFavorited, onToggleFavorite}: AdCardProps) {
  const [skipClick, setSkipClick] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [snackOpen, setSnackOpen] = useState(false);

  const handleShare = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      setShareLoading(true);
      try {
        const res = await fetch("/api/share/create", {
          method: "POST",
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({competitorAdId: ad.id}),
        });
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as {url: string};
        await navigator.clipboard.writeText(data.url);
        setSnackOpen(true);
      } catch {
        /* ignore */
      } finally {
        setShareLoading(false);
      }
    },
    [ad.id],
  );

  const thumbnail = useMemo(() => {
    if (ad.r2PosterUrl) return ad.r2PosterUrl;
    if (ad.videos) {
      try {
        const v = JSON.parse(ad.videos);
        if (v.length > 0 && v[0]?.posterUrl) return v[0].posterUrl;
      } catch {
        /* ignore */
      }
    }
    if (ad.images) {
      try {
        const i = JSON.parse(ad.images);
        if (i.length > 0 && i[0]?.url) return i[0].url;
      } catch {
        /* ignore */
      }
    }
    return null;
  }, [ad.videos, ad.images, ad.r2PosterUrl]);

  const videoUrl = useMemo(() => {
    if (ad.r2VideoUrl) return ad.r2VideoUrl;
    if (ad.videos) {
      try {
        const v = JSON.parse(ad.videos);
        if (v.length > 0 && v[0]?.url) return v[0].url;
      } catch {
        /* ignore */
      }
    }
    return undefined;
  }, [ad.videos, ad.r2VideoUrl]);

  const platforms: string[] = useMemo(() => {
    if (!ad.platforms) return [];
    try {
      return JSON.parse(ad.platforms);
    } catch {
      return [];
    }
  }, [ad.platforms]);

  const isVideo = ad.mediaType === "video";

  const handleCardClick = useCallback(() => {
    if (skipClick) return;
    onClick();
  }, [skipClick, onClick]);

  const handleFullscreenChange = useCallback((open: boolean) => {
    setSkipClick(true);
    if (!open) {
      setTimeout(() => setSkipClick(false), 500);
    }
  }, []);

  return (
    <Card
      onClick={handleCardClick}
      sx={{
        cursor: "pointer",
        "&:hover": {boxShadow: 6, transform: "translateY(-2px)"},
        transition: "all 0.2s",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Hover video thumbnail (9:16) */}
      <Box sx={{position: "relative"}}>
        <HoverVideoThumbnail
          thumbnailUrl={thumbnail ?? ""}
          videoSourceUrl={isVideo ? videoUrl : undefined}
          type={isVideo ? "video" : "image"}
          id={String(ad.id)}
          height={360}
          onFullscreenChange={handleFullscreenChange}
        />
        {/* Status badge */}
        <Chip
          label={ad.isActive ? "활성" : "종료"}
          size="small"
          color={ad.isActive ? "success" : "default"}
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            fontSize: "0.625rem",
            height: 20,
            fontWeight: 600,
            zIndex: 1,
          }}
        />
      </Box>

      {/* Info */}
      <Box sx={{p: 1.5, flex: 1, display: "flex", flexDirection: "column"}}>
        {/* Brand + Share */}
        <Box sx={{display: "flex", alignItems: "center", gap: 0.75, mb: 0.75}}>
          {ad.brandImg && (
            <Avatar src={ad.brandImg} sx={{width: 20, height: 20}} />
          )}
          <Typography
            sx={{
              fontSize: "0.8125rem",
              fontWeight: 700,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              flex: 1,
            }}
          >
            {ad.brandName}
          </Typography>
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); onToggleFavorite?.(); }}
            sx={{p: 0.25}}
          >
            {isFavorited
              ? <StarIcon sx={{fontSize: 16, color: "#FBBF24"}} />
              : <StarBorderIcon sx={{fontSize: 16, color: "text.disabled"}} />}
          </IconButton>
          <Tooltip title="공유 링크 복사" arrow>
            <IconButton
              size="small"
              onClick={handleShare}
              disabled={shareLoading}
              sx={{p: 0.25}}
            >
              {shareLoading ? (
                <CircularProgress size={12} />
              ) : (
                <ShareIcon sx={{fontSize: 14, color: "text.secondary"}} />
              )}
            </IconButton>
          </Tooltip>
        </Box>

        {/* Body preview */}
        {ad.body && (
          <Typography
            sx={{
              fontSize: "0.75rem",
              color: "text.secondary",
              overflow: "hidden",
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              lineHeight: 1.5,
              mb: 1,
              minHeight: "2.25rem",
            }}
          >
            {ad.body}
          </Typography>
        )}

        {/* Meta */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.75,
            flexWrap: "wrap",
            mt: "auto",
          }}
        >
          {ad.adStartDate && (
            <Typography sx={{fontSize: "0.6875rem", color: "text.disabled"}}>
              {dayjs(ad.adStartDate).format("YYYY.M.D")}
            </Typography>
          )}
          {platforms.map((p) => (
            <Chip
              key={p}
              label={p}
              size="small"
              variant="outlined"
              sx={{fontSize: "0.5625rem", height: 18}}
            />
          ))}
        </Box>
      </Box>

      <Snackbar
        open={snackOpen}
        autoHideDuration={2000}
        onClose={() => setSnackOpen(false)}
        message="공유 링크가 복사되었습니다"
        anchorOrigin={{vertical: "bottom", horizontal: "center"}}
      />
    </Card>
  );
}

/* ──── Ad Detail Drawer ──── */

function AdDetailDrawer({
  ad,
  open,
  onClose,
  isFavorited,
  onToggleFavorite,
}: {
  ad: any | null;
  open: boolean;
  onClose: () => void;
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
}) {
  const adId = ad?.id;
  const [shareLoading, setShareLoading] = useState(false);
  const [shareSnackOpen, setShareSnackOpen] = useState(false);

  const handleShare = useCallback(async () => {
    if (!adId) return;
    setShareLoading(true);
    try {
      const res = await fetch("/api/share/create", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({competitorAdId: adId}),
      });
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as {url: string};
      await navigator.clipboard.writeText(data.url);
      setShareSnackOpen(true);
    } catch {
      /* ignore */
    } finally {
      setShareLoading(false);
    }
  }, [adId]);

  const videoUrl = useMemo(() => {
    if (!ad) return null;
    if (ad.r2VideoUrl) return ad.r2VideoUrl;
    if (ad.videos) {
      try {
        const v = JSON.parse(ad.videos);
        if (v.length > 0 && v[0]?.url) return v[0].url;
      } catch {
        /* ignore */
      }
    }
    return null;
  }, [adId]); // eslint-disable-line react-hooks/exhaustive-deps

  const images: {url: string}[] = useMemo(() => {
    if (!ad?.images) return [];
    try {
      const parsed = JSON.parse(ad.images);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [adId]); // eslint-disable-line react-hooks/exhaustive-deps

  const platforms: string[] = useMemo(() => {
    if (!ad?.platforms) return [];
    try {
      const parsed = JSON.parse(ad.platforms);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [adId]); // eslint-disable-line react-hooks/exhaustive-deps

  const lifespan = useMemo(() => {
    if (!ad?.adStartDate) return null;
    const end = ad.becameInactiveAt ? dayjs(ad.becameInactiveAt) : dayjs();
    return end.diff(dayjs(ad.adStartDate), "day");
  }, [adId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{sx: {width: {xs: "100%", sm: 440}}}}
    >
      {ad && (
        <Box sx={{display: "flex", flexDirection: "column", height: "100%"}}>
          {/* Header */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              p: 2,
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <Box sx={{display: "flex", alignItems: "center", gap: 1}}>
              {ad.brandImg && (
                <Avatar src={ad.brandImg} sx={{width: 28, height: 28}} />
              )}
              <Typography sx={{fontSize: "0.9375rem", fontWeight: 700}}>
                {ad.brandName}
              </Typography>
            </Box>
            <Box sx={{display: "flex", alignItems: "center", gap: 0.5}}>
              <Tooltip title={isFavorited ? "즐겨찾기 해제" : "즐겨찾기"} arrow>
                <IconButton size="small" onClick={onToggleFavorite}>
                  {isFavorited
                    ? <StarIcon sx={{fontSize: 20, color: "#FBBF24"}} />
                    : <StarBorderIcon sx={{fontSize: 20}} />}
                </IconButton>
              </Tooltip>
              <Tooltip title="공유 링크 복사" arrow>
                <IconButton
                  size="small"
                  onClick={handleShare}
                  disabled={shareLoading}
                >
                  {shareLoading ? (
                    <CircularProgress size={16} />
                  ) : (
                    <ShareIcon sx={{fontSize: 18}} />
                  )}
                </IconButton>
              </Tooltip>
              <IconButton size="small" onClick={onClose}>
                <CloseIcon sx={{fontSize: 20}} />
              </IconButton>
            </Box>
          </Box>

          <Box sx={{flex: 1, overflow: "auto", p: 2}}>
            {/* Media */}
            {videoUrl ? (
              <Box
                component="video"
                controls
                src={videoUrl}
                poster={ad.r2PosterUrl ?? undefined}
                sx={{
                  width: "100%",
                  borderRadius: 1.5,
                  mb: 2,
                  maxHeight: 320,
                  bgcolor: "black",
                }}
              />
            ) : images.length > 0 ? (
              <Box
                component="img"
                src={images[0].url}
                sx={{
                  width: "100%",
                  borderRadius: 1.5,
                  mb: 2,
                  maxHeight: 320,
                  objectFit: "contain",
                  bgcolor: "grey.50",
                }}
              />
            ) : null}

            {/* Info */}
            <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
              <InfoSection label="광고 정보">
                <InfoRow
                  label="시작일"
                  value={
                    ad.adStartDate
                      ? dayjs(ad.adStartDate).format("YYYY.M.D")
                      : "-"
                  }
                />
                <InfoRow label="상태" value={ad.isActive ? "활성" : "종료"} />
                <InfoRow label="플랫폼" value={platforms.join(", ") || "-"} />
                {lifespan !== null && (
                  <InfoRow
                    label="소재 수명"
                    value={`${lifespan}일${ad.isActive ? " (운영 중)" : ""}`}
                  />
                )}
                <InfoRow
                  label="최초 발견"
                  value={
                    ad.firstSeenAt
                      ? dayjs(ad.firstSeenAt).format("YYYY.M.D HH:mm")
                      : "-"
                  }
                />
              </InfoSection>

              {ad.body && (
                <InfoSection label="광고 카피">
                  <Typography
                    sx={{
                      fontSize: "0.8125rem",
                      lineHeight: 1.8,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {ad.body}
                  </Typography>
                </InfoSection>
              )}

              <Box sx={{display: "flex", gap: 1, flexWrap: "wrap"}}>
                {ad.ctaLink && (
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<LaunchIcon sx={{fontSize: 14}} />}
                    href={ad.ctaLink}
                    target="_blank"
                    rel="noopener"
                    sx={{fontSize: "0.75rem"}}
                  >
                    랜딩 페이지
                  </Button>
                )}
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<LaunchIcon sx={{fontSize: 14}} />}
                  href={`https://www.facebook.com/ads/library/?id=${ad.libraryId}`}
                  target="_blank"
                  rel="noopener"
                  sx={{fontSize: "0.75rem"}}
                >
                  Ad Library
                </Button>
              </Box>
            </Box>
          </Box>
        </Box>
      )}
      <Snackbar
        open={shareSnackOpen}
        autoHideDuration={2000}
        onClose={() => setShareSnackOpen(false)}
        message="공유 링크가 클립보드에 복사되었습니다"
        anchorOrigin={{vertical: "bottom", horizontal: "center"}}
      />
    </Drawer>
  );
}

function InfoSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Box>
      <Typography sx={{fontSize: "0.8125rem", fontWeight: 700, mb: 0.75}}>
        {label}
      </Typography>
      {children}
    </Box>
  );
}

function InfoRow({label, value}: {label: string; value: string}) {
  return (
    <Box sx={{display: "flex", justifyContent: "space-between", py: 0.375}}>
      <Typography sx={{fontSize: "0.75rem", color: "text.secondary"}}>
        {label}
      </Typography>
      <Typography sx={{fontSize: "0.75rem", fontWeight: 500}}>
        {value}
      </Typography>
    </Box>
  );
}

/* ──── Tab 1: Brand Settings ──── */

const COLLECTOR_BASE = "https://egnis-marketing-collector.egnis.workers.dev";
const COLLECT_COOLDOWN_MS = 6 * 60 * 60 * 1000; // 6시간

function BrandSettingsTab({accountId}: {accountId: string}) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editBrand, setEditBrand] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [collectingBrands, setCollectingBrands] = useState<Set<number>>(new Set());
  const [collectSnack, setCollectSnack] = useState<{open: boolean; message: string; severity: "success" | "error"}>({open: false, message: "", severity: "success"});

  const handleCollect = useCallback(async (brandId: number, lastCollectedAt: string | null) => {
    // 6시간 쿨다운 체크
    if (lastCollectedAt) {
      const elapsed = Date.now() - new Date(lastCollectedAt).getTime();
      if (elapsed < COLLECT_COOLDOWN_MS) {
        const remaining = Math.ceil((COLLECT_COOLDOWN_MS - elapsed) / (60 * 60 * 1000));
        setCollectSnack({open: true, message: `${remaining}시간 후에 수집할 수 있습니다.`, severity: "error"});
        return;
      }
    }

    setCollectingBrands((prev) => new Set(prev).add(brandId));
    try {
      const res = await fetch(`${COLLECTOR_BASE}/competitor-collect/${brandId}`, {method: "POST"});
      if (res.status === 409) {
        setCollectSnack({open: true, message: "이미 수집 중입니다.", severity: "error"});
        setCollectingBrands((prev) => { const next = new Set(prev); next.delete(brandId); return next; });
        return;
      }
      if (!res.ok) throw new Error("수집 요청 실패");
      setCollectSnack({open: true, message: "수집이 시작되었습니다. 완료까지 5~10분 소요됩니다.", severity: "success"});
      // 수집 진행 중 로딩 유지 → 60초 후 해제 + 데이터 갱신
      setTimeout(() => {
        setCollectingBrands((prev) => { const next = new Set(prev); next.delete(brandId); return next; });
        queryClient.invalidateQueries({queryKey: [["competitors"]]});
      }, 60_000);
    } catch {
      setCollectSnack({open: true, message: "수집 요청에 실패했습니다.", severity: "error"});
      setCollectingBrands((prev) => { const next = new Set(prev); next.delete(brandId); return next; });
    }
  }, [queryClient]);

  const brandsQuery = useQuery({
    ...trpc.competitors.listBrands.queryOptions({accountId}),
    staleTime: 60_000,
  });

  const statsQuery = useQuery({
    ...trpc.competitors.getBrandStats.queryOptions({accountId}),
    staleTime: 60_000,
  });

  const addMutation = useMutation({
    ...trpc.competitors.addBrand.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [["competitors"]]});
      setDialogOpen(false);
    },
  });

  const updateMutation = useMutation({
    ...trpc.competitors.updateBrand.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [["competitors"]]});
      setEditBrand(null);
    },
  });

  const deleteMutation = useMutation({
    ...trpc.competitors.deleteBrand.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: [["competitors"]]});
      setDeleteTarget(null);
    },
  });

  const brands = brandsQuery.data ?? [];
  const statsMap = useMemo(() => {
    const map = new Map<number, {totalActive: number; total: number; lastCollectedAt: string | null}>();
    for (const s of statsQuery.data ?? []) map.set(s.brand.id, s);
    return map;
  }, [statsQuery.data]);

  const handleAdd = useCallback(
    (data: BrandFormData) => {
      addMutation.mutate({accountId, ...data});
    },
    [accountId, addMutation],
  );

  const handleUpdate = useCallback(
    (data: BrandFormData) => {
      if (!editBrand) return;
      updateMutation.mutate({id: editBrand.id, ...data});
    },
    [editBrand, updateMutation],
  );

  return (
    <Box sx={{display: "flex", flexDirection: "column", gap: 2}}>
      <Box sx={{display: "flex", justifyContent: "flex-end"}}>
        <Button
          size="small"
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setDialogOpen(true)}
          sx={{fontSize: "0.8125rem"}}
        >
          브랜드 추가
        </Button>
      </Box>

      {brandsQuery.isLoading ? (
        <Box sx={{display: "flex", justifyContent: "center", py: 4}}>
          <CircularProgress size={24} />
        </Box>
      ) : brands.length === 0 ? (
        <Box sx={{textAlign: "center", py: 10}}>
          <Typography
            sx={{
              fontSize: "0.9375rem",
              color: "text.secondary",
              fontWeight: 500,
            }}
          >
            등록된 경쟁 브랜드가 없습니다.
          </Typography>
          <Typography
            sx={{fontSize: "0.8125rem", color: "text.disabled", mt: 1}}
          >
            상단 "브랜드 추가" 버튼으로 모니터링할 브랜드를 등록하세요.
          </Typography>
        </Box>
      ) : (
        <Card>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{fontSize: "0.75rem", fontWeight: 700}}>
                    브랜드명
                  </TableCell>
                  <TableCell sx={{fontSize: "0.75rem", fontWeight: 700}}>
                    키워드
                  </TableCell>
                  <TableCell sx={{fontSize: "0.75rem", fontWeight: 700}}>
                    Page ID
                  </TableCell>
                  <TableCell sx={{fontSize: "0.75rem", fontWeight: 700}}>
                    국가
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{fontSize: "0.75rem", fontWeight: 700}}
                  >
                    수집 개수
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{fontSize: "0.75rem", fontWeight: 700}}
                  >
                    활성 광고
                  </TableCell>
                  <TableCell sx={{fontSize: "0.75rem", fontWeight: 700}}>
                    마지막 수집
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{fontSize: "0.75rem", fontWeight: 700}}
                  >
                    상태
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{fontSize: "0.75rem", fontWeight: 700}}
                  >
                    액션
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {brands.map((brand) => {
                  const stat = statsMap.get(brand.id);
                  return (
                    <TableRow key={brand.id} hover>
                      <TableCell sx={{fontSize: "0.75rem", fontWeight: 600}}>
                        {brand.displayName}
                      </TableCell>
                      <TableCell sx={{fontSize: "0.75rem"}}>
                        {brand.keyword}
                      </TableCell>
                      <TableCell
                        sx={{fontSize: "0.6875rem", color: "text.secondary"}}
                      >
                        {brand.pageId || "-"}
                      </TableCell>
                      <TableCell sx={{fontSize: "0.75rem"}}>
                        {brand.country}
                      </TableCell>
                      <TableCell align="right" sx={{fontSize: "0.75rem"}}>
                        {brand.maxResults}
                      </TableCell>
                      <TableCell align="right" sx={{fontSize: "0.75rem"}}>
                        {stat?.totalActive ?? "-"}
                      </TableCell>
                      <TableCell sx={{fontSize: "0.6875rem", color: "text.secondary", whiteSpace: "nowrap"}}>
                        {stat?.lastCollectedAt ? dayjs(stat.lastCollectedAt).format("M.D HH:mm") : "-"}
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={brand.isActive ? "활성" : "비활성"}
                          size="small"
                          color={brand.isActive ? "success" : "default"}
                          variant="outlined"
                          sx={{fontSize: "0.625rem", height: 22}}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            gap: 0.5,
                          }}
                        >
                          {collectingBrands.has(brand.id) ? (
                            <Box sx={{width: 60}}>
                              <LinearProgress sx={{borderRadius: 1}} />
                            </Box>
                          ) : (
                            <Tooltip title={
                              stat?.lastCollectedAt && (Date.now() - new Date(stat.lastCollectedAt).getTime()) < COLLECT_COOLDOWN_MS
                                ? `${Math.ceil((COLLECT_COOLDOWN_MS - (Date.now() - new Date(stat.lastCollectedAt).getTime())) / (60 * 60 * 1000))}시간 후 수집 가능`
                                : "즉시 수집"
                            }>
                              <span>
                                <IconButton
                                  size="small"
                                  color="primary"
                                  disabled={!!(stat?.lastCollectedAt && (Date.now() - new Date(stat.lastCollectedAt).getTime()) < COLLECT_COOLDOWN_MS)}
                                  onClick={() => handleCollect(brand.id, stat?.lastCollectedAt ?? null)}
                                >
                                  <SyncIcon sx={{fontSize: 16}} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          )}
                          <Tooltip title="수정">
                            <IconButton
                              size="small"
                              onClick={() => setEditBrand(brand)}
                            >
                              <EditIcon sx={{fontSize: 16}} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="삭제">
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() =>
                                setDeleteTarget({
                                  id: brand.id,
                                  name: brand.displayName,
                                })
                              }
                            >
                              <DeleteIcon sx={{fontSize: 16}} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      <Typography
        sx={{fontSize: "0.6875rem", color: "text.secondary", lineHeight: 1.8}}
      >
        매일 오전 6시에 자동 수집됩니다. Page ID를 입력하면 동명 브랜드 혼동을
        방지합니다. Meta Ad Library에서 광고주 검색 후 URL의 view_all_page_id
        값을 복사하세요.
      </Typography>

      {/* Add Dialog */}
      <BrandFormDialog
        open={dialogOpen}
        title="경쟁 브랜드 추가"
        onClose={() => setDialogOpen(false)}
        onSubmit={handleAdd}
        loading={addMutation.isPending}
      />

      {/* Edit Dialog */}
      <BrandFormDialog
        open={!!editBrand}
        title="브랜드 수정"
        initialData={editBrand ?? undefined}
        onClose={() => setEditBrand(null)}
        onSubmit={handleUpdate}
        loading={updateMutation.isPending}
      />

      {/* Delete Confirm */}
      <Dialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{fontSize: "0.9375rem"}}>브랜드 삭제</DialogTitle>
        <DialogContent>
          <Typography sx={{fontSize: "0.875rem"}}>
            <strong>{deleteTarget?.name}</strong>을(를) 삭제하시겠습니까?
          </Typography>
          <Typography sx={{fontSize: "0.75rem", color: "error.main", mt: 1}}>
            수집된 모든 광고 데이터도 함께 삭제됩니다.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteTarget(null)}
            sx={{fontSize: "0.8125rem"}}
          >
            취소
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() =>
              deleteTarget && deleteMutation.mutate({id: deleteTarget.id})
            }
            disabled={deleteMutation.isPending}
            sx={{fontSize: "0.8125rem"}}
          >
            삭제
          </Button>
        </DialogActions>
      </Dialog>

      {/* Collect result snackbar */}
      <Snackbar
        open={collectSnack.open}
        autoHideDuration={4000}
        onClose={() => setCollectSnack((prev) => ({...prev, open: false}))}
        message={collectSnack.message}
        anchorOrigin={{vertical: "bottom", horizontal: "center"}}
      />
    </Box>
  );
}

/* ──── Brand Form Dialog ──── */

interface BrandFormData {
  keyword: string;
  displayName: string;
  pageId?: string;
  country: string;
  maxResults: number;
}

function BrandFormDialog({
  open,
  title,
  initialData,
  onClose,
  onSubmit,
  loading,
}: {
  open: boolean;
  title: string;
  initialData?: {
    keyword: string;
    displayName: string;
    pageId?: string | null;
    country: string;
    maxResults: number;
  };
  onClose: () => void;
  onSubmit: (data: BrandFormData) => void;
  loading: boolean;
}) {
  const [keyword, setKeyword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [pageId, setPageId] = useState("");
  const [country, setCountry] = useState("KR");
  const [maxResults, setMaxResults] = useState(200);

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setKeyword(initialData?.keyword ?? "");
      setDisplayName(initialData?.displayName ?? "");
      setPageId(initialData?.pageId ?? "");
      setCountry(initialData?.country ?? "KR");
      setMaxResults(initialData?.maxResults ?? 200);
    }
  }, [open, initialData]);

  const handleSubmit = () => {
    if (!keyword.trim() || !displayName.trim()) return;
    onSubmit({
      keyword: keyword.trim(),
      displayName: displayName.trim(),
      pageId: pageId.trim() || undefined,
      country,
      maxResults,
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{sx: {borderRadius: 2}}}
    >
      <DialogTitle sx={{fontSize: "0.9375rem", fontWeight: 700}}>
        {title}
      </DialogTitle>
      <DialogContent
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          pt: "8px !important",
        }}
      >
        <TextField
          label="표시 이름"
          size="small"
          required
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="예: 브레이"
          InputProps={{sx: {fontSize: "0.875rem"}}}
          InputLabelProps={{sx: {fontSize: "0.875rem"}}}
        />
        <TextField
          label="검색 키워드"
          size="small"
          required
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Meta Ad Library에서 검색할 키워드"
          InputProps={{sx: {fontSize: "0.875rem"}}}
          InputLabelProps={{sx: {fontSize: "0.875rem"}}}
        />
        <TextField
          label="Facebook Page ID (선택)"
          size="small"
          value={pageId}
          onChange={(e) => setPageId(e.target.value)}
          placeholder="view_all_page_id 값"
          helperText="동명 브랜드 구분을 위해 입력 권장"
          InputProps={{sx: {fontSize: "0.875rem"}}}
          InputLabelProps={{sx: {fontSize: "0.875rem"}}}
          FormHelperTextProps={{sx: {fontSize: "0.6875rem"}}}
        />
        <TextField
          label="국가"
          size="small"
          select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          InputProps={{sx: {fontSize: "0.875rem"}}}
          InputLabelProps={{sx: {fontSize: "0.875rem"}}}
        >
          {COUNTRIES.map((c) => (
            <MenuItem key={c.code} value={c.code} sx={{fontSize: "0.875rem"}}>
              {c.label} ({c.code})
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="수집 개수"
          size="small"
          type="number"
          value={maxResults}
          onChange={(e) =>
            setMaxResults(Math.min(200, Math.max(1, Number(e.target.value))))
          }
          inputProps={{min: 1, max: 200}}
          helperText="키워드당 최대 수집 광고 수 (1~200)"
          InputProps={{sx: {fontSize: "0.875rem"}}}
          InputLabelProps={{sx: {fontSize: "0.875rem"}}}
          FormHelperTextProps={{sx: {fontSize: "0.6875rem"}}}
        />
      </DialogContent>
      <DialogActions sx={{px: 3, pb: 2}}>
        <Button onClick={onClose} sx={{fontSize: "0.8125rem"}}>
          취소
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading || !keyword.trim() || !displayName.trim()}
          sx={{fontSize: "0.8125rem"}}
        >
          {loading ? <CircularProgress size={16} /> : "저장"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
