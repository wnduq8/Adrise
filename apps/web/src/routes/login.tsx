import { createFileRoute, useNavigate } from '@tanstack/react-router'
import {
  Box,
  Button,
  Card,
  CardContent,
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
    // MVP: skip auth, navigate straight to dashboard
    navigate({ to: '/' })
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
      <Card sx={{ maxWidth: 420, width: '100%' }}>
        <CardContent sx={{ p: 5, textAlign: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: 'primary.main',
              letterSpacing: -0.5,
              mb: 1,
            }}
          >
            Egnis
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', mb: 4 }}
          >
            Meta 광고 성과를 한눈에 관리하세요
          </Typography>

          <Divider sx={{ mb: 4 }} />

          <Button
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<GoogleIcon />}
            onClick={handleGoogleLogin}
            sx={{
              py: 1.5,
              borderColor: 'divider',
              color: 'text.primary',
              '&:hover': {
                borderColor: 'primary.main',
                bgcolor: 'rgba(37, 99, 235, 0.04)',
              },
            }}
          >
            Google로 로그인
          </Button>

          <Typography
            variant="caption"
            sx={{ display: 'block', mt: 3, color: 'text.secondary' }}
          >
            로그인 시 서비스 이용약관에 동의합니다.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
