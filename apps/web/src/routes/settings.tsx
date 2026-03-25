import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Card,
  TextField,
  Button,
  Divider,
  Switch,
  List,
  ListItem,
  ListItemText,
  FormControlLabel,
} from '@mui/material'
import { ThemeToggle } from '../components/common/ThemeToggle'
import { useThemeMode } from '../theme/ThemeContext'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

const MODE_LABELS = {
  light: '라이트',
  dark: '다크',
  system: '시스템',
} as const

function SettingsPage() {
  const { mode } = useThemeMode()

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 800 }}>
      <Typography variant="h4">설정</Typography>

      {/* Profile */}
      <Card>
        <Box sx={{ p: 2 }}>
          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, mb: 1.5 }}>
            프로필
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <TextField label="이름" defaultValue="Egnis 관리자" fullWidth />
            <TextField label="이메일" defaultValue="admin@egnis.io" fullWidth disabled />
            <TextField label="회사명" defaultValue="Egnis Inc." fullWidth />
            <Button
              variant="contained"
              size="small"
              sx={{ alignSelf: 'flex-start', mt: 0.5 }}
            >
              저장
            </Button>
          </Box>
        </Box>
      </Card>

      {/* Theme settings */}
      <Card>
        <Box sx={{ p: 2 }}>
          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, mb: 1.5 }}>
            테마 설정
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <ThemeToggle />
            <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
              현재: {MODE_LABELS[mode]} 모드
            </Typography>
          </Box>
        </Box>
      </Card>

      {/* Notifications */}
      <Card>
        <Box sx={{ p: 2 }}>
          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, mb: 1 }}>
            알림 설정
          </Typography>
          <List disablePadding dense>
            <NotificationItem
              primary="일일 리포트"
              secondary="매일 아침 전일 성과 요약을 이메일로 발송"
              defaultChecked
            />
            <Divider component="li" />
            <NotificationItem
              primary="예산 소진 알림"
              secondary="일일 예산 90% 소진 시 알림"
              defaultChecked
            />
            <Divider component="li" />
            <NotificationItem
              primary="성과 이상 감지"
              secondary="ROAS 급락 또는 CPA 급등 시 알림"
              defaultChecked
            />
            <Divider component="li" />
            <NotificationItem
              primary="주간 리포트"
              secondary="매주 월요일 주간 요약 발송"
              defaultChecked={false}
            />
          </List>
        </Box>
      </Card>

      {/* Connected accounts */}
      <Card>
        <Box sx={{ p: 2 }}>
          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, mb: 1 }}>
            연결된 계정
          </Typography>
          <List disablePadding dense>
            <ListItem disableGutters sx={{ py: 0.75 }}>
              <ListItemText
                primary="Meta 비즈니스 매니저"
                secondary="Egnis Business Manager (ID: 123456789)"
                primaryTypographyProps={{ fontSize: '0.75rem', fontWeight: 600 }}
                secondaryTypographyProps={{ fontSize: '0.6875rem' }}
              />
              <FormControlLabel
                control={<Switch size="small" defaultChecked disabled />}
                label={
                  <Typography sx={{ fontSize: '0.6875rem', color: '#22C55E' }}>
                    연결됨
                  </Typography>
                }
                sx={{ mr: 0 }}
              />
            </ListItem>
            <Divider component="li" />
            <ListItem disableGutters sx={{ py: 0.75 }}>
              <ListItemText
                primary="Google 계정"
                secondary="admin@egnis.io"
                primaryTypographyProps={{ fontSize: '0.75rem', fontWeight: 600 }}
                secondaryTypographyProps={{ fontSize: '0.6875rem' }}
              />
              <FormControlLabel
                control={<Switch size="small" defaultChecked disabled />}
                label={
                  <Typography sx={{ fontSize: '0.6875rem', color: '#22C55E' }}>
                    연결됨
                  </Typography>
                }
                sx={{ mr: 0 }}
              />
            </ListItem>
          </List>
        </Box>
      </Card>

      {/* API / Integration */}
      <Card>
        <Box sx={{ p: 2 }}>
          <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, mb: 1 }}>
            API 설정
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <TextField
              label="Meta Access Token"
              defaultValue="EAAxxxxxxxxxxxxxxxxx..."
              fullWidth
              type="password"
            />
            <TextField
              label="Pixel ID"
              defaultValue="1234567890123456"
              fullWidth
            />
            <Button
              variant="contained"
              size="small"
              sx={{ alignSelf: 'flex-start', mt: 0.5 }}
            >
              저장
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  )
}

function NotificationItem({
  primary,
  secondary,
  defaultChecked,
}: {
  primary: string
  secondary: string
  defaultChecked: boolean
}) {
  return (
    <ListItem disableGutters sx={{ py: 0.75 }}>
      <ListItemText
        primary={primary}
        secondary={secondary}
        primaryTypographyProps={{ fontSize: '0.75rem', fontWeight: 600 }}
        secondaryTypographyProps={{ fontSize: '0.6875rem' }}
      />
      <Switch size="small" defaultChecked={defaultChecked} />
    </ListItem>
  )
}
