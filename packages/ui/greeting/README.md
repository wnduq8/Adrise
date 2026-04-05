# @adrise/ui-greeting

Reusable React UI components for the greeting feature.

## Navigation

| Goal               | File                |
| ------------------ | ------------------- |
| Understand purpose | README.md           |
| API reference      | docs/api.md         |
| Constraints        | docs/constraints.md |
| Testing            | docs/testing.md     |

## Overview

Provides `GreetingDisplay` and `GreetingForm` components. Form validation uses shared Zod schemas from `@adrise/core-greeting`.

## Architecture

```
src/
  greeting-display.tsx  - Presentational greeting component
  greeting-form.tsx     - Form with react-hook-form + Zod validation
  index.ts              - Public API exports
```

### Dependencies

- `@adrise/core-greeting` — shared Zod schemas
- `react-hook-form` + `@hookform/resolvers` — form handling
- `dayjs` — date formatting
