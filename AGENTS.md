# Repository guidance

This file is the repository-wide entry point for coding agents. Repository-specific
instructions and the architecture documentation override personal defaults for
this project.

## Before making changes

- Read the instructions that apply to the touched paths.
- Inspect the relevant implementation and nearby tests before changing behavior.
- Find the nearest analogous feature and follow established patterns.
- Read relevant sections of [docs/architecture.md](docs/architecture.md) for
  architecture, API, data-model, or security changes. It describes a target
  design; check its current-state notes before treating proposals as
  implemented.
- Stop and ask for clarification for genuinely ambiguous placement or a
  material cross-cutting decision rather than inventing a parallel convention.

## Project structure

[docs/codebase-structure.md](docs/codebase-structure.md) is the canonical
physical layout for this repository. The entry-point summary is:

- `backend/src`: FastAPI application organized primarily by feature/API branch.
- `backend/tests`: backend tests.
- `frontend/src`: React and TypeScript feature and shared application code.
- `frontend/tests`: frontend tests.
- Shared and tooling directories use established repository names documented in
  the canonical structure.

### New-file placement

- Determine the target path before creating a file.
- In `backend/src`, place feature code in the analogous non-underscore API/domain
  feature directory. Reserved underscore directories are shared or tooling only.
- In `frontend/src`, place feature code in the non-underscore directory for its
  main URL segment. `_shared` is application-wide code, not a route feature.
- Place backend tests in `backend/tests` and frontend tests in `frontend/tests`;
  do not put tests in source trees.
- Mirror the source feature area in test placement when an established analogue
  exists.
- Use `_shared` or another established shared namespace only for genuinely
  shared/application-wide code.
- Before choosing a new top-level feature or responsibility directory, inspect
  analogous source and tests. If placement is ambiguous or no analogue exists,
  stop and ask instead of inferring a new convention.

## Validation

- Frontend: from `frontend/`, run `npm run build`, `npm run lint`, and focused
  tests with `npm run test:run -- <test-file>`.
- Backend: use the existing Docker Compose test setup in
  `backend/docker-compose-tests.yaml`. Run `ruff check .`, `ruff format --check .`,
  and focused pytest tests with
  `docker compose -f backend/docker-compose-tests.yaml run --rm -e ENV=local -e PGPASSWORD=tutor_password backend pytest <test-path>`
  from the repository root.
- For database/schema changes, review the Alembic migration and test affected
  database and API behavior.

## Architecture boundaries

- The frontend calls the backend through the shared Axios client in
  `frontend/src/_shared/clients/apiClient.ts`.
- Current authentication uses OAuth2 bearer tokens: login returns a JWT in the
  response, the frontend stores it in `localStorage`, and requests send it in
  the `Authorization` header.
- Backend routes should use existing feature routers, services, schemas, and
  the async SQLAlchemy session dependency.
- Record significant, accepted architectural decisions as numbered ADRs in
  `docs/decisions/`; do not present unapproved proposals as decisions.
- Keep directly related architecture documentation aligned with implementation.
