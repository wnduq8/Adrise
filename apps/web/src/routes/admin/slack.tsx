import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  InputAdornment,
  Snackbar,
  IconButton,
  Tooltip,
} from '@mui/material'
import VpnKeyIcon from '@mui/icons-material/VpnKey'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { useAuth } from '../../auth/AuthContext'
import { useActiveAccount } from '../../hooks/useActiveAccount'

export const Route = createFileRoute('/admin/slack')({
  component: SlackSettingsPage,
})

function SlackSettingsPage() {
  const { user } = useAuth()
  const { accounts } = useActiveAccount()
  const [tokens, setTokens] = useState<Record<string, string>>({})
  const [savedTokens, setSavedTokens] = useState<Record<string, boolean>>({})
  const [showToken, setShowToken] = useState<Record<string, boolean>>({})
  const [snackOpen, setSnackOpen] = useState(false)
  const [snackMsg, setSnackMsg] = useState('')
  const [loadingAccounts, setLoadingAccounts] = useState<Record<string, boolean>>({})

  // Load existing tokens on mount
  useEffect(() => {
    accounts.forEach((acc) => {
      fetch(`/api/admin/slack-token/${acc.accountId}`)
        .then((res) => res.json())
        .then((data) => {
          const d = data as { token: string }
          if (d.token) {
            setTokens((prev) => ({ ...prev, [acc.accountId]: d.token }))
            setSavedTokens((prev) => ({ ...prev, [acc.accountId]: true }))
          }
        })
        .catch(() => {})
    })
  }, [accounts])

  if (user?.role !== 'admin') {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 600, mb: 1 }}>접근 권한이 없습니다</Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
          최고 관리자만 접근 가능합니다.
        </Typography>
      </Box>
    )
  }

  async function handleSave(accountId: string) {
    const token = tokens[accountId]
    if (!token) return

    setLoadingAccounts((prev) => ({ ...prev, [accountId]: true }))
    try {
      const res = await fetch('/api/admin/slack-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, token }),
      })
      if (res.ok) {
        setSavedTokens((prev) => ({ ...prev, [accountId]: true }))
        setSnackMsg(`${accounts.find((a) => a.accountId === accountId)?.name} 토큰이 저장되었습니다.`)
      } else {
        setSnackMsg('저장에 실패했습니다.')
      }
    } catch {
      setSnackMsg('저장에 실패했습니다.')
    } finally {
      setLoadingAccounts((prev) => ({ ...prev, [accountId]: false }))
      setSnackOpen(true)
    }
  }

  function handleCopy(accountId: string) {
    const token = tokens[accountId]
    if (token) {
      navigator.clipboard.writeText(token)
      setSnackMsg('토큰이 클립보드에 복사되었습니다.')
      setSnackOpen(true)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h4">슬랙 토큰 관리</Typography>
      <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
        광고 계정별 슬랙 알림 발송에 사용할 Bot Token 또는 Incoming Webhook URL을 관리합니다.
      </Typography>

      {/* Guide */}
      <Card>
        <CardContent>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>설정 가이드</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              1. Slack 워크스페이스에서 <strong>Incoming Webhook</strong>을 생성하거나, <strong>Bot Token</strong>을 발급받습니다.
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              2. 각 광고 계정에 대해 알림을 보낼 채널에 해당하는 토큰을 입력합니다.
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              3. 알림 설정 페이지에서 채널명과 알림 유형을 설정하면 해당 토큰으로 발송됩니다.
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Token Table */}
      <Card>
        <CardContent>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1.5 }}>광고 계정별 토큰</Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>광고 계정</TableCell>
                  <TableCell>슬랙 토큰 / Webhook URL</TableCell>
                  <TableCell align="center" sx={{ width: 120 }}>상태</TableCell>
                  <TableCell align="center" sx={{ width: 100 }}>관리</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((acc) => {
                  const token = tokens[acc.accountId] ?? ''
                  const isVisible = showToken[acc.accountId] ?? false

                  return (
                    <TableRow key={acc.accountId} hover sx={{ height: 56 }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                        {acc.name}
                      </TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          type={isVisible ? 'text' : 'password'}
                          placeholder="xoxb-... 또는 https://hooks.slack.com/..."
                          value={token}
                          onChange={(e) => setTokens((prev) => ({ ...prev, [acc.accountId]: e.target.value }))}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <VpnKeyIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                </InputAdornment>
                              ),
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton size="small" onClick={() => setShowToken((prev) => ({ ...prev, [acc.accountId]: !isVisible }))}>
                                    {isVisible ? <VisibilityOffIcon sx={{ fontSize: 16 }} /> : <VisibilityIcon sx={{ fontSize: 16 }} />}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            },
                          }}
                          sx={{ '& .MuiInputBase-input': { fontSize: '0.75rem' } }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={savedTokens[acc.accountId] ? '저장됨' : token ? '미저장' : '미설정'}
                          size="small"
                          color={savedTokens[acc.accountId] ? 'success' : token ? 'warning' : 'default'}
                          variant="outlined"
                          sx={{ fontSize: '0.625rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                          {token && (
                            <Tooltip title="복사" arrow>
                              <IconButton size="small" onClick={() => handleCopy(acc.accountId)}>
                                <ContentCopyIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => handleSave(acc.accountId)}
                            disabled={!token}
                            sx={{ fontSize: '0.625rem', minWidth: 48, py: 0.25 }}
                          >
                            저장
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Snackbar
        open={snackOpen}
        autoHideDuration={2000}
        onClose={() => setSnackOpen(false)}
        message={snackMsg}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  )
}
