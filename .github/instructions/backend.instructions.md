---
applyTo: "**/*.{py,js,mjs}, !**/*.test.{py,js,mjs}, !**/*.spec.{py,js,mjs}, !**/test_*.py, !**/*_test.py, !**/tests/**, !**/__tests__/**"
description: "Use for backend structure in Python or JavaScript projects."
---

# Backend structure

Organize backend code primarily by API branch.

- Top-level endpoint folders should correspond to main URL branches.
- Shared, configuration, infrastructure, and tooling folders should be visibly separate from endpoint folders.
- Within an endpoint feature, separate routers or handlers, models, schemas or types, services, and feature-specific utilities according to responsibility.
- Keep shared infrastructure in a shared directory rather than mixing it into endpoint folders.
- When a framework or configuration depends on a directory name, update its configuration if the directory is renamed.
- Do not organize endpoint code primarily by framework layer across the whole backend.

## Example structure

```text
backend/src/
  users/                  # API branch for /users
    router.py              # HTTP routes, validation, dependencies, and response wiring
    models/
      db_user.py           # SQLAlchemy/database representation of a user
    schemas/
      user_create_schema.py    # Input contract for creating a user
      user_retrieve_schema.py  # Output contract for retrieving a user
    services/
      create_user_service.py   # Business logic for creating users
      retrieve_user_service/
        service.py        # Orchestrates user retrieval
        filters.py        # Feature-specific filtering rules
        sorting.py        # Feature-specific sorting rules
  healthcheck/            # API branch for /healthcheck
    router.py              # Healthcheck route and dependency wiring
    services/
      healthcheck_service.py # Checks required application dependencies
  _config/                # Shared application configuration
    app_settings.py       # Environment, settings, and configuration exports
  _utils/                 # Shared infrastructure used across API branches
    database/
      get_db_service.py   # Database session and dependency setup
    pagination/
      pagination_service.py # Shared pagination behavior
  _alembic/               # Database migration tooling
    env.py                # Configures Alembic and target metadata
    versions/
      20260101_add_users.py # One versioned database migration
```
