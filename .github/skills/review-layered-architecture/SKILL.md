---
name: review-layered-architecture
description: "Use when reviewing backend code for controller, service, repository separation of concerns."
---

# Review Layered Architecture Skill

Review the backend for these rules:

- Controllers call services only.
- Services call repositories only for persistence.
- Repositories do not contain business logic.
- Express request and response types stay out of services and repositories.
- Validation happens at external boundaries.
- Errors flow through centralized middleware.
- Folder structure remains modular and predictable.

Report findings by severity with file references and concise remediation notes.