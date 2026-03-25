import { createFileRoute } from '@tanstack/react-router'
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
  Divider,
} from '@mui/material'
import { useState } from 'react'
import EmailIcon from '@mui/icons-material/Email'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'
import TrendingDownIcon from '@mui/icons-material/TrendingDown'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import ScheduleIcon from '@mui/icons-material/Schedule'

export const Route = createFileRoute('/alerts')({
  component: AlertsPage,
})

function AlertsPage() {
  const [tab, setTab] = useState(0)

  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>알림 설정</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="리포트 알림" />
        <Tab label="예산 소진 알림" />
        <Tab label="성과 이상 감지" />
        <Tab label="알림 내역" />
      </Tabs>

      {tab === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>자동 리포트 알림</Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
              설정한 주기에 따라 이메일로 리포트가 발송됩니다.
            </Typography>
            <List disablePadding>
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><ScheduleIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="일일 리포트"
                  secondary="매일 오전 9시, 전일 대비 성과 요약"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><ScheduleIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="주간 리포트"
                  secondary="매주 월요일 오전 9시, 주간 성과 요약"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><EmailIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="월간 리포트"
                  secondary="매월 1일 오전 9시, 월간 성과 요약"
                />
                <Switch size="small" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      )}

      {tab === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>예산 소진 알림</Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
              캠페인 일일 예산 소진율이 임계값을 초과하면 알림을 보냅니다.
            </Typography>
            <List disablePadding>
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><AccountBalanceWalletIcon color="warning" /></ListItemIcon>
                <ListItemText
                  primary="70% 소진 경고"
                  secondary="일일 예산의 70% 소진 시 알림"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><AccountBalanceWalletIcon color="error" /></ListItemIcon>
                <ListItemText
                  primary="90% 소진 긴급"
                  secondary="일일 예산의 90% 소진 시 긴급 알림"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><AccountBalanceWalletIcon color="error" /></ListItemIcon>
                <ListItemText
                  primary="예산 초과 알림"
                  secondary="일일 예산 100% 초과 시 알림"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      )}

      {tab === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>성과 이상 감지</Typography>
            <Typography variant="body2" sx={{ mb: 3 }}>
              주요 지표가 급격히 변동하면 자동으로 알림을 보냅니다.
            </Typography>
            <List disablePadding>
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><TrendingDownIcon color="error" /></ListItemIcon>
                <ListItemText
                  primary="ROAS 급락 감지"
                  secondary="전일 대비 ROAS가 30% 이상 하락 시 알림"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><TrendingDownIcon color="error" /></ListItemIcon>
                <ListItemText
                  primary="CTR 급락 감지"
                  secondary="전일 대비 CTR이 50% 이상 하락 시 알림"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><WarningAmberIcon color="warning" /></ListItemIcon>
                <ListItemText
                  primary="CPC 급등 감지"
                  secondary="전일 대비 CPC가 50% 이상 상승 시 알림"
                />
                <Switch defaultChecked size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><WarningAmberIcon color="warning" /></ListItemIcon>
                <ListItemText
                  primary="노출수 급감 감지"
                  secondary="전일 대비 노출수가 70% 이상 하락 시 알림"
                />
                <Switch size="small" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      )}

      {tab === 3 && (
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>최근 알림 내역</Typography>
            <List disablePadding>
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><AccountBalanceWalletIcon color="warning" /></ListItemIcon>
                <ListItemText
                  primary="[통합] 마케팅팀 - 봄 시즌 프로모션"
                  secondary="일일 예산 70% 소진 (₩350,000 / ₩500,000)"
                />
                <Chip label="2시간 전" size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><TrendingDownIcon color="error" /></ListItemIcon>
                <ListItemText
                  primary="[음료] 애사비소다 - ROAS 급락"
                  secondary="ROAS 3.2x → 1.8x (-43.7%)"
                />
                <Chip label="5시간 전" size="small" />
              </ListItem>
              <Divider />
              <ListItem sx={{ px: 0 }}>
                <ListItemIcon><EmailIcon color="primary" /></ListItemIcon>
                <ListItemText
                  primary="일일 리포트 발송 완료"
                  secondary="2026-03-24 성과 요약 리포트가 이메일로 발송되었습니다."
                />
                <Chip label="어제" size="small" />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}
