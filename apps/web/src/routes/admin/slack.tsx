import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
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
  Divider,
  CircularProgress,
} from '@mui/material'
import VpnKeyIcon from '@mui/icons-material/VpnKey'
import TagIcon from '@mui/icons-material/Tag'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { useAuth } from '../../auth/AuthContext'
import { useActiveAccount } from '../../hooks/useActiveAccount'
import { trpc } from '../../trpc/client'

export const Route = createFileRoute('/admin/slack')({
  component: SlackSettingsPage,
})

function SlackSettingsPage() {
  const { user } = useAuth()
  const { accounts } = useActiveAccount()
  const queryClient = useQueryClient()

  // Bot token state
  const [botToken, setBotToken] = useState('')
  const [botTokenSaved, setBotTokenSaved] = useState(false)
  const [showToken, setShowToken] = useState(false)
  const [botLoading, setBotLoading] = useState(false)

  // Channel ID states per account
  const [channelIds, setChannelIds] = useState<Record<string, string>>({})

  // Snackbar
  const [snackOpen, setSnackOpen] = useState(false)
  const [snackMsg, setSnackMsg] = useState('')

  // Load bot token on mount
  useEffect(() => {
    fetch('/api/admin/slack-bot-token')
      .then((r) => r.json())
      .then((d) => {
        const data = d as { token: string }
        if (data.token) {
          setBotToken(data.token)
          setBotTokenSaved(true)
        }
      })
      .catch(() => {})
  }, [])

  // Load channel IDs from alert configs
  const configQueries = accounts.map((acc) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useQuery({
      ...trpc.alerts.getConfig.queryOptions({ accountId: acc.accountId }),
      enabled: !!acc.accountId,
    }),
  )

  useEffect(() => {
    const ids: Record<string, string> = {}
    accounts.forEach((acc, i) => {
      const config = configQueries[i]?.data
      if (config?.slackChannel) {
        ids[acc.accountId] = config.slackChannel
      }
    })
    if (Object.keys(ids).length > 0) {
      setChannelIds((prev) => ({ ...prev, ...ids }))
    }
  }, [accounts, configQueries.map((q) => q.data).join()])

  const updateConfigMutation = useMutation({
    ...trpc.alerts.updateConfig.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trpc.alerts.getConfig.queryKey() })
    },
  })

  if (user?.role !== 'admin') {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 600, mb: 1 }}>접근 권한이 없습니다</Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>최고 관리자만 접근 가능합니다.</Typography>
      </Box>
    )
  }

  async function handleSaveBotToken() {
    if (!botToken.trim()) return
    setBotLoading(true)
    try {
      const res = await fetch('/api/admin/slack-bot-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: botToken.trim() }),
      })
      if (res.ok) {
        setBotTokenSaved(true)
        setSnackMsg('Bot Token이 저장되었습니다.')
      } else {
        setSnackMsg('저장에 실패했습니다.')
      }
    } catch {
      setSnackMsg('저장에 실패했습니다.')
    } finally {
      setBotLoading(false)
      setSnackOpen(true)
    }
  }

  async function handleDeleteBotToken() {
    setBotLoading(true)
    try {
      await fetch('/api/admin/slack-bot-token', { method: 'DELETE' })
      setBotToken('')
      setBotTokenSaved(false)
      setSnackMsg('Bot Token이 삭제되었습니다.')
    } catch {
      setSnackMsg('삭제에 실패했습니다.')
    } finally {
      setBotLoading(false)
      setSnackOpen(true)
    }
  }

  function handleSaveChannelId(accountId: string) {
    const channelId = channelIds[accountId]?.trim() ?? ''
    const config = configQueries.find((_, i) => accounts[i]?.accountId === accountId)?.data
    if (!config) return

    updateConfigMutation.mutate({
      accountId,
      config: { ...config, slackChannel: channelId },
    })
    setSnackMsg(`${accounts.find((a) => a.accountId === accountId)?.name} 채널 ID가 저장되었습니다.`)
    setSnackOpen(true)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h4">슬랙 설정</Typography>

      {/* Guide */}
      <Card>
        <CardContent>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>설정 가이드</Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              1. <strong>Slack App 생성</strong> → Bot Token Scopes에 <code>chat:write</code> 추가
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              2. 워크스페이스에 앱 설치 → <strong>Bot Token</strong> 복사 (<code>xoxb-...</code>)
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              3. 리포트를 받을 각 채널에 봇 초대 (<code>/invite @앱이름</code>)
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary' }}>
              4. 채널 ID 확인: 채널 이름 우클릭 → 채널 세부정보 → 하단 ID (<code>C05XXXXXX</code>)
            </Typography>
          </Box>
        </CardContent>
      </Card>

      {/* Bot Token */}
      <Card>
        <CardContent>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 0.5 }}>Bot Token</Typography>
          <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mb: 1.5 }}>
            워크스페이스 전체에서 사용하는 Bot Token 1개를 입력합니다. 이 토큰으로 모든 채널에 메시지를 발송합니다.
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <TextField
              fullWidth
              size="small"
              type={showToken ? 'text' : 'password'}
              placeholder="xoxb-your-bot-token-here"
              value={botToken}
              onChange={(e) => { setBotToken(e.target.value); setBotTokenSaved(false) }}
              slotProps={{
                input: {
                  startAdornment: <InputAdornment position="start"><VpnKeyIcon sx={{ fontSize: 16, color: 'text.secondary' }} /></InputAdornment>,
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => setShowToken((v) => !v)}>
                        {showToken ? <VisibilityOffIcon sx={{ fontSize: 16 }} /> : <VisibilityIcon sx={{ fontSize: 16 }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ '& .MuiInputBase-input': { fontSize: '0.75rem' } }}
            />
            <Button variant="contained" size="small" onClick={handleSaveBotToken} disabled={!botToken.trim() || botLoading} sx={{ fontSize: '0.75rem', minWidth: 56 }}>
              {botLoading ? <CircularProgress size={14} /> : '저장'}
            </Button>
            {botTokenSaved && (
              <Button variant="outlined" size="small" color="error" onClick={handleDeleteBotToken} disabled={botLoading} sx={{ fontSize: '0.75rem', minWidth: 56 }}>
                삭제
              </Button>
            )}
          </Box>
          <Box sx={{ mt: 0.5 }}>
            <Chip
              label={botTokenSaved ? '설정됨' : botToken ? '미저장' : '미설정'}
              size="small"
              color={botTokenSaved ? 'success' : botToken ? 'warning' : 'default'}
              variant="outlined"
              sx={{ fontSize: '0.625rem' }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Channel ID per account */}
      <Card>
        <CardContent>
          <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 0.5 }}>광고 계정별 채널 매핑</Typography>
          <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mb: 1.5 }}>
            각 광고 계정의 리포트를 받을 슬랙 채널 ID를 입력합니다. 봇이 해당 채널에 초대되어 있어야 합니다.
          </Typography>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>광고 계정</TableCell>
                  <TableCell>채널 ID</TableCell>
                  <TableCell align="center" sx={{ width: 80 }}>상태</TableCell>
                  <TableCell align="center" sx={{ width: 80 }}>관리</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {accounts.map((acc, i) => {
                  const channelId = channelIds[acc.accountId] ?? ''
                  const savedChannelId = configQueries[i]?.data?.slackChannel ?? ''
                  const isSaved = channelId === savedChannelId && savedChannelId !== ''

                  return (
                    <TableRow key={acc.accountId} hover sx={{ height: 52 }}>
                      <TableCell sx={{ fontWeight: 600, fontSize: '0.75rem' }}>{acc.name}</TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          size="small"
                          placeholder="C05XXXXXX"
                          value={channelId}
                          onChange={(e) => setChannelIds((prev) => ({ ...prev, [acc.accountId]: e.target.value }))}
                          slotProps={{
                            input: {
                              startAdornment: <InputAdornment position="start"><TagIcon sx={{ fontSize: 14, color: 'text.secondary' }} /></InputAdornment>,
                            },
                          }}
                          sx={{ '& .MuiInputBase-input': { fontSize: '0.75rem' } }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={isSaved ? '저장됨' : channelId ? '미저장' : '미설정'}
                          size="small"
                          color={isSaved ? 'success' : channelId ? 'warning' : 'default'}
                          variant="outlined"
                          sx={{ fontSize: '0.625rem' }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleSaveChannelId(acc.accountId)}
                          disabled={!channelId.trim() || updateConfigMutation.isPending}
                          sx={{ fontSize: '0.625rem', minWidth: 48, py: 0.25 }}
                        >
                          저장
                        </Button>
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
