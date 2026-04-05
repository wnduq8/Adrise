import { createFileRoute } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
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
  CircularProgress,
} from '@mui/material'
import VpnKeyIcon from '@mui/icons-material/VpnKey'
import TagIcon from '@mui/icons-material/Tag'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import { useAuth } from '../../auth/AuthContext'
import { isSuperAdmin } from '@adrise/core-auth'
import { useActiveAccount } from '../../hooks/useActiveAccount'

export const Route = createFileRoute('/admin/slack')({
  component: SlackSettingsPage,
})

function SlackSettingsPage() {
  const { user } = useAuth()
  const { accounts } = useActiveAccount()

  // Bot token state
  const [botTokenInput, setBotTokenInput] = useState('')
  const [botTokenExists, setBotTokenExists] = useState(false)
  const [maskedToken, setMaskedToken] = useState('')
  const [showInput, setShowInput] = useState(false)
  const [botLoading, setBotLoading] = useState(false)

  // Channel ID states per account
  const [channelIds, setChannelIds] = useState<Record<string, string>>({})
  const [savedChannels, setSavedChannels] = useState<Record<string, string>>({})

  // Snackbar
  const [snackOpen, setSnackOpen] = useState(false)
  const [snackMsg, setSnackMsg] = useState('')

  // Load bot token status on mount
  useEffect(() => {
    fetch('/api/admin/slack-bot-token')
      .then((r) => r.json())
      .then((d) => {
        const data = d as { exists: boolean; maskedToken: string }
        setBotTokenExists(data.exists)
        setMaskedToken(data.maskedToken)
      })
      .catch(() => {})
  }, [])

  // Load channel IDs from D1
  useEffect(() => {
    fetch('/api/admin/slack-channels')
      .then((r) => r.json())
      .then((d) => {
        const data = d as { channels: Record<string, string> }
        setChannelIds(data.channels)
        setSavedChannels(data.channels)
      })
      .catch(() => {})
  }, [])

  if (user?.role !== 'admin' || !isSuperAdmin(user?.email)) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 600, mb: 1 }}>접근 권한이 없습니다</Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>최고 관리자만 접근 가능합니다.</Typography>
      </Box>
    )
  }

  async function handleSaveBotToken() {
    if (!botTokenInput.trim()) return
    setBotLoading(true)
    try {
      const res = await fetch('/api/admin/slack-bot-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: botTokenInput.trim() }),
      })
      if (res.ok) {
        setBotTokenExists(true)
        setMaskedToken(botTokenInput.slice(0, 10) + '...' + botTokenInput.slice(-4))
        setBotTokenInput('')
        setShowInput(false)
        setSnackMsg('Bot Token이 암호화되어 저장되었습니다.')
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
    if (!confirm('Bot Token을 삭제하시겠습니까? 모든 슬랙 알림 발송이 중단됩니다.')) return
    setBotLoading(true)
    try {
      await fetch('/api/admin/slack-bot-token', { method: 'DELETE' })
      setBotTokenExists(false)
      setMaskedToken('')
      setSnackMsg('Bot Token이 삭제되었습니다.')
    } catch {
      setSnackMsg('삭제에 실패했습니다.')
    } finally {
      setBotLoading(false)
      setSnackOpen(true)
    }
  }

  async function handleSaveChannel(accountId: string) {
    const channelId = channelIds[accountId]?.trim() ?? ''
    if (!channelId) return

    try {
      const res = await fetch('/api/admin/slack-channel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, channelId }),
      })
      if (res.ok) {
        setSavedChannels((prev) => ({ ...prev, [accountId]: channelId }))
        setSnackMsg(`${accounts.find((a) => a.accountId === accountId)?.name} 채널이 저장되었습니다.`)
      } else {
        setSnackMsg('저장에 실패했습니다.')
      }
    } catch {
      setSnackMsg('저장에 실패했습니다.')
    }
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
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Box>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600 }}>Bot Token</Typography>
              <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary' }}>
                워크스페이스 전체에서 사용하는 토큰 1개. AES-GCM 암호화 저장됩니다.
              </Typography>
            </Box>
            <Chip
              label={botTokenExists ? '설정됨' : '미설정'}
              size="small"
              color={botTokenExists ? 'success' : 'default'}
              variant="outlined"
              sx={{ fontSize: '0.625rem' }}
            />
          </Box>

          {botTokenExists && !showInput && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <Typography sx={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'text.secondary', bgcolor: 'action.hover', px: 1, py: 0.5, borderRadius: 0.5 }}>
                {maskedToken}
              </Typography>
              <Button size="small" variant="outlined" onClick={() => setShowInput(true)} sx={{ fontSize: '0.625rem' }}>변경</Button>
              <Button size="small" variant="outlined" color="error" onClick={handleDeleteBotToken} disabled={botLoading} sx={{ fontSize: '0.625rem' }}>삭제</Button>
            </Box>
          )}

          {(!botTokenExists || showInput) && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              <TextField
                fullWidth
                size="small"
                type="password"
                placeholder="xoxb-your-bot-token-here"
                value={botTokenInput}
                onChange={(e) => setBotTokenInput(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: <InputAdornment position="start"><VpnKeyIcon sx={{ fontSize: 16, color: 'text.secondary' }} /></InputAdornment>,
                  },
                }}
                sx={{ '& .MuiInputBase-input': { fontSize: '0.75rem' } }}
              />
              <Button variant="contained" size="small" onClick={handleSaveBotToken} disabled={!botTokenInput.trim() || botLoading} sx={{ fontSize: '0.75rem', minWidth: 56 }}>
                {botLoading ? <CircularProgress size={14} /> : '저장'}
              </Button>
              {showInput && (
                <Button size="small" onClick={() => { setShowInput(false); setBotTokenInput('') }} sx={{ fontSize: '0.75rem' }}>취소</Button>
              )}
            </Box>
          )}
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
                {accounts.map((acc) => {
                  const channelId = channelIds[acc.accountId] ?? ''
                  const isSaved = channelId === savedChannels[acc.accountId] && channelId !== ''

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
                          onClick={() => handleSaveChannel(acc.accountId)}
                          disabled={!channelId.trim()}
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
