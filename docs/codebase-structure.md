# Codebase structure

This document is the canonical description of the repository's physical layout.
It describes the current layout, including exceptions. If an instruction and
this document differ, stop and ask for clarification rather than choosing a
new convention.

## Backend

```text
backend/
  src/
    <feature>/             # Feature/API branch: auth, conversations, flashcards, healthcheck
      router.py            # Routes and dependency wiring
      models/              # Feature database representations
      schemas/             # Feature input/output contracts
      services/            # Feature business logic
    _config/               # Shared application configuration
    _utils/                # Shared backend infrastructure
    _alembic/              # Alembic environment and migrations
    alembic.ini
    main.py                # FastAPI application composition
  tests/
    <feature>/             # Tests mirroring backend feature areas
    __test_utils/
    _config/
    _utils/
    factories/
    conftest.py
```

Backend application code is organized primarily by feature/API branch, not by
framework layer across the whole `backend/src` package. Feature modules should
separate routing, persistence representations, contracts, and business logic
according to responsibility. Do not create framework-wide `routers/`, `models/`,
`schemas/`, or `services/` packages merely to collect files from multiple
features.

Feature-local subdirectories are optional when the feature is small or an
analogous existing feature does not need them. Do not add a directory just to
match an example; follow the nearest existing analogue and the feature's actual
responsibilities.

Shared code belongs in an explicitly shared location:

- `_config` for application configuration.
- `_utils` for reusable backend infrastructure used across features.
- `_alembic` for Alembic tooling and migrations.

Do not place shared infrastructure inside a feature or duplicate feature
business logic under `_utils`.

The actual Alembic tooling is `backend/src/_alembic`, configured from
`backend/src/alembic.ini`. Inspect existing migrations and Alembic configuration
before adding or moving migration tooling.

Backend tests live under `backend/tests`, grouped by the corresponding feature
or shared area. Follow the nearest existing test module and test instruction
for file naming and fixtures.

## Frontend

```text
frontend/
  src/
    <feature>/             # Main URL segment: auth, chat, flashcards
      components/
      pages/
      services/
    _shared/               # Reusable application code
      clients/
      components/
      pages/
      store/
    App.tsx
    main.tsx
  tests/
    <feature>/             # Tests mirroring frontend feature areas
    _shared/
```

Frontend source is organized primarily by main URL segment. A top-level feature
directory should correspond to the first route segment, for example `auth` for
`/auth/login` and `/auth/register`, `chat` for `/chat`, and `flashcards` for
`/flashcards`. A feature may contain components, pages, services, styles, or
other feature-local modules. Shared clients, components, pages, state, styles,
and theme belong under `_shared`
when they are reused or are clearly application-wide infrastructure.

Frontend tests are under `frontend/tests`, mirroring source areas where practical.
Use the repository's existing test conventions for placement and naming.

## Creating or changing a feature

Before creating a top-level feature directory or a new responsibility directory,
do the following:

1. Inspect the nearest analogous existing feature.
2. Identify the owning API route or frontend user/domain area.
3. Determine whether code is feature-local or genuinely shared.
4. Follow existing registration, import, test, and migration patterns.
5. Update directly related registrations and documentation.

Create a new top-level feature only when it represents a distinct repository
feature or API/domain boundary. Do not create an extra top-level package to
mirror framework layers or to match an example tree.

If placement is ambiguous and no established analogue exists, stop and ask
instead of creating a parallel convention.

## Reserved underscore namespaces

Top-level underscore-prefixed directories are reserved namespaces for shared,
application-wide, or tooling code. They are not route branches or frontend
feature roots:

- `_config` is shared backend configuration.
- `_utils` is shared backend infrastructure.
- `_alembic` is backend migration tooling.
- `_shared` is frontend code shared across route features.

Do not infer or create a route or URL segment named `_config`, `_utils`,
`_alembic`, or `_shared` from these directories. The route/feature rule applies
to non-underscore top-level directories: backend feature directories correspond
to API/domain branches, and frontend feature directories correspond to main URL
segments.

Shared code belongs in the appropriate underscore namespace only when it is
genuinely shared or application-wide. Do not move code into `_shared` merely
because it is used by the current feature, and do not place route-feature code
inside `_shared`.

Treat these names and their responsibilities as established unless a separate
approved architectural change is made.

Some existing files and directories may predate a convention or be incomplete.
Do not silently rename or reorganize unrelated code. Do not treat this document
as permission to perform broad cleanup.
