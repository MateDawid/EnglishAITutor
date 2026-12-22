---
name: add-frontend-route-feature
description: Add or extend a frontend route feature using main URL segments and mirrored tests.
---

# Add frontend route feature

Use this workflow when creating or substantially extending a frontend route
feature or URL segment.

1. Read repository guidance, frontend structure instructions, relevant
   TypeScript/React instructions, frontend test instructions, and
   [docs/codebase-structure.md](../../../docs/codebase-structure.md).
2. Inspect `frontend/src/App.tsx`, navigation, analogous route features, and
   mirrored tests. Identify the main URL segment owned by the change.
3. Determine placement before creating files:
   - feature source belongs under `frontend/src/<main-url-segment>/`;
   - mirrored tests belong under `frontend/tests/<main-url-segment>/`;
   - `_shared` is application-wide code, not a route or `/shared` URL;
   - do not put tests under `frontend/src`.
4. For `/auth/...`, use `frontend/src/auth` and `frontend/tests/auth`. Update
   route, navigation, and 401 redirect paths consistently.
5. Reuse `_shared` only for genuinely cross-feature/application-wide code.
   Feature-local pages, components, services, styles, and types stay with the
   feature unless an established analogue says otherwise.
6. Update `App.tsx` and navigation registrations so the route is reachable.
   Keep route strings and navigation targets consistent.
7. Add or update focused tests for visible behavior and route/navigation
   changes. Use the repository's React/TypeScript test conventions.
8. Run focused frontend tests, then `npm run build` and `npm run lint` for the
   relevant completed change.

Do not create a top-level feature by mirroring a backend endpoint or inventing
a parallel convention. Stop and ask for placement clarification if no
established analogue exists.
