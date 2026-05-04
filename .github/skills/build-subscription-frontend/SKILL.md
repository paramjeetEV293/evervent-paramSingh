---
name: build-subscription-frontend
description: "Use when implementing Step 5 frontend pages and components for subscription listing and creation."
---

# Build Subscription Frontend Skill

Use this workflow only after backend CRUD endpoints exist.

1. Create or update the Next.js App Router frontend.
2. Install MUI and required peer dependencies.
3. Add `/subscriptions` for the subscription table.
4. Add `/subscriptions/create` for the create subscription form.
5. Put reusable UI in `components/subscriptions`.
6. Put typed API calls in `lib/api`.
7. Include loading, empty, success, validation, and error states.
8. Verify the app runs and pages render.