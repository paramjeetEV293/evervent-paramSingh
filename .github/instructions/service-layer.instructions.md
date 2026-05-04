---
applyTo: "backend/src/services/**/*.ts"
description: "Use when editing backend services to keep business logic isolated from HTTP and persistence details."
---

- Services may call repositories only for persistence.
- Services must not import Express request or response types.
- Services own business validation, status handling, duplicate checks, and orchestration.
- Services return typed domain data or DTOs, not HTTP responses.
- Keep business functions small and testable.