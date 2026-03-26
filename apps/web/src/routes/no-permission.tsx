import { createFileRoute } from '@tanstack/react-router'
import { Box, Button, Card, Typography } from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import { useAuth } from '../auth/AuthContext'

export const Route = createFileRoute('/no-permission')({
  component: NoPermissionPage,
})

function NoPermissionPage() {
  const { user, logout } = useAuth()

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: 2,
      }}
    >
      <Card sx={{ maxWidth: 420, width: '100%' }}>
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography
            sx={{
              fontWeight: 800,
              color: 'primary.main',
              letterSpacing: -0.5,
              mb: 2,
              fontSize: '1.25rem',
            }}
          >
            Egnis Ads
          </Typography>

          <Typography
            sx={{ fontSize: '1rem', fontWeight: 600, color: 'text.primary', mb: 1 }}
          >
            접근 권한이 없습니다
          </Typography>

          <Typography
            sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 0.5 }}
          >
            {user?.email ?? ''}
          </Typography>

          <Typography
            sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 3 }}
          >
            광고 계정 접근 권한이 할당되지 않았습니다.
            <br />
            관리자에게 권한을 요청해주세요.
          </Typography>

          <Button
            variant="outlined"
            startIcon={<LogoutIcon />}
            onClick={logout}
            sx={{ fontSize: '0.8125rem' }}
          >
            로그아웃
          </Button>
        </Box>
      </Card>
    </Box>
  )
}
