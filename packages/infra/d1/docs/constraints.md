# Constraints — @adrise/infra-d1

## D1 Limitations

- D1 uses SQLite under the hood — no native BOOLEAN or DATETIME types
- Store booleans as `integer({ mode: 'boolean' })`
- Store timestamps as `integer({ mode: 'timestamp' })` or ISO 8601 text
- Foreign keys are always enforced
- Maximum 100 bound parameters per query
- JSON must be stored as TEXT columns

## Financial Data Rules

Per CLAUDE.md decision framework: "ad spend and conversion data must be exact."

- All monetary values must be stored as **integers in microcents** (value × 1,000,000)
- Never use REAL/float for financial data
- Conversion: `$1.23` → `1230000` microcents

## Migration Rules

- Never modify existing migrations — create new ones
- Always test migrations against local D1 before deploying
- Schema changes require `pnpm --filter @adrise/infra-d1 generate`
