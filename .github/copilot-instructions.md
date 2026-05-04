# Enterprise Subscription Management System Instructions

This project is built step by step. Do not jump ahead to later steps unless the user explicitly requests it.

## Architecture Contract

- Always follow `controller -> service -> repository`.
- Controllers handle HTTP request/response concerns only.
- Services own business rules and orchestration.
- Repositories own persistence and database access only.
- Controllers must never call repositories directly.
- Repositories must not contain HTTP or business workflow logic.
- Use TypeScript everywhere with strict typing.
- Use DTOs for request and response boundaries.
- Validate external input at the boundary before it reaches services.
- Use async/await for asynchronous code.
- Keep functions small, readable, and focused.
- Use centralized error handling instead of ad hoc response formatting.

## Step Boundaries

- Step 1: Backend Express + TypeScript foundation only.
- Step 2: Prisma schema and database entities.
- Step 3: Subscription module layers.
- Step 4: Subscription API endpoints.
- Step 5: Next.js App Router frontend with MUI.

## Business Context

- The system manages enterprise subscriptions.
- Duplicate subscriptions must be prevented by `name + vendor`.
- Subscriptions are owned through `userId`.
- Subscriptions can belong to multiple departments.
- Subscription status values are `TRIAL`, `ACTIVE`, `PAUSED`, and `EXPIRED`.
- Billing cycle values are `MONTHLY` and `YEARLY`.
- Expiry tracking should be supported in schema and service design.