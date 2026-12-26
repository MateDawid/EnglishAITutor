---
name: add-database-migration
description: Add or update an Alembic database migration using this repository's configured migration layout.
---

# Add database migration

Use this workflow for schema or seeded-data changes managed through Alembic.

1. Read repository guidance, backend structure instructions, backend/Python
   instructions, database architecture guidance, and
   [docs/codebase-structure.md](../../../docs/codebase-structure.md).
2. Inspect `backend/src/alembic.ini`, `backend/src/_alembic/env.py`, existing
   revisions, and analogous model/schema changes.
3. Determine whether the change is schema, seed data, or both. Inspect existing
   Alembic revision conventions and naming before creating a file.
4. Keep migration tooling in `backend/src/_alembic`; do not create a second
   migration location or move unrelated tooling.
5. Review model metadata and affected backend behavior. Include data handling
   and rollback/compatibility considerations where relevant.
6. Use Alembic commands from the repository root or the configured backend
   source directory. The configured Alembic directory is
   `backend/src/_alembic` and the configuration is `backend/src/alembic.ini`.

   Read-only repository-state commands can be run directly:

   ```bash
   cd backend/src
   alembic -c alembic.ini heads
   alembic -c alembic.ini history
   alembic -c alembic.ini current
   ```

   After model metadata changes are complete, generate a revision when
   autogenerate is appropriate:

   ```bash
   cd backend/src
   alembic -c alembic.ini revision --autogenerate -m "describe change"
   ```

   For a migration that should not depend on autogenerate, use:

   ```bash
   cd backend/src
   alembic -c alembic.ini revision -m "describe change"
   ```

   For Alembic commands inside the running Docker Compose backend service,
   use the repository root and account for its `/app/src` workdir:

   ```bash
   docker compose exec backend alembic -c alembic.ini heads
   docker compose exec backend alembic -c alembic.ini revision --autogenerate -m "describe change"
   ```

   Inspect every generated revision before accepting it. Autogenerate can miss
   operations or propose incorrect ones, especially for server defaults,
   renames, enum changes, and data transformations.

   Do not run `upgrade`, `downgrade`, or other database-mutating Alembic
   commands unless the task explicitly approves database mutation or the
   repository workflow requires it and the user confirms the target and
   environment. For mutations, prefer an isolated/expected database and state
   the target, for example `alembic -c alembic.ini upgrade head`.

   Record any non-Alembic seed procedure explicitly.
7. Add or update focused database/API tests for affected behavior.
8. Review the migration and run the documented Docker Compose database/backend
   checks. Do not claim success until the focused tests and migration
   validation have completed.

Stop and ask if the migration strategy, data preservation/backward compatibility,
or target revision behavior is ambiguous.
