import { useState } from 'react'
import { ShareButton } from '../common/ShareButton'
import { calcCvr, calcCpa, fmtPct } from '@adrise/core-meta-ads'
import { krwCompact } from '@adrise/core-formatting'
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material'

/** Row data for the creative performance table */
export interface CreativeTableRow {
  id: string
  name: string
  type: 'video' | 'image'
  thumbnailUrl: string
  adsetName: string
  campaignName: string
  ctr: number
  impressions: number
  linkClicks: number
  spend: number
  cpm: number
  cpc: number
  roas: number
  conversions?: number
}

type SortableColumn = 'ctr' | 'cvr' | 'impressions' | 'linkClicks' | 'spend' | 'cpm' | 'cpc' | 'cpa' | 'roas'
type SortOrder = 'asc' | 'desc'

interface CreativeTableProps {
  /** Table row data */
  rows: CreativeTableRow[]
  /** Fires when a row is clicked (e.g. to open detail panel) */
  onRowClick?: (id: string) => void
}

/** Table column definitions */
const COLUMNS: {
  id: string
  label: string
  sortable: boolean
  align: 'left' | 'right' | 'center'
  width?: number | string
}[] = [
  { id: 'name', label: '광고 소재', sortable: false, align: 'left', width: 200 },
  { id: 'adsetName', label: '광고세트', sortable: false, align: 'left', width: 120 },
  { id: 'campaignName', label: '캠페인', sortable: false, align: 'left', width: 140 },
  { id: 'ctr', label: 'CTR', sortable: true, align: 'right', width: 70 },
  { id: 'impressions', label: '노출', sortable: true, align: 'right', width: 80 },
  { id: 'linkClicks', label: '링크클릭', sortable: true, align: 'right', width: 80 },
  { id: 'spend', label: '지출', sortable: true, align: 'right', width: 90 },
  { id: 'cpm', label: 'CPM', sortable: true, align: 'right', width: 80 },
  { id: 'cpc', label: 'CPC', sortable: true, align: 'right', width: 80 },
  { id: 'cvr', label: 'CVR', sortable: true, align: 'right', width: 70 },
  { id: 'cpa', label: 'CPA', sortable: true, align: 'right', width: 80 },
  { id: 'roas', label: 'ROAS', sortable: true, align: 'right', width: 70 },
  { id: 'share', label: '', sortable: false, align: 'center', width: 40 },
]

/**
 * Full creative performance table with sorting and pagination.
 * Compact 36px rows, sortable metric columns, right-aligned numbers.
 * Clicking a row triggers the side panel.
 *
 * @see docs/constraints.md for design-token decisions.
 */
export function CreativeTable({ rows, onRowClick }: CreativeTableProps) {
  const [sortBy, setSortBy] = useState<SortableColumn>('ctr')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(10)

  function handleSort(col: SortableColumn) {
    if (sortBy === col) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(col)
      setSortOrder('desc')
    }
  }

  const getVal = (row: CreativeTableRow, key: SortableColumn): number => {
    if (key === 'cvr') return calcCvr(row.conversions ?? 0, row.linkClicks)
    if (key === 'cpa') return calcCpa(row.spend, row.conversions ?? 0)
    return (row as any)[key] ?? 0
  }

  const sorted = [...rows].sort((a, b) => {
    const aVal = getVal(a, sortBy)
    const bVal = getVal(b, sortBy)
    return sortOrder === 'desc' ? bVal - aVal : aVal - bVal
  })

  const paginated = sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)

  function formatCell(row: CreativeTableRow, colId: string): React.ReactNode {
    switch (colId) {
      case 'name':
        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Thumbnail */}
            {row.thumbnailUrl ? (
              <Box
                component="img"
                src={row.thumbnailUrl}
                alt={row.name}
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 1,
                  objectFit: 'cover',
                  flexShrink: 0,
                }}
              />
            ) : (
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 1,
                  bgcolor: row.type === 'video' ? '#2563EB' : '#7C3AED',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Typography sx={{ color: '#fff', fontSize: '0.5rem', fontWeight: 700 }}>
                  {row.type === 'video' ? 'V' : 'I'}
                </Typography>
              </Box>
            )}
            <Box sx={{ minWidth: 0, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Typography component="span" sx={{ fontSize: '0.6875rem' }}>
                {row.type === 'video' ? '\uD83C\uDFAC' : '\uD83D\uDCF7'}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.6875rem',
                  fontWeight: 600,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {row.name}
              </Typography>
            </Box>
          </Box>
        )
      case 'adsetName':
        return (
          <Typography
            sx={{
              fontSize: '0.6875rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {row.adsetName}
          </Typography>
        )
      case 'campaignName':
        return (
          <Typography
            sx={{
              fontSize: '0.6875rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {row.campaignName}
          </Typography>
        )
      case 'ctr':
        return `${row.ctr.toFixed(2)}%`
      case 'impressions':
        return row.impressions.toLocaleString('ko-KR')
      case 'linkClicks':
        return row.linkClicks.toLocaleString('ko-KR')
      case 'spend':
        return krwCompact(row.spend)
      case 'cpm':
        return krwCompact(row.cpm)
      case 'cpc':
        return krwCompact(row.cpc)
      case 'cvr':
        return fmtPct(calcCvr(row.conversions ?? 0, row.linkClicks))
      case 'cpa': {
        const cpa = calcCpa(row.spend, row.conversions ?? 0)
        return cpa > 0 ? krwCompact(cpa) : '-'
      }
      case 'roas':
        return (
          <Typography
            component="span"
            sx={{
              fontWeight: 700,
              fontSize: '0.75rem',
              color: row.roas >= 3 ? '#22C55E' : row.roas >= 1 ? 'text.primary' : '#EF4444',
            }}
          >
            {(row.roas * 100).toFixed(0)}
          </Typography>
        )
      case 'share':
        return <ShareButton adId={row.id} />
      default:
        return null
    }
  }

  return (
    <Box>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align}
                  sx={{ width: col.width, whiteSpace: 'nowrap' }}
                >
                  {col.sortable ? (
                    <TableSortLabel
                      active={sortBy === col.id}
                      direction={sortBy === col.id ? sortOrder : 'desc'}
                      onClick={() => handleSort(col.id as SortableColumn)}
                    >
                      {col.label}
                    </TableSortLabel>
                  ) : (
                    col.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {paginated.map((row) => (
              <TableRow
                key={row.id}
                hover
                onClick={() => onRowClick?.(row.id)}
                sx={{
                  cursor: 'pointer',
                  height: 36,
                  '& td': { py: 0.5 },
                }}
              >
                {COLUMNS.map((col) => (
                  <TableCell key={col.id} align={col.align}>
                    {formatCell(row, col.id)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={rows.length}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10))
          setPage(0)
        }}
        rowsPerPageOptions={[10, 20, 50]}
        labelRowsPerPage="페이지당"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}건`}
        sx={{
          '.MuiTablePagination-selectLabel, .MuiTablePagination-displayedRows': {
            fontSize: '0.6875rem',
          },
        }}
      />
    </Box>
  )
}
