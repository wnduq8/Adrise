import { useState } from 'react'
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  Chip,
} from '@mui/material'
import ScheduleIcon from '@mui/icons-material/Schedule'
import CloseIcon from '@mui/icons-material/Close'

interface ScheduleItem {
  category: string
  name: string
  cycle: string
  time: string
  source: string
  description: string
}

const SCHEDULE_DATA: ScheduleItem[] = [
  {
    category: '광고 객체',
    name: '계정·캠페인·광고세트·광고·소재·영상',
    cycle: '1일 1회',
    time: '06:00',
    source: 'Meta Marketing API',
    description: '광고 계정 구조와 메타데이터를 동기화합니다.',
  },
  {
    category: '일별 성과',
    name: '노출·클릭·지출·전환·ROAS 등',
    cycle: '1일 1회',
    time: '06:00',
    source: 'Meta Insights API',
    description: 'D-5~D-1 범위의 일별 성과를 수집합니다. 어트리뷰션 보정을 위해 최근 5일을 매일 재수집합니다.',
  },
  {
    category: '분석 데이터',
    name: '연령·성별·플랫폼·지면·국가 분석',
    cycle: '1일 1회',
    time: '06:00',
    source: 'Meta Insights API',
    description: '일별 성과의 인구통계/플랫폼/지면/지역 브레이크다운을 수집합니다.',
  },
  {
    category: '실시간 성과',
    name: '오늘 광고별 노출·클릭·지출 등',
    cycle: '30분',
    time: '매 정시·30분',
    source: 'Meta Insights API',
    description: '오늘 날짜의 광고(ad) 레벨 핵심 지표를 실시간으로 수집합니다.',
  },
  {
    category: '금일 지출',
    name: '캠페인별 오늘 지출·예산·소진율',
    cycle: '15분',
    time: '매 정시·15분·30분·45분',
    source: 'Meta Insights API',
    description: '캠페인 레벨의 오늘 지출 현황을 실시간으로 수집합니다. 예산 소진율 알림에 사용됩니다.',
  },
  {
    category: '일일 리포트',
    name: 'Slack 일일/주간 리포트',
    cycle: '1일 1회',
    time: '09:00',
    source: '내부 집계',
    description: '전일 성과 요약을 Slack으로 발송합니다. 월요일에는 주간 리포트도 함께 발송됩니다.',
  },
  {
    category: '성과 알림',
    name: 'ROAS 하락·CTR 하락·CPC 급등 등',
    cycle: '1시간',
    time: '매 정시',
    source: '내부 집계',
    description: '전일 대비 성과 이상 감지 시 Slack 알림을 발송합니다.',
  },
  {
    category: '예산 알림',
    name: '예산 소진율 70%·90%·100% 경고',
    cycle: '15분',
    time: '금일 지출 수집 직후',
    source: '내부 집계',
    description: '캠페인별 일일 예산 대비 소진율을 확인하고 임계치 초과 시 Slack 알림을 발송합니다.',
  },
  {
    category: '금일 지출 초기화',
    name: '전일 금일 지출 데이터 리셋',
    cycle: '1일 1회',
    time: '00:05',
    source: '내부 처리',
    description: '매일 자정에 금일 지출(today_spend) 데이터를 초기화합니다.',
  },
  {
    category: '경쟁사 광고',
    name: '경쟁 브랜드 광고 소재 수집',
    cycle: '1일 1회',
    time: '06:00',
    source: 'Apify (Meta Ad Library)',
    description: '등록된 경쟁 브랜드의 광고 소재를 Meta Ad Library에서 수집합니다.',
  },
  {
    category: '미디어 캐싱',
    name: '영상·이미지 R2 캐싱',
    cycle: '1일 1회',
    time: '06:00 (수집 완료 후)',
    source: 'Meta CDN → R2',
    description: 'Meta CDN URL 만료에 대비하여 영상/이미지를 R2에 캐싱합니다.',
  },
]

function getCycleColor(cycle: string): 'error' | 'warning' | 'info' | 'success' | 'default' {
  if (cycle.includes('15분')) return 'error'
  if (cycle.includes('30분')) return 'warning'
  if (cycle.includes('1시간')) return 'info'
  return 'default'
}

/**
 * 데이터 수집 스케줄 안내 모달.
 * AppBar에 시계 아이콘으로 노출, 클릭 시 전체 수집 항목과 주기를 표시한다.
 */
export function DataScheduleButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Tooltip title="데이터 수집 주기" arrow>
        <IconButton size="small" onClick={() => setOpen(true)} sx={{ color: 'text.secondary' }}>
          <ScheduleIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Tooltip>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2 } }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 0.5 }}>
          <Box>
            <Typography sx={{ fontSize: '0.9375rem', fontWeight: 700 }}>
              데이터 수집 스케줄
            </Typography>
            <Typography sx={{ fontSize: '0.6875rem', color: 'text.secondary', mt: 0.25 }}>
              모든 시간은 한국 시간(KST) 기준입니다
            </Typography>
          </Box>
          <IconButton size="small" onClick={() => setOpen(false)}>
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.6875rem' }}>구분</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.6875rem' }}>수집 항목</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.6875rem' }}>주기</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.6875rem' }}>실행 시각</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.6875rem' }}>설명</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {SCHEDULE_DATA.map((item, idx) => (
                  <TableRow key={idx} hover>
                    <TableCell sx={{ fontSize: '0.6875rem', whiteSpace: 'nowrap' }}>
                      {item.category}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.6875rem' }}>
                      {item.name}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Chip
                        label={item.cycle}
                        size="small"
                        color={getCycleColor(item.cycle)}
                        variant="outlined"
                        sx={{ fontSize: '0.625rem', height: 22 }}
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.6875rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {item.time}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.625rem', color: 'text.secondary', maxWidth: 280 }}>
                      {item.description}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ mt: 2, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
            <Typography sx={{ fontSize: '0.6875rem', fontWeight: 600, mb: 0.5 }}>
              참고사항
            </Typography>
            <Typography sx={{ fontSize: '0.625rem', color: 'text.secondary', lineHeight: 1.8 }}>
              - 대시보드의 KPI·차트·소재 성과는 <strong>일별 성과</strong> 데이터 기준입니다 (전일까지 확정).
              <br />
              - 예산 페이지의 금일 지출·소진율은 <strong>금일 지출</strong> 데이터 기준입니다 (15분 주기 실시간).
              <br />
              - 일별 성과는 Meta의 어트리뷰션 보정(최대 7일)을 반영하기 위해 최근 5일치를 매일 재수집합니다.
              <br />
              - 신규 광고 계정 추가 시 최근 30일 데이터를 일괄 수집(백필)합니다.
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  )
}
