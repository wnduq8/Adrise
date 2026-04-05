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
