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

const MODEL_OPTIONS = Object.entries(AI_MODEL_LABELS).map(([value, label]) => ({ value: value as AiModel, label }))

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
