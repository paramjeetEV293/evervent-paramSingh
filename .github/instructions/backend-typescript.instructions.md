---
applyTo: "backend/src/**/*.ts"
description: "Use when editing backend TypeScript files for strict typing, modularity, and runtime boundaries."
---

- Use strict TypeScript and avoid `any`.
- Prefer named exports for reusable backend modules.
- Keep imports type-only when values are not needed at runtime.
- Use zod for validating external data.
- Do not access `process.env` outside `backend/src/config`.
- Do not introduce database code before the Prisma step.
- Keep files focused on one clear responsibility.