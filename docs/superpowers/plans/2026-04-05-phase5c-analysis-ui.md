# Phase 5c: AI 분석 UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** AI 인사이트 페이지, superadmin 크레딧 관리 페이지, CreativeDetailPanel AI 분석 버튼, 사이드바 메뉴를 추가한다.

**Architecture:** /ai-insights 페이지에서 분석 유형/모델 선택 + 결과 렌더링 + 이력 조회 → /admin/credits에서 크레딧 충전 + 사용량 대시보드 → CreativeDetailPanel에 AI 분석 버튼 → DashboardLayout 사이드바 메뉴 2개 → routeTree 등록.

**Tech Stack:** React, MUI, TanStack Query, react-hook-form, Zod, tRPC

**Spec:** `docs/superpowers/specs/2026-04-05-phase5-llm-analysis-design.md` (Section 6)

---

### Task 1: /ai-insights 페이지

**Files:**
- Create: `apps/web/src/routes/ai-insights.tsx`

- [ ] **Step 1: 파일 생성**

```typescript
// apps/web/src/routes/ai-insights.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  Box, Typography, Card, Button, Select, MenuItem, CircularProgress,
  Alert, Chip, Divider, Table, TableHead, TableRow, TableCell, TableBody,
} from '@mui/material'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import HistoryIcon from '@mui/icons-material/History'
import { trpc } from '../trpc/client'
import { useAuth } from '../auth/AuthContext'
import { useActiveAccount } from '../hooks/useActiveAccount'
import { AI_MODEL_LABELS, type AiModel } from '@adrise/core-ai-credits'

export const Route = createFileRoute('/ai-insights')({
  component: AiInsightsPage,
})

const ANALYSIS_TYPES = [
  { value: 'daily', label: '일일 성과 분석', description: '어제 성과 데이터 기반 분석' },
  { value: 'weekly', label: '주간 성과 분석', description: '최근 7일 트렌드 분석' },
] as const

type AnalysisType = typeof ANALYSIS_TYPES[number]['value']

const MODEL_OPTIONS = Object.entries(AI_MODEL_LABELS).map(([value, label]) => ({ value, label }))

function AiInsightsPage() {
  const { user } = useAuth()
  const { accountId } = useActiveAccount()
  const queryClient = useQueryClient()

  const [analysisType, setAnalysisType] = useState<AnalysisType>('daily')
  const [model, setModel] = useState<AiModel>('claude-sonnet-4-20250514')
  const [result, setResult] = useState<any>(null)

  const balanceQuery = useQuery({
    ...trpc.credits.getBalance.queryOptions(),
    enabled: !!user,
  })

  const historyQuery = useQuery({
    ...trpc.analysis.getHistory.queryOptions({ accountId: accountId!, limit: 10 }),
    enabled: !!accountId,
  })

  const dailyMutation = useMutation({
    ...trpc.analysis.getDailyReport.mutationOptions(),
    onSuccess: (data) => {
      setResult(data)
      queryClient.invalidateQueries({ queryKey: trpc.credits.getBalance.queryKey() })
      queryClient.invalidateQueries({ queryKey: trpc.analysis.getHistory.queryKey() })
    },
  })

  const weeklyMutation = useMutation({
    ...trpc.analysis.getWeeklyReport.mutationOptions(),
    onSuccess: (data) => {
      setResult(data)
      queryClient.invalidateQueries({ queryKey: trpc.credits.getBalance.queryKey() })
      queryClient.invalidateQueries({ queryKey: trpc.analysis.getHistory.queryKey() })
    },
  })

  const isLoading = dailyMutation.isPending || weeklyMutation.isPending
  const error = dailyMutation.error?.message || weeklyMutation.error?.message

  function handleAnalyze() {
    if (!accountId) return
    setResult(null)
    if (analysisType === 'daily') {
      dailyMutation.mutate({ accountId, model })
    } else {
      weeklyMutation.mutate({ accountId, model })
    }
  }

  const balance = balanceQuery.data?.balance ?? 0
  const canUse = balanceQuery.data?.canUseAi ?? false

  if (!accountId) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <Typography color="text.secondary">광고 계정을 선택하세요.</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4">AI 인사이트</Typography>
        <Chip
          label={`크레딧: ₩${balance.toLocaleString('ko-KR')}`}
          color={canUse ? 'primary' : 'error'}
          variant="outlined"
          size="small"
        />
      </Box>

      {/* Controls */}
      <Card sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', mb: 0.5 }}>분석 유형</Typography>
            <Select
              value={analysisType}
              onChange={(e) => setAnalysisType(e.target.value as AnalysisType)}
              size="small"
              fullWidth
              sx={{ fontSize: '0.8125rem' }}
            >
              {ANALYSIS_TYPES.map((t) => (
                <MenuItem key={t.value} value={t.value} sx={{ fontSize: '0.8125rem' }}>
                  {t.label}
                </MenuItem>
              ))}
            </Select>
          </Box>

          <Box sx={{ flex: 1, minWidth: 200 }}>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', mb: 0.5 }}>모델</Typography>
            <Select
              value={model}
              onChange={(e) => setModel(e.target.value as AiModel)}
              size="small"
              fullWidth
              sx={{ fontSize: '0.8125rem' }}
            >
              {MODEL_OPTIONS.map((m) => (
                <MenuItem key={m.value} value={m.value} sx={{ fontSize: '0.8125rem' }}>
                  {m.label}
                </MenuItem>
              ))}
            </Select>
          </Box>

          <Button
            variant="contained"
            startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />}
            onClick={handleAnalyze}
            disabled={isLoading || !canUse}
            sx={{ fontSize: '0.8125rem', minWidth: 120 }}
          >
            {isLoading ? '분석 중...' : '분석 시작'}
          </Button>
        </Box>

        {!canUse && (
          <Alert severity="warning" sx={{ mt: 1.5, fontSize: '0.8125rem' }}>
            크레딧이 부족합니다. 관리자에게 충전을 요청하세요.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mt: 1.5, fontSize: '0.8125rem' }}>
            {error}
          </Alert>
        )}
      </Card>

      {/* Result */}
      {result && (
        <Card sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography sx={{ fontSize: '0.875rem', fontWeight: 700 }}>분석 결과</Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Chip label={`${result.tokens?.toLocaleString()} tokens`} size="small" variant="outlined" sx={{ fontSize: '0.625rem' }} />
              <Chip label={`₩${result.credits?.toLocaleString()} 사용`} size="small" variant="outlined" sx={{ fontSize: '0.625rem' }} />
            </Box>
          </Box>

          {/* Verdict badge */}
          {result.overallVerdict && (
            <Chip
              label={result.overallVerdict === 'good' ? '양호' : result.overallVerdict === 'warning' ? '주의' : '위험'}
              color={result.overallVerdict === 'good' ? 'success' : result.overallVerdict === 'warning' ? 'warning' : 'error'}
              size="small"
              sx={{ mb: 1.5, fontSize: '0.6875rem' }}
            />
          )}

          {/* Summary */}
          <Typography sx={{ fontSize: '0.8125rem', mb: 2, lineHeight: 1.6 }}>
            {result.summary}
          </Typography>

          {/* KPI Analysis */}
          {result.kpiAnalysis?.length > 0 && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>지표 분석</Typography>
              {result.kpiAnalysis.map((kpi: any, i: number) => (
                <Box key={i} sx={{ mb: 1.5, pl: 1, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{kpi.metric}</Typography>
                  <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', mt: 0.25 }}>
                    {kpi.interpretation}
                  </Typography>
                </Box>
              ))}
            </>
          )}

          {/* Action Items */}
          {result.actionItems?.length > 0 && (
            <>
              <Divider sx={{ my: 1.5 }} />
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>액션 아이템</Typography>
              {result.actionItems.map((item: any, i: number) => (
                <Box key={i} sx={{ mb: 1, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                  <Chip
                    label={item.priority === 'high' ? '높음' : item.priority === 'medium' ? '중간' : '낮음'}
                    color={item.priority === 'high' ? 'error' : item.priority === 'medium' ? 'warning' : 'default'}
                    size="small"
                    sx={{ fontSize: '0.5625rem', height: 18, mt: 0.25 }}
                  />
                  <Box>
                    <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>{item.action}</Typography>
                    <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>{item.reason}</Typography>
                  </Box>
                </Box>
              ))}
            </>
          )}
        </Card>
      )}

      {/* History */}
      <Card sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1.5 }}>
          <HistoryIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>분석 이력</Typography>
        </Box>

        {historyQuery.isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress size={20} />
          </Box>
        ) : (historyQuery.data?.length ?? 0) > 0 ? (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>유형</TableCell>
                <TableCell>요약</TableCell>
                <TableCell>모델</TableCell>
                <TableCell align="right">크레딧</TableCell>
                <TableCell align="right">일시</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {historyQuery.data?.map((h) => (
                <TableRow key={h.id} hover>
                  <TableCell>
                    <Chip
                      label={h.type === 'daily_report' ? '일일' : h.type === 'weekly_report' ? '주간' : '소재'}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: '0.5625rem' }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.6875rem' }}>{h.requestSummary}</TableCell>
                  <TableCell sx={{ fontSize: '0.6875rem' }}>
                    {AI_MODEL_LABELS[h.model as AiModel] ?? h.model}
                  </TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.6875rem' }}>₩{h.costCredits}</TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.6875rem', whiteSpace: 'nowrap' }}>
                    {h.createdAt ? new Date(h.createdAt).toLocaleDateString('ko-KR') : ''}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Typography sx={{ textAlign: 'center', py: 3, color: 'text.secondary', fontSize: '0.8125rem' }}>
            아직 분석 이력이 없습니다.
          </Typography>
        )}
      </Card>
    </Box>
  )
}
```

---

### Task 2: /admin/credits 페이지

**Files:**
- Create: `apps/web/src/routes/admin/credits.tsx`

- [ ] **Step 1: 파일 생성**

```typescript
// apps/web/src/routes/admin/credits.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  Box, Typography, Card, Table, TableHead, TableRow, TableCell, TableBody,
  Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  CircularProgress, Chip, Alert,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { trpc } from '../../trpc/client'
import { useAuth } from '../../auth/AuthContext'
import { isSuperAdmin } from '@adrise/core-auth'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

export const Route = createFileRoute('/admin/credits')({
  component: CreditsPage,
})

const chargeSchema = z.object({
  amount: z.coerce.number().int().positive('충전 금액은 양수여야 합니다'),
  description: z.string().optional(),
})
type ChargeForm = z.infer<typeof chargeSchema>

function CreditsPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [chargeTarget, setChargeTarget] = useState<{ masterId: string; name: string } | null>(null)

  const summaryQuery = useQuery({
    ...trpc.credits.getUsageSummary.queryOptions(),
    enabled: !!user && isSuperAdmin(user.role),
  })

  const chargeMutation = useMutation({
    ...trpc.credits.charge.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trpc.credits.getUsageSummary.queryKey() })
      setChargeTarget(null)
    },
  })

  if (!user || !isSuperAdmin(user.role)) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">최고 관리자 권한이 필요합니다.</Typography>
      </Box>
    )
  }

  const data = summaryQuery.data ?? []
  const totalCharged = data.reduce((s, d) => s + d.totalCharged, 0)
  const totalUsage = data.reduce((s, d) => s + d.totalUsage, 0)
  const totalMargin = totalCharged - totalUsage

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h4">크레딧 관리</Typography>

      {/* Summary cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5 }}>
        <Card sx={{ p: 2, textAlign: 'center' }}>
          <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>총 충전</Typography>
          <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: 'primary.main' }}>
            ₩{totalCharged.toLocaleString('ko-KR')}
          </Typography>
        </Card>
        <Card sx={{ p: 2, textAlign: 'center' }}>
          <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>총 사용</Typography>
          <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: 'error.main' }}>
            ₩{totalUsage.toLocaleString('ko-KR')}
          </Typography>
        </Card>
        <Card sx={{ p: 2, textAlign: 'center' }}>
          <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>마진</Typography>
          <Typography sx={{ fontSize: '1.25rem', fontWeight: 700, color: totalMargin >= 0 ? 'success.main' : 'error.main' }}>
            ₩{totalMargin.toLocaleString('ko-KR')}
          </Typography>
        </Card>
      </Box>

      {/* Master table */}
      <Card>
        <Box sx={{ p: 1.5 }}>
          {summaryQuery.isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>마스터</TableCell>
                  <TableCell align="right">잔액</TableCell>
                  <TableCell align="right">총 충전</TableCell>
                  <TableCell align="right">총 사용</TableCell>
                  <TableCell align="right">요청수</TableCell>
                  <TableCell align="center">관리</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map((row) => (
                  <TableRow key={row.masterId} hover>
                    <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>{row.masterName}</TableCell>
                    <TableCell align="right">
                      <Chip
                        label={`₩${row.balance.toLocaleString('ko-KR')}`}
                        color={row.balance > 0 ? 'primary' : 'error'}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.625rem' }}
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.6875rem' }}>
                      ₩{row.totalCharged.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.6875rem' }}>
                      ₩{row.totalUsage.toLocaleString('ko-KR')}
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.6875rem' }}>
                      {row.requestCount}건
                    </TableCell>
                    <TableCell align="center">
                      <Button
                        size="small"
                        startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                        onClick={() => setChargeTarget({ masterId: row.masterId, name: row.masterName })}
                        sx={{ fontSize: '0.6875rem' }}
                      >
                        충전
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary', fontSize: '0.8125rem' }}>
                      등록된 마스터가 없습니다.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </Box>
      </Card>

      {/* Charge dialog */}
      {chargeTarget && (
        <ChargeDialog
          masterName={chargeTarget.name}
          onClose={() => setChargeTarget(null)}
          onSubmit={(data) => chargeMutation.mutate({
            masterId: chargeTarget.masterId,
            amount: data.amount,
            description: data.description ?? `크레딧 충전 ₩${data.amount.toLocaleString()}`,
          })}
          isLoading={chargeMutation.isPending}
          error={chargeMutation.error?.message}
        />
      )}
    </Box>
  )
}

function ChargeDialog({
  masterName, onClose, onSubmit, isLoading, error,
}: {
  masterName: string
  onClose: () => void
  onSubmit: (data: ChargeForm) => void
  isLoading: boolean
  error?: string
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<ChargeForm>({
    resolver: zodResolver(chargeSchema),
  })

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>크레딧 충전</Typography>
        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{masterName}</Typography>
      </DialogTitle>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1.5 }}>
          {error && <Alert severity="error" sx={{ fontSize: '0.8125rem' }}>{error}</Alert>}
          <TextField
            {...register('amount')}
            label="충전 금액 (원)"
            type="number"
            size="small"
            fullWidth
            error={!!errors.amount}
            helperText={errors.amount?.message}
          />
          <TextField
            {...register('description')}
            label="설명 (선택)"
            size="small"
            fullWidth
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} size="small">취소</Button>
          <Button type="submit" variant="contained" size="small" disabled={isLoading}>
            {isLoading ? <CircularProgress size={16} /> : '충전'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
```

---

### Task 3: CreativeDetailPanel — AI 분석 버튼

**Files:**
- Modify: `apps/web/src/components/creative/CreativeDetailPanel.tsx`

- [ ] **Step 1: import 추가**

파일 상단에 추가:
```typescript
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import { AI_MODEL_LABELS, type AiModel } from '@adrise/core-ai-credits'
```

- [ ] **Step 2: props에 accountId 추가**

`CreativeDetailPanelProps` interface에:
```typescript
  accountId?: string
```

함수 시그니처에도 추가:
```typescript
export function CreativeDetailPanel({
  open, onClose, creative, allAds, accountId,
}: CreativeDetailPanelProps) {
```

- [ ] **Step 3: AI 분석 상태 + mutation 추가**

컴포넌트 내부 (compareId state 근처)에 추가:

```typescript
  const [aiResult, setAiResult] = useState<any>(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  async function handleAiAnalysis() {
    if (!accountId || !creative) return
    setAiLoading(true)
    setAiError(null)
    setAiResult(null)
    try {
      const res = await fetch('/api/trpc/analysis.getCreativeAnalysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, adId: creative.id }),
      })
      const data = await res.json()
      if (data.result?.data) {
        setAiResult(data.result.data)
      } else if (data.error) {
        setAiError(data.error.message ?? 'AI 분석에 실패했습니다')
      }
    } catch {
      setAiError('AI 분석에 실패했습니다')
    } finally {
      setAiLoading(false)
    }
  }
```

- [ ] **Step 4: AI 분석 섹션 추가**

A/B 비교 섹션 뒤, Daily trend 섹션 앞에 추가:

```typescript
            {/* AI Analysis */}
            {accountId && (
              <>
                <Divider />
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <SectionLabel>AI 소재 분석</SectionLabel>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={aiLoading ? <CircularProgress size={14} /> : <AutoAwesomeIcon sx={{ fontSize: 14 }} />}
                      onClick={handleAiAnalysis}
                      disabled={aiLoading}
                      sx={{ fontSize: '0.6875rem' }}
                    >
                      {aiLoading ? '분석 중...' : '분석 요청'}
                    </Button>
                  </Box>

                  {aiError && (
                    <Alert severity="error" sx={{ fontSize: '0.75rem', mb: 1 }}>{aiError}</Alert>
                  )}

                  {aiResult && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Typography sx={{ fontSize: '0.8125rem', lineHeight: 1.6 }}>
                        {aiResult.summary}
                      </Typography>
                      {aiResult.performanceScore !== undefined && (
                        <Chip
                          label={`성과 점수: ${aiResult.performanceScore}/100`}
                          color={aiResult.performanceScore >= 70 ? 'success' : aiResult.performanceScore >= 40 ? 'warning' : 'error'}
                          size="small"
                          sx={{ fontSize: '0.625rem', alignSelf: 'flex-start' }}
                        />
                      )}
                      {aiResult.lifecycle && (
                        <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
                          생명주기: {aiResult.lifecycle.phase} — {aiResult.lifecycle.recommendation}
                        </Typography>
                      )}
                      {aiResult.actionItems?.map((item: any, i: number) => (
                        <Box key={i} sx={{ pl: 1, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                          <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600 }}>{item.action}</Typography>
                          <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>{item.reason}</Typography>
                        </Box>
                      ))}
                      {aiResult.credits && (
                        <Typography sx={{ fontSize: '0.5625rem', color: 'text.secondary', mt: 0.5 }}>
                          ₩{aiResult.credits} 크레딧 사용 | {aiResult.tokens?.toLocaleString()} tokens
                        </Typography>
                      )}
                    </Box>
                  )}
                </Box>
              </>
            )}
```

---

### Task 4: Dashboard — accountId를 DetailPanel에 전달

**Files:**
- Modify: `apps/web/src/routes/dashboard.tsx`

- [ ] **Step 1: accountId prop 전달**

기존 CreativeDetailPanel에 `accountId` 추가:

변경 전:
```typescript
      <CreativeDetailPanel
        open={!!selectedAdId}
        onClose={closeDetail}
        creative={selectedDetail}
        allAds={compareItems}
      />
```

변경 후:
```typescript
      <CreativeDetailPanel
        open={!!selectedAdId}
        onClose={closeDetail}
        creative={selectedDetail}
        allAds={compareItems}
        accountId={accountId}
      />
```

---

### Task 5: 사이드바 메뉴 추가

**Files:**
- Modify: `apps/web/src/components/layout/DashboardLayout.tsx`

- [ ] **Step 1: import 추가**

```typescript
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
```

- [ ] **Step 2: NAV_ITEMS에 AI 인사이트 추가**

NAV_ITEMS 배열의 마지막에 추가:
```typescript
  {
    label: "AI 인사이트",
    path: "/ai-insights",
    icon: <AutoAwesomeIcon sx={{fontSize: 20}} />,
  },
```

- [ ] **Step 3: admin Collapse에 크레딧 관리 추가**

admin 메뉴 Collapse 내부에서 마스터 관리 항목 뒤에 추가:
```typescript
                <NavLink
                  item={{
                    label: "크레딧 관리",
                    path: "/admin/credits",
                    icon: <AccountBalanceWalletIcon sx={{fontSize: 18}} />,
                  }}
                  expanded={exp}
                  isActive={isActive("/admin/credits")}
                  onMobileClose={() => !isDesktop && setMobileOpen(false)}
                  nested
                />
```

---

### Task 6: routeTree.gen.ts 등록 + 타입체크 + 커밋

**Files:**
- Modify: `apps/web/src/routeTree.gen.ts`

- [ ] **Step 1: routeTree에 2개 라우트 등록**

기존 패턴을 따라 `/ai-insights`와 `/admin/credits` 라우트를 등록:

import 추가:
```typescript
import { Route as AiInsightsRouteImport } from './routes/ai-insights'
import { Route as AdminCreditsRouteImport } from './routes/admin/credits'
```

Route update 추가:
```typescript
const AiInsightsRoute = AiInsightsRouteImport.update({
  id: '/ai-insights',
  path: '/ai-insights',
  getParentRoute: () => rootRouteImport,
} as any)
const AdminCreditsRoute = AdminCreditsRouteImport.update({
  id: '/admin/credits',
  path: '/admin/credits',
  getParentRoute: () => rootRouteImport,
} as any)
```

모든 interface/type에 추가 (FileRoutesByFullPath, FileRoutesByTo, FileRoutesById, fullPaths, to, id, RootRouteChildren, FileRoutesByPath module, rootRouteChildren):
- `'/ai-insights': typeof AiInsightsRoute`
- `'/admin/credits': typeof AdminCreditsRoute`

- [ ] **Step 2: 타입체크**

```bash
cd /Users/jyp/Desktop/ad-rise && pnpm --filter @adrise/web exec tsc --noEmit
```

- [ ] **Step 3: 커밋**

```bash
git add -A
git commit -m "feat(ui): AI 인사이트 + 크레딧 관리 UI

Phase 5c: AI 분석 UI

/ai-insights:
- 분석 유형 선택 (일일/주간)
- 모델 선택 (Haiku/Sonnet/Opus)
- 크레딧 잔액 표시, 부족 시 경고
- 구조화된 결과 렌더링 (요약/지표분석/액션아이템)
- 분석 이력 테이블

/admin/credits (superadmin):
- 총 충전/사용/마진 서머리 카드
- 마스터별 잔액/사용량 테이블
- 크레딧 충전 다이얼로그

CreativeDetailPanel:
- AI 소재 분석 버튼 + 인라인 결과 표시

사이드바:
- AI 인사이트 메뉴 (전체)
- 크레딧 관리 메뉴 (superadmin)"
```
