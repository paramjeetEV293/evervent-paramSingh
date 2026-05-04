---
applyTo: "backend/tests/**/*.ts"
description: "Use when writing tests for backend layers and architecture boundaries."
---

- Test services with mocked repositories.
- Test controllers with mocked services.
- Do not use a real database for unit tests.
- Cover duplicate subscription and status behavior once those rules exist.
- Keep tests focused on one behavior per case.