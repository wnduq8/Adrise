# Phase 2: 멀티테넌트 접근 제어 설계

> **작성일**: 2026-04-05
> **전제 조건**: Phase 1 완료 (5단계 역할, email/password 인증, createMaster/createSubUser/resetPassword 구현)
> **범위**: accountAccess 미들웨어 + 추가 API + 최소 관리 UI

---

## 1. accountAccess 미들웨어

### 1.1 목적

`accountId`를 input으로 받는 모든 tRPC 프로시저에서, 현재 사용자의 마스터가 해당 광고계정에 접근 권한이 있는지 검증.

### 1.2 구현

```typescript
// packages/trpc/context/src/index.ts에 추가

const accountAccessMiddleware = t.middleware(async ({ ctx, rawInput, next }) => {
  const input = rawInput as { accountId?: string }
  if (!input?.accountId) return next()
  
  // superadmin은 모든 계정 접근 가능
  if (ctx.user!.role === 'superadmin') return next()
  
  // 사용자의 마스터 ID 결정
  const masterId = ctx.user!.role === 'master' 
    ? ctx.user!.userId 
    : ctx.user!.ownerId
  
  if (!masterId) throw new TRPCError({ code: 'FORBIDDEN', message: '계정 접근 권한이 없습니다' })
  
  // 마스터에 할당된 광고계정인지 확인
  const access = await ctx.d1
    .select()
    .from(adriseUserAdAccounts)
    .where(and(
      eq(adriseUserAdAccounts.userId, masterId),
      eq(adriseUserAdAccounts.accountId, input.accountId)
    ))
    .limit(1)
  
  if (access.length === 0) throw new TRPCError({ code: 'FORBIDDEN', message: '이 광고계정에 접근 권한이 없습니다' })
  return next()
})

// 새 exported procedure
export const accountProcedure = t.procedure.use(isAuthed).use(accountAccessMiddleware)
```

### 1.3 의존성

`packages/trpc/context/package.json`에 `@adrise/infra-d1` 의존성 추가 (adriseUserAdAccounts 테이블 접근).

### 1.4 적용 대상 (27개 프로시저)

모든 프로시저에서 `protectedProcedure` → `accountProcedure`로 교체:

| 라우터 | 프로시저 | 개수 |
|--------|---------|------|
| dashboard | getAvailableDates, getTodayActiveCampaigns, getDailyTrend, getCampaignShare, getTopCampaigns, getTopCreatives | 6 |
| campaigns | list | 1 |
| creatives | listVideos, listAllAds | 2 |
| breakdowns | getByType | 1 |
| reports | getDaily, getDailyDetail, getWeekly, getMonthly, getSpendPace, getBudgetOverview | 6 |
| settings | toggleAccount, saveToken, deleteToken | 3 |
| alerts | getConfig, updateConfig, getHistory | 3 |
| competitors | listBrands, addBrand, listAds, getBrandStats, getAdTrend, listFavorites | 6 |
| **합계** | | **28** |

settings 라우터의 saveToken/deleteToken은 `adminProcedure` + accountAccess로 변경 (토큰 관리는 admin 이상).

---

## 2. 추가 API (users router 확장)

### 2.1 신규 프로시저

| 프로시저 | 권한 | input | 설명 |
|---------|------|-------|------|
| `listMasters` | superadminProcedure | — | 모든 마스터 목록 + 할당된 계정 목록 |
| `assignAccountToMaster` | superadminProcedure | `{ masterId, accountId }` | 마스터에 광고계정 할당 |
| `removeAccountFromMaster` | superadminProcedure | `{ masterId, accountId }` | 마스터의 광고계정 해제 |

### 2.2 listMasters 응답 형태

```typescript
{
  userId: string
  email: string
  name: string
  isActive: boolean
  createdAt: string
  accounts: { accountId: string; name: string }[]
  subUserCount: number
}[]
```

---

## 3. 최소 관리 UI

### 3.1 superadmin: 마스터 관리 페이지 (`/admin/masters`)

**기능:**
- 마스터 목록 테이블 (이름, 이메일, 할당 계정수, 하위 사용자수, 상태)
- 마스터 생성 다이얼로그 (이메일, 이름, 비밀번호)
- 계정 할당 다이얼로그 (모든 광고계정 체크박스 목록)

**tRPC 호출:**
- `users.listMasters` → 목록
- `users.createMaster` → 생성 (Phase 1에서 구현 완료)
- `users.assignAccountToMaster` → 할당
- `users.removeAccountFromMaster` → 해제
- `settings.listAccounts` → 전체 광고계정 목록

### 3.2 master: 하위 계정 관리 (기존 `/user` 페이지 확장)

**추가 기능:**
- 사용자 생성 버튼 + 다이얼로그 (이메일, 이름, 비밀번호, 역할 선택)
- ROLE_LABELS에 `superadmin`, `master` 추가

**tRPC 호출:**
- `users.list` → 목록 (Phase 1에서 역할별 스코프 이미 구현)
- `users.createSubUser` → 생성 (Phase 1에서 구현 완료)

### 3.3 사이드바 네비게이션

`DashboardLayout.tsx`의 admin 메뉴에 "마스터 관리" 항목 추가:
- 경로: `/admin/masters`
- 접근: superadmin만 (`isSuperAdmin(user.role)`)
- 아이콘: `PeopleIcon` 또는 `SupervisorAccountIcon`

---

## 4. 영향 범위 (수정 파일 목록)

### 미들웨어

| 파일 | 변경 |
|------|------|
| `packages/trpc/context/src/index.ts` | accountAccessMiddleware + accountProcedure 추가 |
| `packages/trpc/context/package.json` | @adrise/infra-d1 의존성 추가 |

### accountProcedure 적용 (8개 라우터)

| 파일 | 변경 |
|------|------|
| `packages/trpc/dashboard/src/router.ts` | protectedProcedure → accountProcedure (6개) |
| `packages/trpc/campaigns/src/router.ts` | protectedProcedure → accountProcedure (1개) |
| `packages/trpc/creatives/src/router.ts` | protectedProcedure → accountProcedure (2개) |
| `packages/trpc/breakdowns/src/router.ts` | protectedProcedure → accountProcedure (1개) |
| `packages/trpc/reports/src/router.ts` | protectedProcedure → accountProcedure (6개) |
| `packages/trpc/settings/src/router.ts` | 3개 변경 (toggleAccount → accountProcedure, saveToken/deleteToken → admin + accountAccess) |
| `packages/trpc/alerts/src/router.ts` | protectedProcedure → accountProcedure (3개) |
| `packages/trpc/competitors/src/router.ts` | protectedProcedure → accountProcedure (6개) |

### API 추가

| 파일 | 변경 |
|------|------|
| `packages/trpc/users/src/router.ts` | listMasters, assignAccountToMaster, removeAccountFromMaster 추가 |

### UI

| 파일 | 변경 |
|------|------|
| 신규: `apps/web/src/routes/admin/masters.tsx` | 마스터 관리 페이지 |
| `apps/web/src/routes/user.tsx` | 사용자 생성 다이얼로그, 역할 라벨 확장 |
| `apps/web/src/components/layout/DashboardLayout.tsx` | 마스터 관리 메뉴 추가 |
