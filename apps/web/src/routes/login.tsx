import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  Box,
  Button,
  Card,
  Typography,
  Divider,
} from '@mui/material'
import GoogleIcon from '@mui/icons-material/Google'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()

  function handleGoogleLogin() {
    navigate({ to: '/dashboard' })
  }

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
      <Card sx={{ maxWidth: 380, width: '100%' }}>
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography
            sx={{
              fontWeight: 800,
              color: 'primary.main',
              letterSpacing: -0.5,
              mb: 0.5,
              fontSize: '1.5rem',
            }}
          >
            Egnis
          </Typography>
          <Typography
            sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 3 }}
          >
            Meta 광고 성과를 한눈에 관리하세요
          </Typography>

          <Divider sx={{ mb: 3 }} />

          <Button
            variant="outlined"
            fullWidth
            startIcon={<GoogleIcon sx={{ fontSize: 18 }} />}
            onClick={handleGoogleLogin}
            sx={{
              py: 1.25,
              borderColor: 'divider',
              color: 'text.primary',
              fontSize: '0.8125rem',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'rgba(37, 99, 235, 0.04)',
              },
            }}
          >
            Google로 로그인
          </Button>

          <Typography
            sx={{
              display: 'block',
              mt: 2,
              fontSize: '0.625rem',
              color: 'text.secondary',
            }}
          >
            로그인 시 서비스 이용약관에 동의합니다.
          </Typography>
        </Box>
      </Card>
    </Box>
  )
}
