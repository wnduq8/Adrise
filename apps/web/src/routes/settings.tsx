import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Divider,
  Switch,
  FormControlLabel,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        설정
      </Typography>

      <Grid container spacing={3}>
        {/* Profile */}
        <Grid xs={12} md={6}>
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                프로필
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="이름"
                  defaultValue="Egnis 관리자"
                  size="small"
                  fullWidth
                />
                <TextField
                  label="이메일"
                  defaultValue="admin@egnis.io"
                  size="small"
                  fullWidth
                  disabled
                />
                <TextField
                  label="회사명"
                  defaultValue="Egnis Inc."
                  size="small"
                  fullWidth
                />
                <Button variant="contained" disableElevation sx={{ alignSelf: 'flex-start' }}>
                  저장
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Notifications */}
        <Grid xs={12} md={6}>
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                알림 설정
              </Typography>
              <List disablePadding>
                <ListItem disableGutters>
                  <ListItemText
                    primary="일일 리포트"
                    secondary="매일 아침 전일 성과 요약을 이메일로 발송"
                  />
                  <Switch defaultChecked />
                </ListItem>
                <Divider />
                <ListItem disableGutters>
                  <ListItemText
                    primary="예산 소진 알림"
                    secondary="일일 예산 90% 소진 시 알림"
                  />
                  <Switch defaultChecked />
                </ListItem>
                <Divider />
                <ListItem disableGutters>
                  <ListItemText
                    primary="성과 이상 감지"
                    secondary="ROAS 급락 또는 CPA 급등 시 알림"
                  />
                  <Switch defaultChecked />
                </ListItem>
                <Divider />
                <ListItem disableGutters>
                  <ListItemText
                    primary="주간 리포트"
                    secondary="매주 월요일 주간 요약 발송"
                  />
                  <Switch />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Connected accounts */}
        <Grid xs={12}>
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                연결된 계정
              </Typography>
              <List disablePadding>
                <ListItem disableGutters>
                  <ListItemText
                    primary="Meta 비즈니스 매니저"
                    secondary="Egnis Business Manager (ID: 123456789)"
                  />
                  <FormControlLabel
                    control={<Switch defaultChecked disabled />}
                    label="연결됨"
                  />
                </ListItem>
                <Divider />
                <ListItem disableGutters>
                  <ListItemText
                    primary="Google 계정"
                    secondary="admin@egnis.io"
                  />
                  <FormControlLabel
                    control={<Switch defaultChecked disabled />}
                    label="연결됨"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
