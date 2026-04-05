# Phase 2: 멀티테넌트 접근 제어 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** accountAccess 미들웨어로 마스터별 광고계정 데이터 격리를 구현하고, superadmin/master 전용 최소 관리 UI를 추가한다.

**Architecture:** tRPC context에 accountAccessMiddleware 추가 → 8개 라우터(27개 프로시저)에 accountProcedure 적용 → users router에 3개 API 추가 → /admin/masters 페이지 신규 + /user 페이지 확장.

**Tech Stack:** tRPC middleware (rawInput 기반), Drizzle ORM (D1), React + MUI + TanStack Query

**Spec:** `docs/superpowers/specs/2026-04-05-phase2-multitenant-design.md`

---

### Task 1: accountAccess 미들웨어 + accountProcedure

**Files:**
- Modify: `packages/trpc/context/src/index.ts`
- Modify: `packages/trpc/context/package.json`

- [ ] **Step 1: @adrise/infra-d1 의존성 추가**

`packages/trpc/context/package.json`의 dependencies에 추가:
```json
"@adrise/infra-d1": "workspace:*"
```

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

- [ ] **Step 2: accountAccessMiddleware + accountProcedure 추가**

`packages/trpc/context/src/index.ts`에 import 추가 (파일 상단):

```typescript
import { TRPCError } from '@trpc/server'  // 기존
import { adriseUserAdAccounts } from '@adrise/infra-d1'
import { eq, and } from 'drizzle-orm'
```

파일 하단 (`export const middleware = t.middleware` 위)에 추가:

```typescript
/** Middleware: verify user's master has access to the requested accountId */
const accountAccessMiddleware = t.middleware(async ({ ctx, rawInput, next }) => {
  const input = rawInput as { accountId?: string }
  if (!input?.accountId) return next()

  const user = ctx.user
  if (!user) throw new TRPCError({ code: 'UNAUTHORIZED', message: '로그인이 필요합니다' })

  // superadmin bypasses
  if (user.role === 'superadmin') return next()

  // Determine master ID
  const masterId = user.role === 'master' ? user.userId : user.ownerId
  if (!masterId) throw new TRPCError({ code: 'FORBIDDEN', message: '계정 접근 권한이 없습니다' })

  // Check master has this account assigned
  const access = await ctx.d1
    .select()
    .from(adriseUserAdAccounts)
    .where(and(
      eq(adriseUserAdAccounts.userId, masterId),
      eq(adriseUserAdAccounts.accountId, input.accountId)
    ))
    .limit(1)

  if (access.length === 0) {
    throw new TRPCError({ code: 'FORBIDDEN', message: '이 광고계정에 접근 권한이 없습니다' })
  }

  return next()
})
```

그리고 export 섹션에 추가:

```typescript
export const accountProcedure: typeof t.procedure = t.procedure.use(isAuthed).use(accountAccessMiddleware) as typeof t.procedure
```

---

### Task 2: accountProcedure 적용 — dashboard, campaigns, creatives, breakdowns

**Files:**
- Modify: `packages/trpc/dashboard/src/router.ts`
- Modify: `packages/trpc/campaigns/src/router.ts`
- Modify: `packages/trpc/creatives/src/router.ts`
- Modify: `packages/trpc/breakdowns/src/router.ts`

각 파일에서 동일한 패턴 적용:

- [ ] **Step 1: dashboard router**

`packages/trpc/dashboard/src/router.ts` import 변경:
```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, accountProcedure } from '@adrise/trpc-context'
```

파일 내 모든 `protectedProcedure` → `accountProcedure` 교체 (6개).

- [ ] **Step 2: campaigns router**

`packages/trpc/campaigns/src/router.ts` import 변경:
```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, accountProcedure } from '@adrise/trpc-context'
```

파일 내 모든 `protectedProcedure` → `accountProcedure` 교체 (1개).

- [ ] **Step 3: creatives router**

`packages/trpc/creatives/src/router.ts` import 변경:
```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, accountProcedure } from '@adrise/trpc-context'
```

파일 내 모든 `protectedProcedure` → `accountProcedure` 교체 (2개).

- [ ] **Step 4: breakdowns router**

`packages/trpc/breakdowns/src/router.ts` import 변경:
```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, accountProcedure } from '@adrise/trpc-context'
```

파일 내 모든 `protectedProcedure` → `accountProcedure` 교체 (1개).

---

### Task 3: accountProcedure 적용 — reports, alerts, competitors

**Files:**
- Modify: `packages/trpc/reports/src/router.ts`
- Modify: `packages/trpc/alerts/src/router.ts`
- Modify: `packages/trpc/competitors/src/router.ts`

- [ ] **Step 1: reports router**

`packages/trpc/reports/src/router.ts` import 변경:
```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, accountProcedure } from '@adrise/trpc-context'
```

파일 내 모든 `protectedProcedure` → `accountProcedure` 교체 (6개).

- [ ] **Step 2: alerts router**

`packages/trpc/alerts/src/router.ts` import 변경:
```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, accountProcedure } from '@adrise/trpc-context'
```

파일 내 모든 `protectedProcedure` → `accountProcedure` 교체 (3개).

- [ ] **Step 3: competitors router**

`packages/trpc/competitors/src/router.ts` import 변경:
```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, accountProcedure } from '@adrise/trpc-context'
```

파일 내 모든 `protectedProcedure` → `accountProcedure` 교체 (6개).

---

### Task 4: accountProcedure 적용 — settings router (특수 케이스)

**Files:**
- Modify: `packages/trpc/settings/src/router.ts`

settings router는 `listAccounts`(전체 목록)와 `toggleAccount`/`saveToken`/`deleteToken`(계정별)이 공존.

- [ ] **Step 1: import 변경**

```typescript
// 변경 전
import { router, protectedProcedure } from '@adrise/trpc-context'
// 변경 후
import { router, protectedProcedure, accountProcedure, adminProcedure } from '@adrise/trpc-context'
```

- [ ] **Step 2: 프로시저별 교체**

- `listAccounts`: `protectedProcedure` 유지 (accountId 없음, 전체 목록)
- `toggleAccount`: `protectedProcedure` → `accountProcedure`
- `saveToken`: `protectedProcedure` → `adminProcedure` (토큰 관리는 admin+, accountAccess는 adminProcedure가 이미 isAuthed 포함)
- `deleteToken`: `protectedProcedure` → `adminProcedure`

---

### Task 5: Users Router — 신규 프로시저 3개

**Files:**
- Modify: `packages/trpc/users/src/router.ts`

- [ ] **Step 1: listMasters 프로시저 추가**

`usersRouter` 객체 내에 추가:

```typescript
  /** List all master accounts with their assigned ad accounts (superadmin only) */
  listMasters: superadminProcedure.query(async ({ ctx }) => {
    const masters = await ctx.d1
      .select()
      .from(adriseUsers)
      .where(eq(adriseUsers.role, 'master'))
      .orderBy(adriseUsers.name)

    const assignments = await ctx.d1.select().from(adriseUserAdAccounts)
    const assignmentMap = new Map<string, string[]>()
    for (const a of assignments) {
      const list = assignmentMap.get(a.userId) ?? []
      list.push(a.accountId)
      assignmentMap.set(a.userId, list)
    }

    // Count sub-users per master
    const allUsers = await ctx.d1.select().from(adriseUsers)
    const subUserCounts = new Map<string, number>()
    for (const u of allUsers) {
      if (u.ownerId) {
        subUserCounts.set(u.ownerId, (subUserCounts.get(u.ownerId) ?? 0) + 1)
      }
    }

    // Get account names
    const accounts = await ctx.d1.select().from(metaAdAccounts).orderBy(metaAdAccounts.name)
    const accountNameMap = new Map<string, string>()
    for (const a of accounts) {
      accountNameMap.set(a.accountId, a.name)
    }

    return masters.map((m) => ({
      userId: m.userId,
      email: m.email,
      name: m.name,
      isActive: m.isActive,
      createdAt: m.createdAt,
      accounts: (assignmentMap.get(m.userId) ?? []).map((id) => ({
        accountId: id,
        name: accountNameMap.get(id) ?? id,
      })),
      subUserCount: subUserCounts.get(m.userId) ?? 0,
    }))
  }),
```

- [ ] **Step 2: assignAccountToMaster 프로시저 추가**

```typescript
  /** Assign an ad account to a master (superadmin only) */
  assignAccountToMaster: superadminProcedure
    .input(z.object({
      masterId: z.string(),
      accountId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .insert(adriseUserAdAccounts)
        .values({
          userId: input.masterId,
          accountId: input.accountId,
          permissions: '["dashboard"]',
        })
        .onConflictDoUpdate({
          target: [adriseUserAdAccounts.userId, adriseUserAdAccounts.accountId],
          set: { permissions: '["dashboard"]' },
        })

      return { success: true }
    }),
```

- [ ] **Step 3: removeAccountFromMaster 프로시저 추가**

```typescript
  /** Remove an ad account from a master (superadmin only) */
  removeAccountFromMaster: superadminProcedure
    .input(z.object({
      masterId: z.string(),
      accountId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.d1
        .delete(adriseUserAdAccounts)
        .where(
          sql`${adriseUserAdAccounts.userId} = ${input.masterId} AND ${adriseUserAdAccounts.accountId} = ${input.accountId}`,
        )

      return { success: true }
    }),
```

---

### Task 6: Superadmin 마스터 관리 페이지

**Files:**
- Create: `apps/web/src/routes/admin/masters.tsx`

- [ ] **Step 1: masters.tsx 생성**

이 파일은 길어지므로 전체 코드를 제공합니다. 핵심 구조:
- 마스터 목록 테이블 (`trpc.users.listMasters`)
- 마스터 생성 다이얼로그 (`trpc.users.createMaster`)
- 계정 할당 다이얼로그 (`trpc.users.assignAccountToMaster` / `removeAccountFromMaster`, `trpc.settings.listAccounts`)

```typescript
// apps/web/src/routes/admin/masters.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  Box, Typography, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, Button, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, CircularProgress, Checkbox, Alert,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import LinkIcon from '@mui/icons-material/Link'
import { trpc } from '../../trpc/client'
import { useAuth } from '../../auth/AuthContext'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { isSuperAdmin } from '@adrise/core-auth'

export const Route = createFileRoute('/admin/masters')({
  component: MastersPage,
})

const createMasterSchema = z.object({
  email: z.string().email('올바른 이메일 형식을 입력하세요'),
  name: z.string().min(1, '이름을 입력하세요'),
  password: z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다'),
})
type CreateMasterForm = z.infer<typeof createMasterSchema>

function MastersPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [assignMaster, setAssignMaster] = useState<{
    userId: string; name: string; accountIds: string[]
  } | null>(null)

  const mastersQuery = useQuery(trpc.users.listMasters.queryOptions())
  const accountsQuery = useQuery(trpc.settings.listAccounts.queryOptions())

  const createMutation = useMutation({
    ...trpc.users.createMaster.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trpc.users.listMasters.queryKey() })
      setCreateOpen(false)
    },
  })

  const assignMutation = useMutation({
    ...trpc.users.assignAccountToMaster.mutationOptions(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.users.listMasters.queryKey() }),
  })

  const removeMutation = useMutation({
    ...trpc.users.removeAccountFromMaster.mutationOptions(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.users.listMasters.queryKey() }),
  })

  if (!user || !isSuperAdmin(user.role)) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">최고 관리자 권한이 필요합니다.</Typography>
      </Box>
    )
  }

  const masters = mastersQuery.data ?? []

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">마스터 계정 관리</Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={() => setCreateOpen(true)}
          sx={{ fontSize: '0.75rem' }}
        >
          마스터 생성
        </Button>
      </Box>

      <Card>
        <Box sx={{ p: 1.5 }}>
          {mastersQuery.isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>이름</TableCell>
                    <TableCell>이메일</TableCell>
                    <TableCell align="center">광고 계정</TableCell>
                    <TableCell align="center">하위 사용자</TableCell>
                    <TableCell align="center">상태</TableCell>
                    <TableCell align="center">관리</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {masters.map((m) => (
                    <TableRow key={m.userId} hover sx={{ height: 48 }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>{m.name}</TableCell>
                      <TableCell sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>{m.email}</TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${m.accounts.length}개`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.625rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={`${m.subUserCount}명`}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.625rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={m.isActive ? '활성' : '비활성'}
                          size="small"
                          color={m.isActive ? 'success' : 'default'}
                          variant="outlined"
                          sx={{ fontSize: '0.625rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          startIcon={<LinkIcon sx={{ fontSize: 14 }} />}
                          onClick={() => setAssignMaster({
                            userId: m.userId,
                            name: m.name,
                            accountIds: m.accounts.map((a) => a.accountId),
                          })}
                          sx={{ fontSize: '0.6875rem', minWidth: 0, px: 1 }}
                        >
                          계정 할당
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {masters.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary', fontSize: '0.8125rem' }}>
                        등록된 마스터 계정이 없습니다.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Card>

      {/* Create Master Dialog */}
      {createOpen && (
        <CreateMasterDialog
          onClose={() => setCreateOpen(false)}
          onSubmit={(data) => createMutation.mutate(data)}
          isLoading={createMutation.isPending}
          error={createMutation.error?.message}
        />
      )}

      {/* Account Assignment Dialog */}
      {assignMaster && (
        <AccountAssignDialog
          masterName={assignMaster.name}
          masterId={assignMaster.userId}
          currentAccountIds={assignMaster.accountIds}
          allAccounts={(accountsQuery.data ?? []).map((a) => ({ accountId: a.accountId, name: a.name }))}
          onClose={() => setAssignMaster(null)}
          onSave={async (added, removed) => {
            for (const accountId of added) {
              await assignMutation.mutateAsync({ masterId: assignMaster.userId, accountId })
            }
            for (const accountId of removed) {
              await removeMutation.mutateAsync({ masterId: assignMaster.userId, accountId })
            }
            queryClient.invalidateQueries({ queryKey: trpc.users.listMasters.queryKey() })
            setAssignMaster(null)
          }}
        />
      )}
    </Box>
  )
}

/* ──── Create Master Dialog ──── */
function CreateMasterDialog({
  onClose, onSubmit, isLoading, error,
}: {
  onClose: () => void
  onSubmit: (data: CreateMasterForm) => void
  isLoading: boolean
  error?: string
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateMasterForm>({
    resolver: zodResolver(createMasterSchema),
  })

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>마스터 계정 생성</Typography>
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1.5 }}>
          {error && <Alert severity="error" sx={{ fontSize: '0.8125rem' }}>{error}</Alert>}
          <TextField {...register('email')} label="이메일" size="small" fullWidth
            error={!!errors.email} helperText={errors.email?.message} />
          <TextField {...register('name')} label="이름" size="small" fullWidth
            error={!!errors.name} helperText={errors.name?.message} />
          <TextField {...register('password')} label="비밀번호" type="password" size="small" fullWidth
            error={!!errors.password} helperText={errors.password?.message} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} size="small">취소</Button>
          <Button type="submit" variant="contained" size="small" disabled={isLoading}>
            {isLoading ? <CircularProgress size={16} /> : '생성'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

/* ──── Account Assignment Dialog ──── */
function AccountAssignDialog({
  masterName, masterId, currentAccountIds, allAccounts, onClose, onSave,
}: {
  masterName: string
  masterId: string
  currentAccountIds: string[]
  allAccounts: { accountId: string; name: string }[]
  onClose: () => void
  onSave: (added: string[], removed: string[]) => Promise<void>
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set(currentAccountIds))
  const [saving, setSaving] = useState(false)

  const original = new Set(currentAccountIds)
  const hasChanges = (() => {
    if (selected.size !== original.size) return true
    for (const id of selected) { if (!original.has(id)) return true }
    return false
  })()

  const added = [...selected].filter((id) => !original.has(id))
  const removed = [...original].filter((id) => !selected.has(id))

  function toggle(accountId: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(accountId)) next.delete(accountId)
      else next.add(accountId)
      return next
    })
  }

  async function handleSave() {
    setSaving(true)
    try { await onSave(added, removed) } finally { setSaving(false) }
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>광고 계정 할당</Typography>
        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.25 }}>
          {masterName}에게 할당할 광고 계정을 선택하세요.
        </Typography>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {allAccounts.map((acc) => {
            const isSelected = selected.has(acc.accountId)
            const wasOriginal = original.has(acc.accountId)
            return (
              <Box key={acc.accountId} onClick={() => toggle(acc.accountId)} sx={{
                display: 'flex', alignItems: 'center', gap: 1.5,
                px: 2, py: 1.25, borderRadius: 1, cursor: 'pointer',
                border: '1px solid', borderColor: isSelected ? 'primary.main' : 'divider',
                bgcolor: isSelected ? 'rgba(37, 99, 235, 0.04)' : 'transparent',
                transition: 'all 0.15s', '&:hover': { borderColor: 'primary.main' },
              }}>
                <Checkbox checked={isSelected} size="small" sx={{ p: 0 }} tabIndex={-1} />
                <Box>
                  <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600 }}>{acc.name}</Typography>
                  <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>ID: {acc.accountId}</Typography>
                </Box>
                {isSelected && !wasOriginal && (
                  <Chip label="추가" size="small" color="success" variant="outlined" sx={{ fontSize: '0.625rem', height: 20, ml: 'auto' }} />
                )}
                {!isSelected && wasOriginal && (
                  <Chip label="제거" size="small" color="error" variant="outlined" sx={{ fontSize: '0.625rem', height: 20, ml: 'auto' }} />
                )}
              </Box>
            )
          })}
          {allAccounts.length === 0 && (
            <Typography sx={{ textAlign: 'center', py: 4, color: 'text.secondary', fontSize: '0.8125rem' }}>
              수집 중인 광고 계정이 없습니다.
            </Typography>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ flex: 1 }}>
          {hasChanges && (
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              {added.length > 0 && `${added.length}개 추가`}
              {added.length > 0 && removed.length > 0 && ', '}
              {removed.length > 0 && `${removed.length}개 제거`}
            </Typography>
          )}
        </Box>
        <Button onClick={onClose} size="small">취소</Button>
        <Button variant="contained" size="small" onClick={handleSave} disabled={!hasChanges || saving}>
          {saving ? <CircularProgress size={16} /> : '저장'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
```

---

### Task 7: user.tsx 확장 — 사용자 생성 + 역할 라벨

**Files:**
- Modify: `apps/web/src/routes/user.tsx`

- [ ] **Step 1: ROLE_LABELS, ROLE_COLORS 확장**

변경 전:
```typescript
const ROLE_LABELS: Record<string, string> = {
  admin: '관리자',
  manager: '매니저',
  viewer: '뷰어',
}

const ROLE_COLORS: Record<string, 'error' | 'warning' | 'default'> = {
  admin: 'error',
  manager: 'warning',
  viewer: 'default',
}
```

변경 후:
```typescript
const ROLE_LABELS: Record<string, string> = {
  superadmin: '최고관리자',
  master: '마스터',
  admin: '관리자',
  manager: '매니저',
  viewer: '뷰어',
}

const ROLE_COLORS: Record<string, 'error' | 'warning' | 'info' | 'default'> = {
  superadmin: 'error',
  master: 'info',
  admin: 'error',
  manager: 'warning',
  viewer: 'default',
}
```

- [ ] **Step 2: 권한 체크 확장**

변경 전 (line ~96-99):
```typescript
  const isAdmin = user?.role === 'admin'
  const isManager = user?.role === 'manager'

  if (!isAdmin && !isManager) {
```

변경 후:
```typescript
  const canManageUsers = user?.role === 'superadmin' || user?.role === 'master' || user?.role === 'admin' || user?.role === 'manager'
  const canEditRoles = user?.role === 'superadmin' || user?.role === 'master' || user?.role === 'admin'

  if (!canManageUsers) {
```

그리고 파일 내 `isAdmin` 참조를 `canEditRoles`로 변경 (역할 변경, 비활성화, 계정 할당 관련).

- [ ] **Step 3: 사용자 생성 버튼 + 다이얼로그 추가**

import 추가:
```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import AddIcon from '@mui/icons-material/Add'
import { hasMinRole } from '@adrise/core-auth'
```

타이틀 옆에 생성 버튼 추가 (master 이상만 표시):

```typescript
<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
  <Typography variant="h4">사용자 관리</Typography>
  <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
    {user && hasMinRole(user.role, 'master') && (
      <Button
        variant="contained"
        size="small"
        startIcon={<AddIcon />}
        onClick={() => setCreateUserOpen(true)}
        sx={{ fontSize: '0.75rem' }}
      >
        사용자 생성
      </Button>
    )}
    <TextField ... />  {/* 기존 검색 필드 */}
  </Box>
</Box>
```

상태 + mutation 추가:
```typescript
const [createUserOpen, setCreateUserOpen] = useState(false)

const createSubUserMutation = useMutation({
  ...trpc.users.createSubUser.mutationOptions(),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: trpc.users.list.queryKey() })
    setCreateUserOpen(false)
  },
})
```

다이얼로그 컴포넌트 (파일 하단에 추가):
```typescript
const createUserSchema = z.object({
  email: z.string().email('올바른 이메일 형식을 입력하세요'),
  name: z.string().min(1, '이름을 입력하세요'),
  password: z.string().min(8, '비밀번호는 최소 8자 이상이어야 합니다'),
  role: z.enum(['admin', 'manager', 'viewer']),
})
type CreateUserForm = z.infer<typeof createUserSchema>

function CreateUserDialog({
  onClose, onSubmit, isLoading, error,
}: {
  onClose: () => void
  onSubmit: (data: CreateUserForm) => void
  isLoading: boolean
  error?: string
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: 'viewer' },
  })

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>사용자 생성</Typography>
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1.5 }}>
          {error && <Alert severity="error" sx={{ fontSize: '0.8125rem' }}>{error}</Alert>}
          <TextField {...register('email')} label="이메일" size="small" fullWidth
            error={!!errors.email} helperText={errors.email?.message} />
          <TextField {...register('name')} label="이름" size="small" fullWidth
            error={!!errors.name} helperText={errors.name?.message} />
          <TextField {...register('password')} label="비밀번호" type="password" size="small" fullWidth
            error={!!errors.password} helperText={errors.password?.message} />
          <TextField {...register('role')} label="역할" select size="small" fullWidth
            error={!!errors.role} helperText={errors.role?.message}
            slotProps={{ select: { native: true } }}>
            <option value="admin">관리자</option>
            <option value="manager">매니저</option>
            <option value="viewer">뷰어</option>
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} size="small">취소</Button>
          <Button type="submit" variant="contained" size="small" disabled={isLoading}>
            {isLoading ? <CircularProgress size={16} /> : '생성'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
```

다이얼로그 렌더링 (return 문 하단에 추가):
```typescript
{createUserOpen && (
  <CreateUserDialog
    onClose={() => setCreateUserOpen(false)}
    onSubmit={(data) => createSubUserMutation.mutate(data)}
    isLoading={createSubUserMutation.isPending}
    error={createSubUserMutation.error?.message}
  />
)}
```

---

### Task 8: 사이드바 — 마스터 관리 메뉴 추가

**Files:**
- Modify: `apps/web/src/components/layout/DashboardLayout.tsx`

- [ ] **Step 1: import 추가**

```typescript
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount'
```

- [ ] **Step 2: admin 메뉴에 마스터 관리 항목 추가**

현재 admin 메뉴 (Collapse 안)에 Slack Token, API Token 항목이 있는데, 그 위에 마스터 관리 항목을 추가:

기존 admin 메뉴 Collapse 내부에서 Slack Token 항목 위에 추가:

```typescript
<NavItemComponent
  item={{ label: '마스터 관리', path: '/admin/masters', icon: <SupervisorAccountIcon sx={{ fontSize: 20 }} /> }}
  expanded={expanded}
  isActive={isActive('/admin/masters')}
  onMobileClose={() => !isDesktop && setMobileOpen(false)}
/>
```

---

### Task 9: 타입체크 + 검증 + 커밋

- [ ] **Step 1: pnpm install**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm install
```

- [ ] **Step 2: 전체 타입체크**

```bash
pnpm --filter @adrise/trpc-context exec tsc --noEmit
pnpm --filter @adrise/trpc-dashboard exec tsc --noEmit
pnpm --filter @adrise/trpc-campaigns exec tsc --noEmit
pnpm --filter @adrise/trpc-creatives exec tsc --noEmit
pnpm --filter @adrise/trpc-breakdowns exec tsc --noEmit
pnpm --filter @adrise/trpc-reports exec tsc --noEmit
pnpm --filter @adrise/trpc-settings exec tsc --noEmit
pnpm --filter @adrise/trpc-alerts exec tsc --noEmit
pnpm --filter @adrise/trpc-competitors exec tsc --noEmit
pnpm --filter @adrise/trpc-users exec tsc --noEmit
pnpm --filter @adrise/web exec tsc --noEmit
```

Expected: 모든 패키지 에러 0.

- [ ] **Step 3: accountProcedure 적용 확인**

```bash
grep -r "protectedProcedure" --include="*.ts" packages/trpc/dashboard/ packages/trpc/campaigns/ packages/trpc/creatives/ packages/trpc/breakdowns/ packages/trpc/reports/ packages/trpc/alerts/ packages/trpc/competitors/ | grep -v node_modules
```

Expected: 결과 없음 (이 7개 라우터에서 protectedProcedure 완전 교체).

settings에서는 `listAccounts`만 protectedProcedure 유지:
```bash
grep -c "protectedProcedure" packages/trpc/settings/src/router.ts
```
Expected: 1 (listAccounts만).

- [ ] **Step 4: 커밋**

```bash
git add -A
git commit -m "feat(multitenant): accountAccess 미들웨어 + 마스터 관리 UI

- accountAccessMiddleware: accountId 기반 마스터별 데이터 격리
- accountProcedure: 8개 라우터 27개 프로시저에 적용
- listMasters, assignAccountToMaster, removeAccountFromMaster API 추가
- /admin/masters: superadmin 마스터 관리 페이지 (생성 + 계정 할당)
- /user: 사용자 생성 다이얼로그 추가 (master+)
- 사이드바에 마스터 관리 메뉴 추가"
```
