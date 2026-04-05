# Constraints — @adrise/core-greeting

- Must remain framework-agnostic (no React, no Hono, no tRPC imports).
- Must not depend on any Cloudflare runtime APIs.
- All validation schemas must use Zod.
- No side effects in domain functions.
