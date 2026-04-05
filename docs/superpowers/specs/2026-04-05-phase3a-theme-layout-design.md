# Phase 3a: 테마 + 레이아웃 리뉴얼 설계

> **작성일**: 2026-04-05
> **범위**: Premium Dark 테마 시스템 + 60px 아이콘 사이드바
> **전제**: 라이트/다크 토글 유지, 디폴트 다크

---

## 1. 색상 팔레트

### 다크 모드 (Primary)

```
Background default: #0B0F19 (딥 네이비)
Background paper:   #111827 (다크 그레이)
Primary:            #22D3EE (시안)
Primary light:      #67E8F9
Primary dark:       #0891B2
Secondary:          #A78BFA (퍼플)
Success:            #10B981 (에메랄드)
Error:              #EF4444
Warning:            #F59E0B
Text primary:       #F1F5F9
Text secondary:     #94A3B8
Divider:            rgba(255,255,255,0.08)
```

### 라이트 모드

```
Background default: #F5F7FA (유지)
Background paper:   #FFFFFF (유지)
Primary:            #0891B2 (다크 시안)
Primary light:      #22D3EE
Primary dark:       #0E7490
Secondary:          #7C3AED (유지)
Success:            #16A34A
Error:              #DC2626
Warning:            #D97706
Text primary:       #0F172A (유지)
Text secondary:     #64748B (유지)
Divider:            #E2E8F0
```

### 핵심 변경 요약

- Primary: `#2563EB` (블루) → `#22D3EE` (시안) — 프리미엄 다크 대시보드 시그니처
- Background: `#0F1117` → `#0B0F19` — 더 깊은 네이비
- Card border: `#2A2D3A` → `rgba(255,255,255,0.08)` — 미묘한 유리 느낌

---

## 2. 사이드바 → 60px 아이콘바

### 동작

- **기본 상태**: 60px 폭, 아이콘만 표시
- **호버 확장**: 마우스 호버 시 200px로 확장 (transition 0.2s ease)
- **로고**: 축소 시 "A" 아이콘 / 확장 시 "Adrise" 텍스트
- **모바일**: 기존 드로어 유지 (하단 탭 바는 Phase 3b 이후)
- **수동 토글 제거**: 호버 기반으로 통일

### 상수 변경

```typescript
const DRAWER_WIDTH = 60        // 기존 DRAWER_EXPANDED(200) 제거
const DRAWER_HOVER_WIDTH = 200 // 호버 시 확장
const APPBAR_HEIGHT = 48       // 유지
```

### 구현 방식

```typescript
const [hovered, setHovered] = useState(false)
const drawerWidth = hovered ? DRAWER_HOVER_WIDTH : DRAWER_WIDTH

// Drawer에 onMouseEnter/onMouseLeave
<Drawer
  onMouseEnter={() => setHovered(true)}
  onMouseLeave={() => setHovered(false)}
  sx={{ width: drawerWidth, transition: 'width 0.2s ease' }}
>
```

기존 `expanded` state + 토글 버튼 제거 → `hovered` state로 교체.

---

## 3. 컴포넌트 스타일 업데이트

### MuiCard
```
border-radius: 12px (기존 8px)
border: 1px solid rgba(255,255,255,0.08) (다크)
border: 1px solid #E2E8F0 (라이트)
```

### MuiButton
```
border-radius: 8px (유지)
primary contained: 시안 그라데이션 배경 (linear-gradient)
```

### MuiListItemButton (사이드바)
```
selected: 시안 기반 배경
  다크: rgba(34,211,238,0.12)
  라이트: rgba(8,145,178,0.08)
color: primary.main (시안)
```

### MuiTableCell
```
head 배경:
  다크: #0D1321
  라이트: #F8FAFC (유지)
```

### MuiToggleButton
```
selected 배경: primary.main (시안)
```

### MuiAppBar
```
배경: paper 색상 (유지)
하단 border: divider (유지)
```

---

## 4. 디폴트 다크 모드

### ThemeContext.tsx 변경

초기 state: `'light'` → `'dark'`

```typescript
// 변경 전
const [mode, setModeState] = useState<ThemeMode>('light')

// 변경 후
const [mode, setModeState] = useState<ThemeMode>('dark')
```

localStorage에 저장된 값이 있으면 그것을 사용 (기존 로직 유지). 없을 때만 'dark'가 기본값.

---

## 5. 수정 파일

| 파일 | 변경 |
|------|------|
| `apps/web/src/theme/index.ts` | 전면 재설계: 팔레트 교체, 컴포넌트 오버라이드 업데이트 |
| `apps/web/src/theme/ThemeContext.tsx` | 디폴트 모드 `'light'` → `'dark'` |
| `apps/web/src/index.css` | body 기본 배경 `#0B0F19` |
| `apps/web/src/components/layout/DashboardLayout.tsx` | 60px 아이콘바 + 호버 확장, 수동 토글 제거 |
