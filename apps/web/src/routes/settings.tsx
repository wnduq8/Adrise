import { createFileRoute } from '@tanstack/react-router'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

const accounts = [
  { id: '906987379684182', name: '[통합] 마케팅팀 광고계정', currency: 'KRW', status: 1, isActive: false },
  { id: '1462607070849777', name: '[음료] 클룹 애사비 광고계정', currency: 'KRW', status: 1, isActive: true },
  { id: '2275636965925310', name: '[통합] 랩노쉬 광고 계정', currency: 'KRW', status: 1, isActive: false },
  { id: '1723779808065856', name: '[통합] 신제품(에잇템) 광고계정', currency: 'KRW', status: 1, isActive: false },
]

function SettingsPage() {
  return (
    <Box>
      <Typography variant="h5" sx={{ mb: 2 }}>광고계정 관리</Typography>
      <Typography variant="body2" sx={{ mb: 3 }}>
        수집할 광고계정을 활성화하세요. 활성화된 계정만 데이터가 수집됩니다.
      </Typography>

      <Card>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>계정명</TableCell>
                <TableCell>계정 ID</TableCell>
                <TableCell>통화</TableCell>
                <TableCell>상태</TableCell>
                <TableCell align="center">수집</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {accounts.map((acc) => (
                <TableRow key={acc.id}>
                  <TableCell>
                    <Typography variant="body1" fontWeight={500}>{acc.name}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>{acc.id}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={acc.currency} size="small" />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={acc.status === 1 ? 'ACTIVE' : 'DISABLED'}
                      size="small"
                      color={acc.status === 1 ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Switch checked={acc.isActive} size="small" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  )
}
