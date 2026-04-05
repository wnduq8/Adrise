import { createFileRoute } from '@tanstack/react-router'
import { Box, Button, Card, Typography, TextField, Alert } from '@mui/material'
import { useAuth } from '../auth/AuthContext'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email('올바른 이메일 형식을 입력하세요'),
  password: z.string().min(1, '비밀번호를 입력하세요'),
})

type LoginForm = z.infer<typeof loginSchema>

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      window.location.href = '/dashboard'
    }
  }, [isLoading, isAuthenticated])

  async function onSubmit(data: LoginForm) {
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await res.json() as { success?: boolean; redirectTo?: string; error?: string }

      if (!res.ok || !result.success) {
        setError(result.error ?? '로그인에 실패했습니다')
        return
      }

      window.location.href = result.redirectTo ?? '/dashboard'
    } catch {
      setError('서버에 연결할 수 없습니다')
    } finally {
      setSubmitting(false)
    }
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
        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{ p: 4 }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              color: 'primary.main',
              letterSpacing: -0.5,
              mb: 0.5,
              fontSize: '1.5rem',
              textAlign: 'center',
            }}
          >
            Adrise
          </Typography>
          <Typography
            sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 3, textAlign: 'center' }}
          >
            Meta 광고 성과를 한눈에 관리하세요
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2, fontSize: '0.8125rem' }}>
              {error}
            </Alert>
          )}

          <TextField
            {...register('email')}
            label="이메일"
            type="email"
            fullWidth
            size="small"
            error={!!errors.email}
            helperText={errors.email?.message}
            sx={{ mb: 2 }}
          />

          <TextField
            {...register('password')}
            label="비밀번호"
            type="password"
            fullWidth
            size="small"
            error={!!errors.password}
            helperText={errors.password?.message}
            sx={{ mb: 3 }}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            disabled={submitting}
            sx={{ py: 1.25, fontSize: '0.8125rem' }}
          >
            {submitting ? '로그인 중...' : '로그인'}
          </Button>

          <Typography
            sx={{
              display: 'block',
              mt: 2,
              fontSize: '0.6875rem',
              color: 'text.secondary',
              textAlign: 'center',
            }}
          >
            비밀번호를 잊으셨나요? 관리자에게 문의하세요.
          </Typography>
        </Box>
      </Card>
    </Box>
  )
}
