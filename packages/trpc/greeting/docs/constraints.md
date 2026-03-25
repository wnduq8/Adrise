# Constraints — @egnis/trpc-greeting

- Procedures must be thin — delegate logic to `@egnis/core-greeting`.
- Use shared Zod schemas from core for input validation.
- Must not contain business rules or domain logic.
