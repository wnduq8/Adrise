import { createFileRoute } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Tabs,
  Tab,
  Switch,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  CircularProgress,
  Divider,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
} from '@mui/material'
import { useState, useCallback } from 'react'
import TagIcon from '@mui/icons-material/Tag'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import ScheduleIcon from '@mui/icons-material/Schedule'
import NotificationsIcon from '@mui/icons-material/Notifications'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/ko'

import { trpc } from '../trpc/client'
import { useActiveAccount } from '../hooks/useActiveAccount'
import { useAuth } from '../auth/AuthContext'
import type { AlertConfig } from '@egnis/core-alerts'

dayjs.extend(relativeTime)
dayjs.locale('ko')

export const Route = createFileRoute('/alerts')({
  component: AlertsPage,
})

function AlertsPage() {
  const { user } = useAuth()
  const [tab, setTab] = useState(0)
  const { accountId: activeAccountId, accounts } = useActiveAccount()

  if (user?.role === 'viewer') {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography sx={{ fontSize: '1rem', fontWeight: 600, mb: 1 }}>접근 권한이 없습니다</Typography>
        <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary' }}>
          알림 설정은 매니저 이상 권한이 필요합니다.
        </Typography>
      </Box>
    )
  }

  const queryClient = useQueryClient()

  const configQuery = useQuery({
    ...trpc.alerts.getConfig.queryOptions({ accountId: activeAccountId! }),
    enabled: !!activeAccountId,
  })

  const historyQuery = useQuery({
    ...trpc.alerts.getHistory.queryOptions({ accountId: activeAccountId!, limit: 20 }),
    enabled: !!activeAccountId,
  })

  const updateMutation = useMutation({
    ...trpc.alerts.updateConfig.mutationOptions(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: trpc.alerts.getConfig.queryKey() })
    },
  })

  const config = configQuery.data
  const history = historyQuery.data ?? []

  const updateConfig = useCallback(
    (updater: (prev: AlertConfig) => AlertConfig) => {
      if (!config || !activeAccountId) return
      const newConfig = updater(config)
      updateMutation.mutate({ accountId: activeAccountId, config: newConfig })
    },
    [config, activeAccountId, updateMutation],
  )

  if (!activeAccountId) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
        <CircularProgress size={32} />
      </Box>
    )
  }

  const isLoading = configQuery.isLoading

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 2 }}>알림 설정</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="슬랙 채널" />
        <Tab label="리포트 알림" />
        <Tab label="예산 소진 알림" />
        <Tab label="성과 이상 감지" />
        <Tab label="알림 내역" />
      </Tabs>

      {/* Tab 0: Slack Channel */}
      {tab === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>슬랙 알림 채널</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              알림을 받을 슬랙 채널을 설정합니다. 광고 계정별로 다른 채널을 지정할 수 있습니다.
            </Typography>

            <Box sx={{ mb: 3 }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, mb: 1 }}>
                현재 계정: {accounts.find((a) => a.accountId === activeAccountId)?.name ?? activeAccountId}
              </Typography>
              <TextField
                fullWidth
                size="small"
                placeholder="#meta-ads-alerts"
                value={(config as any)?.slackChannel ?? ''}
                onChange={(e) => {
                  if (!config || !activeAccountId) return
                  updateMutation.mutate({
                    accountId: activeAccountId,
                    config: { ...config, slackChannel: e.target.value } as any,
                  })
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <TagIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{ maxWidth: 400, '& .MuiInputBase-input': { fontSize: '0.8125rem' } }}
              />
              <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', mt: 0.5 }}>
                슬랙 채널명을 입력하세요 (예: #meta-ads-음료, #meta-ads-통합)
              </Typography>
            </Box>

            <Divider sx={{ mb: 2 }} />

            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 1 }}>
              광고 계정별 채널 현황
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {accounts.map((acc) => (
                <Box key={acc.accountId} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 0.75, px: 1.5, borderRadius: 1, bgcolor: acc.accountId === activeAccountId ? 'rgba(37,99,235,0.04)' : 'transparent', border: '1px solid', borderColor: acc.accountId === activeAccountId ? 'primary.main' : 'divider' }}>
                  <Typography sx={{ fontSize: '0.75rem', fontWeight: 500 }}>{acc.name}</Typography>
                  <Chip
                    label={acc.accountId === activeAccountId && (config as any)?.slackChannel ? (config as any).slackChannel : '미설정'}
                    size="small"
                    variant="outlined"
                    color={acc.accountId === activeAccountId && (config as any)?.slackChannel ? 'primary' : 'default'}
                    sx={{ fontSize: '0.625rem' }}
                  />
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Tab 1: Report Alerts */}
      {tab === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>자동 리포트 알림</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              설정한 주기에 따라 슬랙 채널로 성과 리포트가 발송됩니다.
            </Typography>
            {isLoading ? <LoadingSpinner /> : (
              <List disablePadding>
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><ScheduleIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="일일 리포트" secondary="매일 오전 9시, 전일 대비 성과 요약을 슬랙으로 전송" />
                  <Switch
                    size="small"
                    checked={config?.reportAlerts.daily ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, reportAlerts: { ...c.reportAlerts, daily: checked } }))
                    }
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><ScheduleIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="주간 리포트" secondary="매주 월요일 오전 9시, 주간 성과 요약을 슬랙으로 전송" />
                  <Switch
                    size="small"
                    checked={config?.reportAlerts.weekly ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, reportAlerts: { ...c.reportAlerts, weekly: checked } }))
                    }
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><ScheduleIcon color="primary" /></ListItemIcon>
                  <ListItemText primary="월간 리포트" secondary="매월 1일 오전 9시, 월간 성과 요약을 슬랙으로 전송" />
                  <Switch
                    size="small"
                    checked={config?.reportAlerts.monthly ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, reportAlerts: { ...c.reportAlerts, monthly: checked } }))
                    }
                  />
                </ListItem>
              </List>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Budget Alerts */}
      {tab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>예산 소진 알림</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              캠페인 일일 예산 소진율이 임계값을 초과하면 슬랙으로 알림을 보냅니다.
            </Typography>
            {isLoading ? <LoadingSpinner /> : (
              <List disablePadding>
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><AccountBalanceWalletIcon color="warning" /></ListItemIcon>
                  <ListItemText primary="70% 소진 경고" secondary="일일 예산의 70% 소진 시 슬랙 알림" />
                  <Switch
                    size="small"
                    checked={config?.budgetAlerts.spend70 ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, budgetAlerts: { ...c.budgetAlerts, spend70: checked } }))
                    }
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><AccountBalanceWalletIcon color="error" /></ListItemIcon>
                  <ListItemText primary="90% 소진 긴급" secondary="일일 예산의 90% 소진 시 긴급 슬랙 알림" />
                  <Switch
                    size="small"
                    checked={config?.budgetAlerts.spend90 ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, budgetAlerts: { ...c.budgetAlerts, spend90: checked } }))
                    }
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><AccountBalanceWalletIcon color="error" /></ListItemIcon>
                  <ListItemText primary="예산 초과 알림" secondary="일일 예산 100% 초과 시 슬랙 알림" />
                  <Switch
                    size="small"
                    checked={config?.budgetAlerts.spend100 ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, budgetAlerts: { ...c.budgetAlerts, spend100: checked } }))
                    }
                  />
                </ListItem>
              </List>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Performance Anomaly */}
      {tab === 3 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>성과 이상 감지</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              주요 지표가 급격히 변동하면 슬랙으로 알림을 보냅니다.
            </Typography>
            {isLoading ? <LoadingSpinner /> : (
              <List disablePadding>
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><TrendingDownIcon color="error" /></ListItemIcon>
                  <ListItemText primary="ROAS 급락 감지" secondary="전일 대비 ROAS가 30% 이상 하락 시 슬랙 알림" />
                  <Switch
                    size="small"
                    checked={config?.performanceAlerts.roasDrop30 ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, performanceAlerts: { ...c.performanceAlerts, roasDrop30: checked } }))
                    }
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><TrendingDownIcon color="error" /></ListItemIcon>
                  <ListItemText primary="CTR 급락 감지" secondary="전일 대비 CTR이 50% 이상 하락 시 슬랙 알림" />
                  <Switch
                    size="small"
                    checked={config?.performanceAlerts.ctrDrop50 ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, performanceAlerts: { ...c.performanceAlerts, ctrDrop50: checked } }))
                    }
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><WarningAmberIcon color="warning" /></ListItemIcon>
                  <ListItemText primary="CPC 급등 감지" secondary="전일 대비 CPC가 50% 이상 상승 시 슬랙 알림" />
                  <Switch
                    size="small"
                    checked={config?.performanceAlerts.cpcSpike50 ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, performanceAlerts: { ...c.performanceAlerts, cpcSpike50: checked } }))
                    }
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon><WarningAmberIcon color="warning" /></ListItemIcon>
                  <ListItemText primary="노출수 급감 감지" secondary="전일 대비 노출수가 70% 이상 하락 시 슬랙 알림" />
                  <Switch
                    size="small"
                    checked={config?.performanceAlerts.impressionsDrop70 ?? false}
                    onChange={(_, checked) =>
                      updateConfig((c) => ({ ...c, performanceAlerts: { ...c.performanceAlerts, impressionsDrop70: checked } }))
                    }
                  />
                </ListItem>
              </List>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tab 4: History */}
      {tab === 4 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>최근 알림 내역</Typography>
            {historyQuery.isLoading ? (
              <LoadingSpinner />
            ) : history.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                알림 내역이 없습니다.
              </Typography>
            ) : (
              <List disablePadding>
                {history.map((item, idx) => (
                  <Box key={item.id}>
                    {idx > 0 && <Divider />}
                    <ListItem sx={{ px: 0 }}>
                      <ListItemIcon>
                        {item.severity === 'critical' ? (
                          <TrendingDownIcon color="error" />
                        ) : item.severity === 'warning' ? (
                          <AccountBalanceWalletIcon color="warning" />
                        ) : (
                          <NotificationsIcon color="primary" />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={item.title}
                        secondary={item.description}
                      />
                      <Chip
                        label={dayjs(item.triggeredAt).fromNow()}
                        size="small"
                        variant="outlined"
                      />
                    </ListItem>
                  </Box>
                ))}
              </List>
            )}
          </CardContent>
        </Card>
      )}
    </Box>
  )
}

function LoadingSpinner() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
      <CircularProgress size={24} />
    </Box>
  )
}
