---
name: add-backend-feature
description: Add or extend a backend API/domain feature using this repository's FastAPI structure, registrations, and tests.
---

# Add backend feature

Use this workflow when creating or substantially extending a backend feature.

1. Read repository guidance, backend structure instructions, relevant Python
   instructions, backend test instructions, and
   [docs/codebase-structure.md](../../../docs/codebase-structure.md).
2. Inspect the nearest analogous feature and its tests. Identify the owning
   API/domain branch and whether the feature already exists.
3. Determine placement before creating files:
   - application code belongs under `backend/src/<feature>/`;
   - tests belong under `backend/tests/<feature>/`;
   - `_config`, `_utils`, and `_alembic` are shared/tooling namespaces, not API
     branches;
   - do not add repository-wide framework-layer folders.
4. Inspect `backend/src/main.py` and existing routers before changing
   registrations. Update imports/router inclusion only when the feature should
   be exposed.
5. Add responsibility directories only when supported by an existing analogue
   and the feature actually needs them. Keep routing, contracts, persistence
   representations, and business logic appropriately separated.
6. For database changes, inspect Alembic configuration and migrations before
   editing; use the migration workflow when one is required.
7. Add or update focused tests for behavior introduced or changed. Use public
   behavior/request outcomes and existing fixtures/factories.
8. Run the smallest relevant backend lint/test command, then broader validation
   if the change affects shared boundaries.

Do not invent a top-level feature or parallel convention when no established
analogue exists. Stop and ask for placement clarification in that case.
