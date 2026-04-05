# Phase 3b: KPI 카드 + 차트 테마 설계

> **작성일**: 2026-04-05
> **범위**: KpiCard 리디자인 + EChartWrapper 차트 테마 업데이트
> **전제**: Phase 3a 완료 (시안 Primary #22D3EE, 딥 네이비 배경 #0B0F19)

---

## 1. KPI 카드 리디자인

### 변경 사항

| 항목 | 현재 | 변경 |
|------|------|------|
| Value 폰트 | `1.25rem`, 700 | `1.5rem`, 700 |
| Label 폰트 | `0.6875rem` | `0.75rem` |
| Change 표시 | 화살표 아이콘 + `5.2%` | `▲ 5.2% vs 전주` 텍스트 |
| 카드 높이 | max 96/110px | max 120px |
| Sparkline 높이 | 28px | 32px |
| Sparkline 기본 색상 | `#2563EB` (구 블루) | `#22D3EE` (시안) |
| Change 성공 색상 | `#22C55E` | `#10B981` (새 Success) |

### props 변경 없음

기존 `KpiCardProps` interface 유지. 내부 스타일만 변경이므로 대시보드 사용부 수정 불필요.

---

## 2. EChartWrapper 차트 테마

### 차트 컬러 팔레트

다크:
```
#22D3EE (시안), #A78BFA (퍼플), #10B981 (에메랄드),
#F59E0B (앰버), #F87171 (로즈), #38BDF8 (스카이),
#FB923C (오렌지), #818CF8 (인디고)
```

라이트:
```
#0891B2 (시안), #7C3AED (퍼플), #16A34A (그린),
#D97706 (앰버), #DC2626 (레드), #0284C7 (스카이),
#EA580C (오렌지), #4F46E5 (인디고)
```

### 축/그리드 색상 업데이트

다크: axis `#334155`, label `#94A3B8`, split `#1E293B`, text `#CBD5E1`
라이트: axis `#E2E8F0`, label `#64748B`, split `#F1F5F9`, text `#334155`

### themedOption에 color 팔레트 주입

`useMemo` 내에서 `option.color`가 없을 때 기본 팔레트를 주입.

---

## 3. 수정 파일

| 파일 | 변경 |
|------|------|
| `apps/web/src/components/common/KpiCard.tsx` | 폰트 크기, change 표시, 색상 |
| `apps/web/src/components/charts/EChartWrapper.tsx` | 차트 컬러 팔레트, 축/그리드 색상 |
