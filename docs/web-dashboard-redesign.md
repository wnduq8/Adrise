# 대시보드 UI 개편 — 메타 광고 영상 소재 중심 대시보드

> 메타 크리에이티브 대시보드(아드리엘) 레퍼런스 기반
> 작성일: 2026-03-26

---

## 1. 배경

회사는 컨텐츠 마케터가 다수이며, 릴스 영상 바이럴로 광고 효율을 높이는 전략을 주로 사용한다. 마케터가 가장 많이 확인하는 것은 **"우리가 올린 영상 콘텐츠가 얼마나 광고 효율을 발생시키고 있는가"**이다.

## 2. 메뉴 구조 (3개만 유지)

| # | 메뉴 | 경로 | 아이콘 | 설명 |
|---|------|------|--------|------|
| 1 | **메타 광고** | `/dashboard` | VideoLibrary | 메인 — 영상 소재 중심 크리에이티브 대시보드 |
| 2 | **예산** | `/budget` | AccountBalance | 실시간 예산 소진 모니터링 |
| 3 | **알림 설정** | `/alerts` | Notifications | 리포트/예산/이상감지 알림 설정 |

### 제거 메뉴

| 메뉴 | 이유 |
|------|------|
| 캠페인 (`/campaigns`) | 메타 광고 대시보드에서 캠페인별 필터로 충분 |
| 영상 (`/videos`) | 메타 광고 대시보드에 통합 |
| 소재 (`/creatives`) | 메타 광고 대시보드에 통합 |
| 타겟분석 (`/breakdowns`) | 추후 필요 시 재추가 |
| 리포트 (`/reports`) | 알림 설정에서 자동 리포트로 대체 |
| 설정 (`/settings`) | 추후 필요 시 재추가 |

---

## 3. 메타 광고 대시보드 (`/dashboard`) 상세 설계

### 3-0. 사용 가능한 D1 데이터

스키마 기반으로 대시보드에서 **실제 구현 가능한 데이터**만 정리:

#### 소재 정보 (ad_creatives + ad_videos + ads)

| 필드 | 소스 | 설명 |
|------|------|------|
| 소재명 | `ad_creatives.name` | 크리에이티브 이름 |
| 썸네일 | `ad_creatives.thumbnail_url` | 소재 미리보기 이미지 |
| 영상 URL | `ad_videos.source_url` | 영상 재생 직접 URL |
| 영상 썸네일 | `ad_videos.picture_url` | 영상 미리보기 |
| 영상 길이 | `ad_videos.length` | 초 단위 |
| 영상 제목 | `ad_videos.title` | 영상 파일명/제목 |
| 소재 본문 | `ad_creatives.body` | 광고 텍스트 |
| 소재 제목 | `ad_creatives.title` | 광고 헤드라인 |
| CTA | `ad_creatives.call_to_action_type` | SHOP_NOW, LEARN_MORE 등 |
| 링크 URL | `ad_creatives.link_url` | 랜딩 페이지 URL |
| 소재 유형 | `ad_creatives.video_id` 존재 여부 | 영상(video_id 있음) / 이미지(없음) |

#### 소재별 성과 지표 (daily_insights WHERE level='ad')

| 지표 | 필드 | 포맷 |
|------|------|------|
| 노출수 | `impressions` | 숫자 |
| 도달수 | `reach` | 숫자 |
| 빈도 | `frequency` | 소수점 |
| 클릭수 | `clicks` | 숫자 |
| 링크 클릭 | `inline_link_clicks` | 숫자 |
| 지출 | `spend` | ₩ |
| CPC | `cpc` | ₩ |
| CPM | `cpm` | ₩ |
| CTR | `ctr` | % |
| 링크 CTR | `inline_link_click_ctr` | % |
| 전환수 | `actions` JSON → `purchase` value | 숫자 |
| 전환 매출 | `action_values` JSON → `purchase` value | ₩ |
| ROAS | `purchase_roas` JSON → `omni_purchase` value | x배 |
| 영상 재생수 | `video_play_actions` JSON | 숫자 |
| 25% 시청 | `video_p25_watched_actions` JSON | 숫자 |
| 50% 시청 | `video_p50_watched_actions` JSON | 숫자 |
| 75% 시청 | `video_p75_watched_actions` JSON | 숫자 |
| 100% 시청 | `video_p100_watched_actions` JSON | 숫자 |
| 평균 시청시간 | `video_avg_time_watched_actions` JSON | 초 |
| ThruPlay 비용 | `cost_per_thruplay` JSON | ₩ |

#### 캠페인/광고세트 정보 (JOIN)

| 필드 | 소스 |
|------|------|
| 캠페인명 | `campaigns.name` (ads.campaign_id JOIN) |
| 캠페인 목표 | `campaigns.objective` |
| 광고세트명 | `adsets.name` (ads.adset_id JOIN) |
| 광고세트 최적화 목표 | `adsets.optimization_goal` |

---

### 3-1. 상단: 기간 필터 + 전환 퍼널 배너

```
[지난 7일 ▼] [지난 30일] [커스텀]

┌─────────────────────────────────────────────────────────────────┐
│  노출 103,148  ──▶  링크 클릭 612 (0.59%)  ──▶  구매 45 (7.35%) │
└─────────────────────────────────────────────────────────────────┘
```

**데이터 쿼리:**
```sql
SELECT SUM(impressions), SUM(inline_link_clicks)
FROM daily_insights
WHERE account_id = ? AND level = 'account' AND date_start BETWEEN ? AND ?
-- 구매 전환수는 actions JSON에서 purchase 추출
```

---

### 3-2. Row 1: KPI 카드 + CTR 추이 + 소재 랭킹 캐러셀

```
┌──────────┬─────────────────────────┬────────────────────────────────┐
│ KPI 카드 │  CTR 추이 라인차트       │  🏆 소재 랭킹 캐러셀            │
│ (세로4개)│  (선택 기간)             │  [CTR] [ROAS] [전환수] 탭       │
│          │                        │                                │
│ 📊 노출  │    ╱╲   ╱╲            │  ◀ [1위][2위][3위][4위] ▶        │
│ 10.3만   │  ╱   ╲╱   ╲           │                                │
│ +12.5%↑  │                        │  각 카드:                       │
│          │  0.6%                   │  [썸네일 16:9]                  │
│ 🔗 링크  │                        │  소재명                         │
│ 클릭 612 │                        │  캠페인: xxx                    │
│ +8.6%↑   │                        │  노출: 20,046                   │
│          │                        │  링크클릭: 214                   │
│ 💰 지출  │                        │  CTR: 1.07%                     │
│ ₩327만   │                        │                                │
│ +3.6%↑   │                        │                                │
│          │                        │                                │
│ 📈 ROAS  │                        │                                │
│ 3.6x     │                        │                                │
│ +0.3x↑   │                        │                                │
└──────────┴─────────────────────────┴────────────────────────────────┘
```

**KPI 카드 데이터:**
```sql
-- 현재 기간
SELECT SUM(impressions), SUM(inline_link_clicks), SUM(spend)
FROM daily_insights WHERE account_id=? AND level='account' AND date_start BETWEEN ? AND ?
-- 이전 기간 (증감 계산)
SELECT SUM(impressions), SUM(inline_link_clicks), SUM(spend)
FROM daily_insights WHERE account_id=? AND level='account' AND date_start BETWEEN ?_prev AND ?_prev
-- ROAS: purchase_roas JSON 파싱
```

**CTR 추이 데이터:**
```sql
SELECT date_start, ctr
FROM daily_insights
WHERE account_id=? AND level='account' AND date_start BETWEEN ? AND ?
ORDER BY date_start
```

**소재 랭킹 데이터:**
```sql
SELECT a.ad_id, a.name, a.creative_id, ac.thumbnail_url, ac.video_id,
       c.name as campaign_name,
       SUM(di.impressions) as impressions,
       SUM(di.inline_link_clicks) as link_clicks,
       CASE WHEN SUM(di.impressions) > 0
            THEN CAST(SUM(di.inline_link_clicks) AS REAL) / SUM(di.impressions) * 100
            ELSE 0 END as ctr
FROM ads a
JOIN ad_creatives ac ON a.creative_id = ac.creative_id
JOIN campaigns c ON a.campaign_id = c.campaign_id
LEFT JOIN daily_insights di ON a.ad_id = di.ad_id AND di.level='ad'
  AND di.date_start BETWEEN ? AND ?
WHERE a.account_id = ? AND a.effective_status IN ('ACTIVE','PAUSED')
GROUP BY a.ad_id
ORDER BY ctr DESC -- 또는 ROAS, 전환수
LIMIT 20
```

---

### 3-3. Row 2: 퍼널 차트 + 소재 성과 산점도

```
┌─────────────────────────┬────────────────────────────────────┐
│  📉 퍼널 차트            │  🔵 소재별 성과 분석 (산점도)       │
│                         │  Y: CPC   X: 링크 클릭             │
│  ▼ 노출 103,148 (100%)  │                                    │
│   ▼ 클릭 612 (0.59%)   │     ● 소재A                        │
│    ▼ 구매 45 (7.35%)    │         ● 소재B (큰 버블=높은 지출)  │
│                         │   ● 소재C                          │
│  ECharts Funnel         │              ● 소재D               │
│                         │  ECharts Scatter (버블 크기=지출)    │
└─────────────────────────┴────────────────────────────────────┘
```

**퍼널 데이터:** KPI와 동일 쿼리

**산점도 데이터:**
```sql
SELECT a.ad_id, ac.name,
       SUM(di.inline_link_clicks) as link_clicks,
       CASE WHEN SUM(di.inline_link_clicks) > 0
            THEN SUM(di.spend) / SUM(di.inline_link_clicks)
            ELSE 0 END as cpc,
       SUM(di.spend) as spend
FROM ads a
JOIN ad_creatives ac ON a.creative_id = ac.creative_id
LEFT JOIN daily_insights di ON a.ad_id = di.ad_id AND di.level='ad'
  AND di.date_start BETWEEN ? AND ?
WHERE a.account_id = ?
GROUP BY a.ad_id
HAVING SUM(di.impressions) > 0
```

---

### 3-4. Row 3: 전체 광고 소재 성과 테이블

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 📋 전체 광고 소재 성과 분석                                              │
├──────────┬──────────┬──────────┬──────┬───────┬────────┬──────┬────┬────┤
│ 광고 소재│ 광고세트  │ 캠페인   │CTR ↓│ 노출  │링크클릭 │ 지출  │CPM │ROAS│
├──────────┼──────────┼──────────┼──────┼───────┼────────┼──────┼────┼────┤
│[📷]소재A │ 세트이름 │ 캠페인명 │1.07%│20,046 │  214   │₩58만 │₩29K│4.2x│
│[🎬]소재B │ 세트이름 │ 캠페인명 │0.73%│ 3,719 │   27   │₩26만 │₩70K│7.5x│
│...       │          │          │      │       │        │      │    │    │
├──────────┴──────────┴──────────┴──────┴───────┴────────┴──────┴────┴────┤
│ 페이지당 10건 ▼  │◀ 1 2 3 ... 23 ▶│                                     │
└──────────────────────────────────────────────────────────────────────────┘
```

**테이블 컬럼:**

| 컬럼 | 소스 | 포맷 | 정렬 |
|------|------|------|------|
| 광고 소재 | `ac.thumbnail_url` + `ac.name` | 썸네일(40px) + 텍스트 | - |
| 광고세트 | `adsets.name` | 텍스트 | - |
| 캠페인 | `campaigns.name` | 텍스트 | - |
| CTR | `SUM(inline_link_clicks)/SUM(impressions)*100` | % | ✅ |
| 노출 | `SUM(impressions)` | 숫자 | ✅ |
| 링크 클릭 | `SUM(inline_link_clicks)` | 숫자 | ✅ |
| 지출 | `SUM(spend)` | ₩ | ✅ |
| CPM | `SUM(spend)/SUM(impressions)*1000` | ₩ | ✅ |
| CPC | `SUM(spend)/SUM(inline_link_clicks)` | ₩ | ✅ |
| ROAS | `purchase_roas` JSON 파싱 | x배 | ✅ |

**행 클릭 → 우측 사이드 패널 열림**

---

### 3-5. 우측 사이드 패널 — 소재 상세 (MUI Drawer, width=420px)

소재 행 또는 캐러셀 카드 클릭 시 화면 오른쪽에서 슬라이드 인.

```
┌───────────────────────────────┐
│  ✕  소재 상세                  │
│                               │
│  소재명: 봄 시즌 - 메인 릴스    │
│  유형: 🎬 영상 (0:30)          │
│                               │
│  ┌─────────────────────────┐  │
│  │                         │  │
│  │   [16:9 영상 플레이어]   │  │
│  │   source_url 직접 재생   │  │
│  │   ▶ 🔊 ⛶               │  │
│  │                         │  │
│  └─────────────────────────┘  │
│                               │
│  ─── 광고 정보 ──────────── │
│  캠페인: 봄 시즌 프로모션      │
│  광고세트: 25-34_여성_서울     │
│  제목: 지금이 기회!            │
│  텍스트: 봄 시즌 특가 할인...  │
│  CTA: SHOP_NOW                │
│  URL: https://shop.example... │
│                               │
│  ─── 성과 지표 (2열) ──────  │
│  노출      20,046  │ CTR    1.07% │
│  링크클릭    214   │ CPC   ₩2,749│
│  지출    ₩588,304  │ CPM  ₩29,348│
│  도달     15,230   │ 빈도    1.3  │
│  전환         18   │ ROAS   4.2x │
│                               │
│  ─── 영상 시청 퍼널 ────── │
│  (video_id가 있는 경우만 표시)  │
│  재생시작 ████████ 15,000      │
│  25%도달  ██████   11,250      │
│  50%도달  ████      7,500      │
│  75%도달  ███       5,250      │
│  완료     ██        3,000      │
│  평균시청: 12.5초               │
│  ThruPlay 비용: ₩450           │
│                               │
│  ─── 일별 추이 (미니차트) ── │
│  [노출 + 링크클릭 라인차트]    │
│  (최근 7일)                    │
└───────────────────────────────┘
```

**사이드 패널 데이터 쿼리:**

```sql
-- 소재 + 영상 정보
SELECT ac.*, av.source_url, av.picture_url, av.length, av.title as video_title,
       c.name as campaign_name, c.objective,
       ast.name as adset_name
FROM ad_creatives ac
LEFT JOIN ad_videos av ON ac.video_id = av.video_id
JOIN ads a ON a.creative_id = ac.creative_id
JOIN campaigns c ON a.campaign_id = c.campaign_id
JOIN adsets ast ON a.adset_id = ast.adset_id
WHERE ac.creative_id = ?

-- 소재 성과 집계
SELECT SUM(impressions), SUM(reach), AVG(frequency),
       SUM(inline_link_clicks), SUM(spend), SUM(clicks),
       -- 영상 지표 (JSON 파싱 후 합산)
       video_play_actions, video_p25~p100, video_avg_time_watched
FROM daily_insights
WHERE ad_id IN (SELECT ad_id FROM ads WHERE creative_id = ?)
  AND level = 'ad' AND date_start BETWEEN ? AND ?

-- 일별 추이
SELECT date_start, SUM(impressions), SUM(inline_link_clicks), SUM(spend)
FROM daily_insights
WHERE ad_id IN (SELECT ad_id FROM ads WHERE creative_id = ?)
  AND level = 'ad' AND date_start BETWEEN ? AND ?
GROUP BY date_start ORDER BY date_start
```

---

## 4. 예산 페이지 (`/budget`)

현행 유지. `today_spend` + `campaigns` 테이블 기반.

---

## 5. 알림 설정 페이지 (`/alerts`)

현행 유지. 리포트 알림 / 예산 소진 알림 / 성과 이상 감지 / 알림 내역.

---

## 6. 삭제 대상 파일

| 파일 | 이유 |
|------|------|
| `apps/web/src/routes/campaigns/index.tsx` | 메뉴 제거 |
| `apps/web/src/routes/campaigns/$id.tsx` | 메뉴 제거 |
| `apps/web/src/routes/videos/index.tsx` | 대시보드 통합 |
| `apps/web/src/routes/videos/$id.tsx` | 사이드패널 대체 |
| `apps/web/src/routes/creatives.tsx` | 대시보드 통합 |
| `apps/web/src/routes/breakdowns.tsx` | 메뉴 제거 |
| `apps/web/src/routes/reports.tsx` | 메뉴 제거 |
| `apps/web/src/routes/settings.tsx` | 메뉴 제거 |

## 7. 수정 대상 파일

| 파일 | 변경 |
|------|------|
| `DashboardLayout.tsx` | 메뉴 9개 → 3개 |
| `dashboard.tsx` | **전면 재작성** — 크리에이티브 대시보드 |

## 8. 신규 생성 파일

| 파일 | 설명 |
|------|------|
| `components/creative/FunnelBanner.tsx` | 전환 퍼널 배너 (노출→클릭→구매) |
| `components/creative/CreativeCarousel.tsx` | 소재 랭킹 캐러셀 (CTR/ROAS/전환 탭) |
| `components/creative/CreativeTable.tsx` | 전체 소재 성과 테이블 |
| `components/creative/ScatterChart.tsx` | 소재별 성과 산점도 |
| `components/creative/CreativeDetailPanel.tsx` | 우측 사이드 패널 (Drawer 420px) |

## 9. 구현 순서

1. 사이드바 메뉴 축소 (9개 → 3개: 메타 광고, 예산, 알림 설정)
2. 삭제 대상 파일 제거
3. 신규 컴포넌트 5개 생성
4. dashboard.tsx 전면 재작성
5. tRPC 프로시저 연동 (creatives 라우터 활용)
6. 타입 체크 + 빌드 검증
7. 다크/라이트 모드 동작 확인
