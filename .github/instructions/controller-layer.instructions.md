---
applyTo: "backend/src/controllers/**/*.ts"
description: "Use when editing backend controllers to preserve thin HTTP-only handlers."
---

- Controllers may call services only.
- Controllers must not call repositories, Prisma, or raw database clients.
- Controllers handle request parsing, validation result handling, and HTTP responses.
- Controllers must not contain business rules.
- Use try/catch or an async handler pattern for predictable error forwarding.
- Return consistent JSON response shapes.