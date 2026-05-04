---
applyTo: "backend/src/repositories/**/*.ts"
description: "Use when editing backend repositories to keep data access isolated and reusable."
---

- Repositories own data access only.
- Repositories must not import Express types.
- Repositories must not make business decisions.
- Use Prisma for persistence after Step 2 is implemented.
- Expose typed methods that services can compose.
- Keep query logic reusable and predictable.