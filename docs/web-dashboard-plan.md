# Adrise Marketing SaaS 대시보드 플랫폼 설계

> Meta Ads 데이터 수집 파이프라인 위에 구축하는 마케터용 SaaS 대시보드

---

## 1. 개요

12개 D1 테이블에 적재된 Meta Ads 데이터를 기반으로, 마케터가 캠페인 성과를 분석하고 영상 소재 효율을 확인하는 대시보드를 구축한다.

### 핵심 요구사항

- **영상 16:9 비율 4그리드 반응형** — 릴스 영상을 크게 재생하면서 광고 지표를 동시에 확인
- **인증 필수 + 계정별 권한** — 로그인 없이 접근 불가, 사용자별 광고계정 권한 분리
- **데일리/주간/월간 리포트** — 기간별 성과 요약 + 전 기간 대비 증감
- 캠페인/광고세트/광고 계층별 성과 드릴다운
- 실시간 예산 소진 모니터링
- 연령/성별/플랫폼/국가별 타겟 분석

### 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| 프레임워크 | TanStack Start (SSR) | CLAUDE.md 필수 |
| UI 프레임워크 | React 19 | CLAUDE.md 필수 |
| **디자인 시스템** | **MUI (Material UI) v6** | @mui/material, @mui/icons-material |
| 스타일 | Tailwind CSS 4 + MUI 테마 커스텀 | 브랜딩 컬러 적용 |
| API | tRPC 11 + TanStack Query | CLAUDE.md 필수 |
| 폼 | react-hook-form + Zod | CLAUDE.md 필수 |
| 날짜 | dayjs | CLAUDE.md 필수 |
| **데이터 시각화** | **Apache ECharts** (echarts-for-react) | D3 기반, 히트맵/퍼널/게이지/지도 지원 |
| 테이블 | MUI DataGrid 또는 TanStack Table | 정렬/필터/페이지네이션 |
| 영상 플레이어 | HTML5 `<video>` | source_url 직접 재생, 16:9 비율 |
| 아이콘 | @mui/icons-material | MUI 통합 |

### MUI 디자인 시스템

- MUI 테마 커스텀: Primary/Secondary 브랜딩 컬러, Typography, Spacing
- 공통 컴포넌트 재사용: Button, Card, Chip, Avatar, Dialog, Drawer, AppBar
- MUI DataGrid: 캠페인/광고 목록 테이블 (정렬, 필터, 페이지네이션 내장)
- MUI 다크/라이트 모드 지원 (추후)

### Apache ECharts 선택 이유

| 비교 | Recharts | ECharts | nivo (D3) |
|------|----------|---------|-----------|
| 차트 종류 | 기본 (라인/바/파이) | **매우 풍부** (히트맵/퍼널/게이지/지도/산점도) | 풍부 (히트맵/스트림/원형) |
| SaaS 사례 | 소규모 | **Datadog, Grafana, Apache Superset** | Stripe Dashboard |
| 대용량 데이터 | 느림 | **Canvas 기반, 빠름** | SVG 기반, 중간 |
| 커스터마이징 | 제한적 | **매우 유연** (option 기반) | 중간 |
| React 통합 | 네이티브 | echarts-for-react | 네이티브 |

---

## 2. 인증 + 계정 권한 시스템

### 인증 흐름

```
비로그인 → /login 리다이렉트
  ↓
"Google로 로그인" 버튼 클릭 (MVP: 바로 대시보드 이동)
  ↓
세션 생성 (KV 저장)
  ↓
사용자 정보 + 허용된 광고계정 목록 로드
  ↓
대시보드 진입 (선택된 광고계정 기준)
```

### 사용자 역할

| 역할 | 접근 범위 | 설명 |
|------|----------|------|
| `admin` | 모든 광고계정 + 모든 메뉴 + 사용자/계정 관리 | 플랫폼 관리자 |
| `manager` | 할당된 광고계정의 모든 메뉴 | 마케팅 팀장 |
| `viewer` | 할당된 광고계정의 허용된 메뉴만 조회 | 마케터 |

### 다중 계정 케이스

| 케이스 | UI 동작 |
|--------|---------|
| 1개 계정만 할당 | 자동 선택, 계정 전환 UI 숨김 |
| 여러 계정 할당 | **상단 AppBar에 계정 전환 드롭다운** |
| 어드민 (전체) | 드롭다운에 모든 계정 표시 + "전체" 옵션 |

### 계정 전환 UI

```
┌─────────────────────────────────────────────────────┐
│  [Adrise Logo]   [🔽 [통합] 마케팅팀 광고계정]   [👤]  │
├─────────────────────────────────────────────────────┤
│  사이드바        │  메인 콘텐츠 영역                  │
```

- 계정 전환 시 모든 데이터가 선택된 계정 기준으로 필터링
- tRPC 컨텍스트에 `selectedAccountId` 주입

### 메뉴 권한 (`ema_user_ad_accounts.permissions`)

```json
["dashboard", "campaigns", "creatives", "videos", "breakdowns", "budget", "reports", "settings"]
```

사이드바 메뉴를 permissions 배열 기준으로 동적 렌더링.

---

## 3. 페이지 구조

```
/login                          로그인 (구글 로그인 버튼)
/                               대시보드 (계정 전체 요약)
/campaigns                      캠페인 목록 + 성과 테이블
/campaigns/:id                  캠페인 상세 (광고세트/광고 드릴다운)
/creatives                      소재 성과 리더보드
/videos                         영상 성과 4그리드 (16:9 반응형)
/videos/:id                     영상 상세 (대형 플레이어 + 지표)
/breakdowns                     타겟 분석 (연령/성별/플랫폼/국가)
/budget                         예산 모니터링 (실시간 지출)
/reports                        리포트 (데일리/주간/월간)
/settings                       계정 관리 (광고계정 활성화/비활성화)
```

### 레이아웃

```
┌──────────────────────────────────────────────────────────┐
│  AppBar: 로고 | 계정 전환 드롭다운 | 알림 | 프로필       │
├──────────┬───────────────────────────────────────────────┤
│ Drawer   │                                               │
│ (240px)  │  메인 콘텐츠 영역                              │
│          │                                               │
│ 📊 대시보드│  (각 페이지 렌더링)                            │
│ 📢 캠페인  │                                               │
│ 🎨 소재   │                                               │
│ 🎬 영상   │                                               │
│ 📈 타겟분석│                                               │
│ 💰 예산   │                                               │
│ 📋 리포트  │                                               │
│ ⚙️ 설정   │                                               │
├──────────┴───────────────────────────────────────────────┤
```

- MUI Drawer (persistent) + AppBar
- 반응형: 모바일에서 Drawer → temporary (햄버거 메뉴)

---

## 4. 대시보드 (`/`)

### 상단 KPI 카드 (MUI Card, 4열 그리드)

| KPI | 데이터 소스 | 전일 대비 |
|-----|------------|----------|
| 오늘 총 지출 | `today_spend` SUM(spend) | ↑12.5% |
| 어제 총 지출 | `daily_insights` (D-1) | ↓3.2% |
| 총 전환수 | `daily_insights` actions→purchase | ↑8.1% |
| 평균 ROAS | `daily_insights` purchase_roas | ↑0.3x |

### ECharts 차트

| 차트 | 타입 | 데이터 |
|------|------|--------|
| 일별 지출 추이 | **라인 차트** (30일) + 전환수 보조축 | daily_insights GROUP BY dateStart |
| 캠페인별 지출 비중 | **트리맵** 또는 도넛 | daily_insights GROUP BY campaignId |
| 플랫폼별 성과 | **레이더 차트** (FB/IG/AN) | daily_insights_breakdowns |

### Top 성과 테이블 (MUI DataGrid)

- **Top 5 캠페인** (spend 기준)
- **Top 5 소재** (CTR 기준)

---

## 5. 캠페인 목록 (`/campaigns`)

### MUI DataGrid 컬럼

| 컬럼 | 소스 | 포맷 |
|------|------|------|
| 캠페인명 | campaigns.name | 텍스트 (링크) |
| 상태 | campaigns.effectiveStatus | MUI Chip (ACTIVE=초록, PAUSED=노랑) |
| 목표 | campaigns.objective | 텍스트 |
| 일일예산 | campaigns.dailyBudget | ₩ 포맷 |
| 잔여예산 | campaigns.budgetRemaining | ₩ + 프로그레스 |
| 지출 | daily_insights.spend | ₩ 포맷 |
| 노출 | daily_insights.impressions | 숫자 포맷 |
| 클릭 | daily_insights.clicks | 숫자 포맷 |
| CTR | daily_insights.ctr | % |
| CPC | daily_insights.cpc | ₩ |
| ROAS | daily_insights.purchaseRoas | x배 |

### 필터

- 기간: 오늘 / 어제 / 7일 / 30일 / 커스텀 (MUI DatePicker)
- 상태: ACTIVE / PAUSED / ALL (MUI ToggleButtonGroup)
- 정렬: DataGrid 내장

---

## 6. 캠페인 상세 (`/campaigns/:id`)

1. **헤더**: 캠페인명, 목표, 예산, 상태 Chip
2. **KPI 카드 4열**: 지출, 노출, 클릭, ROAS
3. **일별 추이 EChart**: spend + clicks 이중 축 라인
4. **광고세트 DataGrid**: adsets + daily_insights (level=adset)
5. **광고 DataGrid**: ads + 소재 썸네일 + daily_insights (level=ad)

---

## 7. 영상 성과 4그리드 (`/videos`) — 핵심 기능

### 반응형 4그리드 레이아웃

```
PC (1200px+):      4열 그리드
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│ 16:9   │ │ 16:9   │ │ 16:9   │ │ 16:9   │
│ 영상    │ │ 영상    │ │ 영상    │ │ 영상    │
│ 플레이어│ │ 플레이어│ │ 플레이어│ │ 플레이어│
├────────┤ ├────────┤ ├────────┤ ├────────┤
│ 제목    │ │ 제목    │ │ 제목    │ │ 제목    │
│ 지출    │ │ 지출    │ │ 지출    │ │ 지출    │
│ CTR     │ │ CTR     │ │ CTR     │ │ CTR     │
│ ROAS    │ │ ROAS    │ │ ROAS    │ │ ROAS    │
└────────┘ └────────┘ └────────┘ └────────┘

태블릿 (768px~1199px): 2열 그리드
모바일 (~767px):        1열 그리드
```

### 영상 카드 구성

- **상단**: 16:9 비율 영상 (hover 시 자동 재생 또는 클릭 재생)
- **하단**: 제목, 길이, 지표 (지출/CTR/ROAS/완료율)
- 카드 클릭 → `/videos/:id` 상세 페이지

### 정렬/필터

- 정렬: 지출순, CTR순, ROAS순, 완료율순
- 필터: 캠페인별, 기간, 길이 범위

---

## 8. 영상 상세 (`/videos/:id`)

### 레이아웃: 대형 플레이어 + 지표 패널

```
┌─────────────────────────────────┬──────────────────┐
│                                 │  핵심 지표 (Card) │
│       대형 16:9 영상 플레이어    │  ──────────       │
│       (source_url 직접 재생)     │  지출: ₩1,234,567│
│       컨트롤: 재생/일시정지/     │  노출: 125,000   │
│       볼륨/전체화면              │  클릭: 1,250     │
│                                 │  CTR: 1.0%       │
│                                 │  ROAS: 3.6x      │
│                                 │  ──────────       │
│                                 │  영상 지표        │
│                                 │  재생: 95,000    │
│                                 │  25%: 72,000     │
│                                 │  50%: 51,000     │
│                                 │  75%: 38,000     │
│                                 │  완료: 22,000    │
│                                 │  평균: 12.5초    │
├─────────────────────────────────┴──────────────────┤
│  영상 시청 완료율 퍼널 (ECharts Funnel)             │
│  재생시작 ████████████████████████ 95,000 (100%)   │
│  25% 도달 ███████████████████     72,000 (75.8%)   │
│  50% 도달 ██████████████          51,000 (53.7%)   │
│  75% 도달 ██████████              38,000 (40.0%)   │
│  완료     ██████                  22,000 (23.2%)   │
├────────────────────────────────────────────────────┤
│  이 영상을 사용하는 광고 목록 (MUI DataGrid)        │
│  광고명 | 캠페인 | 지출 | 노출 | CTR | ROAS        │
├────────────────────────────────────────────────────┤
│  일별 추이 EChart (재생수 + 완료율 + 지출)          │
└────────────────────────────────────────────────────┘
```

---

## 9. 타겟 분석 (`/breakdowns`)

### MUI Tab 구조

| 탭 | breakdownType | ECharts 차트 |
|----|--------------|-------------|
| 연령/성별 | `age_gender` | **히트맵** (X=연령대, Y=성별, 색상=spend) |
| 플랫폼 | `publisher_platform` | **파이 차트** (Facebook/Instagram/AN) |
| 노출 위치 | `platform_position` | **수평 바 차트** (feed/story/reels) |
| 국가 | `country` | **바 차트** (상위 10개국) |

---

## 10. 예산 모니터링 (`/budget`)

### 실시간 테이블 (MUI DataGrid + 프로그레스)

| 캠페인명 | 일일예산 | 현재지출 | 소진율 | 잔여예산 | 상태 |
|----------|---------|---------|--------|---------|------|
| 캠페인 A | ₩500K | ₩325K | 65% `████████░░░░` | ₩175K | 🟢 정상 |
| 캠페인 B | ₩300K | ₩285K | 95% `███████████░` | ₩15K | 🔴 주의 |

- MUI LinearProgress 컴포넌트 (초록/노랑/빨강)
- TanStack Query `refetchInterval: 60000` (1분 자동 갱신)

### 일별 지출 추이

- ECharts 스택 바 차트 (캠페인별, 최근 7일)

---

## 11. 리포트 (`/reports`) — 신규

### MUI Tab: 데일리 / 주간 / 월간

#### 데일리 리포트

| 항목 | 오늘 | 어제 | 증감 |
|------|------|------|------|
| 지출 | ₩1,523,000 | ₩1,410,000 | ↑ 8.0% |
| 노출 | 245,000 | 231,000 | ↑ 6.1% |
| 클릭 | 3,420 | 3,150 | ↑ 8.6% |
| 전환 | 45 | 38 | ↑ 18.4% |
| ROAS | 3.2x | 2.9x | ↑ 0.3x |

+ 캠페인별 성과 DataGrid
+ 일별 추이 EChart

#### 주간 리포트

- 이번 주 vs 지난 주 비교
- 요일별 지출 히트맵
- 캠페인별 주간 요약

#### 월간 리포트

- 이번 달 vs 지난 달 비교
- 주차별 추이 라인 차트
- 캠페인별 월간 요약
- (추후) PDF/이미지 내보내기

---

## 12. 설정 (`/settings`)

### 광고계정 관리

| 계정명 | 계정ID | 통화 | 상태 | 수집 |
|--------|--------|------|------|------|
| [통합] 마케팅팀 | 906987... | KRW | ACTIVE | MUI Switch ON |
| [음료] 클룹 | 146260... | KRW | ACTIVE | MUI Switch ON |

---

## 13. tRPC 라우터 설계

```
packages/trpc/
  ├── dashboard/     # KPI, 차트 데이터
  ├── campaigns/     # 캠페인 CRUD + 성과
  ├── creatives/     # 소재 + 영상
  ├── breakdowns/    # 타겟 분석
  ├── reports/       # 데일리/주간/월간 리포트
  └── settings/      # 계정 관리
```

### 주요 프로시저

| 라우터 | 프로시저 | 설명 |
|--------|---------|------|
| dashboard | `getKpiCards` | 오늘/어제 지출, 전환, ROAS + 증감 |
| dashboard | `getDailyTrend` | 30일 일별 추이 |
| dashboard | `getCampaignShare` | 캠페인별 비중 |
| campaigns | `list` | 캠페인 목록 (필터/정렬/페이지) |
| campaigns | `getById` | 상세 + 하위 adsets/ads |
| creatives | `listVideos` | 영상 4그리드 데이터 |
| creatives | `getVideoDetail` | 영상 상세 (플레이어 + 지표) |
| creatives | `getVideoFunnel` | 시청 완료율 퍼널 |
| breakdowns | `getByType` | breakdown_type별 집계 |
| reports | `getDaily` | 데일리 리포트 |
| reports | `getWeekly` | 주간 리포트 |
| reports | `getMonthly` | 월간 리포트 |
| settings | `listAccounts` | 광고계정 목록 |
| settings | `toggleAccount` | is_active 토글 |

---

## 14. 구현 순서

### Phase 1: 인프라 + 기반

1. MUI 테마 설정 + 디자인 시스템 기본 구성
2. 로그인 페이지 (구글 로그인 버튼 → 대시보드 이동, MVP)
3. 레이아웃 (MUI AppBar + Drawer + 계정 전환)
4. 라우팅 (TanStack Router 파일 기반)
5. tRPC 라우터 기본 구조 + D1 연결

### Phase 2: 핵심 대시보드

6. 메인 대시보드 (KPI 카드 + ECharts 차트)
7. 캠페인 목록 (MUI DataGrid) + 상세
8. 예산 모니터링

### Phase 3: 소재 + 영상 분석

9. **영상 4그리드** (16:9 반응형, 카드 + 지표)
10. **영상 상세 페이지** (대형 플레이어 + ECharts 퍼널)
11. 소재 리더보드

### Phase 4: 리포트 + 타겟 + 설정

12. 리포트 (데일리/주간/월간)
13. Breakdown 분석 (ECharts 히트맵/파이/바)
14. 설정 (계정 관리)

---

## 15. 파일 구조

```
apps/web/src/
  ├── routes/
  │   ├── __root.tsx           # MUI ThemeProvider + Layout
  │   ├── login.tsx            # 로그인
  │   ├── index.tsx            # 대시보드
  │   ├── campaigns/
  │   │   ├── index.tsx        # 캠페인 목록
  │   │   └── $id.tsx          # 캠페인 상세
  │   ├── videos/
  │   │   ├── index.tsx        # 영상 4그리드
  │   │   └── $id.tsx          # 영상 상세 (핵심)
  │   ├── creatives.tsx        # 소재 리더보드
  │   ├── breakdowns.tsx       # 타겟 분석
  │   ├── budget.tsx           # 예산 모니터링
  │   ├── reports.tsx          # 데일리/주간/월간 리포트
  │   └── settings.tsx         # 설정
  ├── components/
  │   ├── layout/              # AppBar, Drawer, AccountSwitcher
  │   ├── charts/              # ECharts 래퍼 (LineChart, Funnel, Heatmap 등)
  │   ├── tables/              # MUI DataGrid 래퍼
  │   ├── video/               # VideoPlayer, VideoCard, VideoGrid
  │   └── common/              # KpiCard, StatusChip, DateRangePicker
  ├── theme/
  │   └── index.ts             # MUI 커스텀 테마 (브랜딩 컬러)
  └── trpc/
      ├── app-router.ts        # 루트 라우터
      └── client.ts            # tRPC 클라이언트
```
