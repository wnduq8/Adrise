import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  InputAdornment,
  TextField,
  Alert,
} from '@mui/material'
import PersonOffIcon from '@mui/icons-material/PersonOff'
import SettingsIcon from '@mui/icons-material/Settings'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import { trpc } from '../trpc/client'
import { useAuth } from '../auth/AuthContext'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { hasMinRole } from '@adrise/core-auth'

export const Route = createFileRoute('/user')({
  component: AdminPage,
})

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

function AdminPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const usersQuery = useQuery(trpc.users.list.queryOptions())
  const accountsQuery = useQuery(trpc.users.getMyAccounts.queryOptions())

  const updateRoleMutation = useMutation({
    ...trpc.users.updateRole.mutationOptions(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.users.list.queryKey() }),
  })

  const deactivateMutation = useMutation({
    ...trpc.users.deactivate.mutationOptions(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.users.list.queryKey() }),
  })

  const assignMutation = useMutation({
    ...trpc.users.assignAccount.mutationOptions(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.users.list.queryKey() }),
  })

  const removeMutation = useMutation({
    ...trpc.users.removeAccount.mutationOptions(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: trpc.users.list.queryKey() }),
  })

  const [assignDialogUser, setAssignDialogUser] = useState<{
    userId: string
    name: string
    accountIds: string[]
  } | null>(null)

  const [search, setSearch] = useState('')
  const [createUserOpen, setCreateUserOpen] = useState(false)

  const createSubUserMutation = useMutation({
    ...trpc.users.createSubUser.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trpc.users.list.queryKey() })
      setCreateUserOpen(false)
    },
  })

  const allUsers = usersQuery.data ?? []
  const allAccounts = accountsQuery.data ?? []

  const users = search.trim()
    ? allUsers.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()),
      )
    : allUsers

  const canManageUsers = user?.role === 'superadmin' || user?.role === 'master' || user?.role === 'admin' || user?.role === 'manager'
  const canEditRoles = user?.role === 'superadmin' || user?.role === 'master' || user?.role === 'admin'

  if (!canManageUsers) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">매니저 이상 권한이 필요합니다.</Typography>
      </Box>
    )
  }

  function handleRoleChange(userId: string, role: string) {
    updateRoleMutation.mutate({ userId, role: role as 'admin' | 'manager' | 'viewer' })
  }

  function handleDeactivate(userId: string) {
    if (confirm('정말 비활성화하시겠습니까?')) {
      deactivateMutation.mutate({ userId })
    }
  }

  function handleAccountToggle(userId: string, accountId: string, assigned: boolean) {
    if (assigned) {
      removeMutation.mutate({ userId, accountId })
    } else {
      assignMutation.mutate({ userId, accountId })
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
          <TextField
            placeholder="이름 또는 이메일 검색"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ width: 260, '& .MuiInputBase-input': { fontSize: '0.8125rem' } }}
          />
        </Box>
      </Box>

      <Card>
        <Box sx={{ p: 1.5 }}>
          {usersQuery.isLoading ? (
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
                    <TableCell>역할</TableCell>
                    <TableCell align="center">광고 계정</TableCell>
                    {canEditRoles && <TableCell align="center">상태</TableCell>}
                    {canEditRoles && <TableCell align="center">관리</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.userId} hover sx={{ height: 48 }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                        {u.name}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
                        {u.email}
                      </TableCell>
                      <TableCell>
                        {canEditRoles ? (
                          <Select
                            value={u.role}
                            size="small"
                            disabled={u.userId === user?.userId}
                            onChange={(e) => handleRoleChange(u.userId, e.target.value)}
                            sx={{
                              fontSize: '0.6875rem',
                              height: 28,
                              '& .MuiSelect-select': { py: 0.25 },
                            }}
                          >
                            <MenuItem value="admin" sx={{ fontSize: '0.6875rem' }}>관리자</MenuItem>
                            <MenuItem value="manager" sx={{ fontSize: '0.6875rem' }}>매니저</MenuItem>
                            <MenuItem value="viewer" sx={{ fontSize: '0.6875rem' }}>뷰어</MenuItem>
                          </Select>
                        ) : (
                          <Chip
                            label={ROLE_LABELS[u.role] ?? u.role}
                            size="small"
                            color={ROLE_COLORS[u.role] ?? 'default'}
                            variant="outlined"
                            sx={{ fontSize: '0.625rem' }}
                          />
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {u.role === 'admin' ? (
                          <Chip
                            label="전체 접근"
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ fontSize: '0.625rem' }}
                          />
                        ) : (
                          <Chip
                            label={`${u.accountIds.length}개`}
                            size="small"
                            variant="outlined"
                            onClick={() => setAssignDialogUser({
                              userId: u.userId,
                              name: u.name,
                              accountIds: u.accountIds,
                            })}
                            sx={{ fontSize: '0.625rem', cursor: 'pointer' }}
                            icon={<SettingsIcon sx={{ fontSize: 14 }} />}
                          />
                        )}
                      </TableCell>
                      {canEditRoles && (
                        <TableCell align="center">
                          <Chip
                            label={u.isActive ? '활성' : '비활성'}
                            size="small"
                            color={u.isActive ? 'success' : 'default'}
                            variant="outlined"
                            sx={{ fontSize: '0.625rem' }}
                          />
                        </TableCell>
                      )}
                      {canEditRoles && (
                        <TableCell align="center">
                          {u.userId !== user?.userId && u.isActive && (
                            <IconButton
                              size="small"
                              onClick={() => handleDeactivate(u.userId)}
                              title="비활성화"
                            >
                              <PersonOffIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Card>

      {/* Account assignment dialog */}
      {assignDialogUser && (
        <AccountAssignDialog
          userName={assignDialogUser.name}
          userId={assignDialogUser.userId}
          currentAccountIds={assignDialogUser.accountIds}
          allAccounts={allAccounts}
          onClose={() => setAssignDialogUser(null)}
          onSave={async (added, removed) => {
            for (const accountId of added) {
              await assignMutation.mutateAsync({ userId: assignDialogUser.userId, accountId })
            }
            for (const accountId of removed) {
              await removeMutation.mutateAsync({ userId: assignDialogUser.userId, accountId })
            }
            queryClient.invalidateQueries({ queryKey: trpc.users.list.queryKey() })
            setAssignDialogUser(null)
          }}
        />
      )}

      {createUserOpen && (
        <CreateUserDialog
          onClose={() => setCreateUserOpen(false)}
          onSubmit={(data) => createSubUserMutation.mutate(data)}
          isLoading={createSubUserMutation.isPending}
          error={createSubUserMutation.error?.message}
        />
      )}
    </Box>
  )
}

/* ──── Create User Dialog ──── */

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

/* ──── Account Assignment Dialog ──── */

function AccountAssignDialog({
  userName,
  userId,
  currentAccountIds,
  allAccounts,
  onClose,
  onSave,
}: {
  userName: string
  userId: string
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
    for (const id of selected) {
      if (!original.has(id)) return true
    }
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
    try {
      await onSave(added, removed)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ pb: 0.5 }}>
        <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>
          광고 계정 접근 권한 관리
        </Typography>
        <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 0.25 }}>
          {userName}에게 접근을 허용할 광고 계정을 선택하세요.
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 0.5,
          }}
        >
          {allAccounts.map((acc) => {
            const isSelected = selected.has(acc.accountId)
            const wasOriginal = original.has(acc.accountId)
            const isAdded = isSelected && !wasOriginal
            const isRemoved = !isSelected && wasOriginal

            return (
              <Box
                key={acc.accountId}
                onClick={() => toggle(acc.accountId)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 2,
                  py: 1.25,
                  borderRadius: 1,
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: isSelected ? 'primary.main' : 'divider',
                  bgcolor: isSelected ? 'rgba(37, 99, 235, 0.04)' : 'transparent',
                  transition: 'all 0.15s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'rgba(37, 99, 235, 0.04)',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Checkbox
                    checked={isSelected}
                    size="small"
                    sx={{ p: 0 }}
                    tabIndex={-1}
                  />
                  <Box>
                    <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                      {acc.name}
                    </Typography>
                    <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>
                      ID: {acc.accountId}
                    </Typography>
                  </Box>
                </Box>
                {isAdded && (
                  <Chip label="추가" size="small" color="success" variant="outlined" sx={{ fontSize: '0.625rem', height: 20 }} />
                )}
                {isRemoved && (
                  <Chip label="제거" size="small" color="error" variant="outlined" sx={{ fontSize: '0.625rem', height: 20 }} />
                )}
              </Box>
            )
          })}
        </Box>

        {allAccounts.length === 0 && (
          <Typography sx={{ textAlign: 'center', py: 4, color: 'text.secondary', fontSize: '0.8125rem' }}>
            수집 중인 광고 계정이 없습니다.
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          {hasChanges && (
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              {added.length > 0 && `${added.length}개 추가`}
              {added.length > 0 && removed.length > 0 && ', '}
              {removed.length > 0 && `${removed.length}개 제거`}
            </Typography>
          )}
        </Box>
        <Button onClick={onClose} size="small" sx={{ fontSize: '0.75rem' }}>
          취소
        </Button>
        <Button
          variant="contained"
          size="small"
          onClick={handleSave}
          disabled={!hasChanges || saving}
          sx={{ fontSize: '0.75rem', minWidth: 80 }}
        >
          {saving ? <CircularProgress size={16} /> : '저장'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
