---
applyTo: "frontend/src/**"
description: "Use for frontend feature and shared structure."
---

# Frontend structure

Use [the canonical codebase structure](../../docs/codebase-structure.md) for
the physical layout. This instruction states placement rules that must be
followed for frontend source changes.

- Inspect the nearest analogous frontend feature and test before creating files.
- Organize source primarily by main URL segment or route feature.
- Non-underscore top-level directories under `frontend/src` correspond to main
  URL segments. For example, `auth` owns `/auth/...`, `chat` owns `/chat/...`,
  and `flashcards` owns `/flashcards/...`.
- `_shared` is a reserved application-wide namespace, not a route or feature
  root. Do not create or infer a `/shared` URL segment from it.
- Keep feature-local pages, components, services, styles, and types with that
  feature. Separate responsibilities when supported by the established analogue.
- Put code used across route features in `_shared` only when it is genuinely
  shared or application-wide.
- Put API/HTTP clients in `_shared/clients` unless an established feature-local
  service is the project convention.
- Put frontend tests under `frontend/tests` according to the frontend test
  instruction; this instruction applies to source files, not test placement.
- Do not create a top-level feature solely to mirror a backend endpoint or to
  match an example tree.
- If placement is ambiguous and no established analogue exists, stop and ask
  rather than inventing a parallel convention.
