# Phase 6: 90일 Breakdowns 정리 설계

> **작성일**: 2026-04-05
> **범위**: 90일 이전 breakdowns 자동 삭제 크론 + 고객 고지 UI

---

## 1. 크론 구현

- **스케줄**: `10 15 * * *` (KST 00:10, today_spend 리셋 5분 후)
- **동작**: `daily_insights_breakdowns`에서 `date_start < 90일 전` 행 DELETE
- **대상**: breakdowns만 (daily_insights는 전체 보존)
- **로깅**: 삭제 건수 콘솔 로그 + Slack 알림

## 2. 수정 파일

| 파일 | 변경 |
|------|------|
| `apps/collector/src/index.ts` | switch case 추가 |
| `apps/collector/wrangler.jsonc` | crons에 `"10 15 * * *"` 추가 |

## 3. 고객 고지

대시보드 breakdowns 관련 페이지(analytics 등)에 **안내 배너** 표시:

> "인구통계/플랫폼/지역 상세 분석 데이터는 최근 90일까지 제공됩니다."

- 위치: breakdowns 차트 영역 상단 또는 하단에 작은 안내 문구
- 스타일: `caption` 크기 텍스트 + `text.secondary` 색상
- 상시 표시 (닫기 없음, 정책 안내이므로)
