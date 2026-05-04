---
name: add-subscription-step
description: "Use when implementing the next numbered development step for the Enterprise Subscription Management System."
---

# Add Subscription Step Skill

Use this workflow when the user asks to proceed to Step 2, Step 3, Step 4, or Step 5.

1. Identify the exact requested step.
2. Read the current project structure and relevant files first.
3. Confirm the prior step exists before implementing the next step.
4. Implement only the requested step.
5. Preserve `controller -> service -> repository` for backend work.
6. Run typecheck/build and any relevant verification command.
7. Stop after the requested step and report what changed.

Step map:
- Step 2: Prisma schema with entities, relations, constraints, and enums.
- Step 3: Subscription repository, service, controller, route skeletons.
- Step 4: Subscription CRUD endpoints and validation.
- Step 5: Next.js frontend subscription list and create form.