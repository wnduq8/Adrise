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
