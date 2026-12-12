---
applyTo: "**/*.{ts,tsx,js,mjs,py}, !**/*.test.{ts,tsx,js,mjs,py}, !**/*.spec.{ts,tsx,js,mjs,py}, !**/test_*.py, !**/*_test.py, !**/tests/**, !**/__tests__/**"
description: "Use when creating or updating any code."
---

# Writing code

Follow every rule below when creating or updating code. Language-specific instructions add to these rules.

## Golden Rules (non-negotiable)

1. **Documentation** — Document every function, class, and class method using the documentation format of the language.
2. **Single responsibility** — each function, class and class method should have a single responsibility.
3. **Separate concerns** — separate business logic from data access, validation, and presentation.
4. **Simplicity** — keep code simple and readable, avoid unnecessary complexity.
5. **Separate files by responsibility** — Split code by responsibility, module boundary, and cohesion, not solely by class or function count. A file may contain a small related set of types or functions that share one responsibility. Use the project's existing feature/module structure to keep related code discoverable. Avoid files that combine unrelated behavior or mix presentation, business logic, and data access.
6. **Backend structure** — Organize backend code primarily by API branch. Top-level endpoint folders should correspond to main URL branches, such as `users/` for `/users`, `orders/` for `/orders`, and `notifications/` for `/notifications`. Prefix top-level directories that are not API branches with `_`, including shared infrastructure and tooling such as `_core/`, `_config/`, `_utils/`, and `_alembic/`. When a framework or configuration relies on a directory name, update its configuration to match the underscore-prefixed name before renaming it. Within a feature, separate routers, models, schemas, and services according to responsibility. Keep shared infrastructure in underscore-prefixed directories rather than mixing it into feature branches.
7. **Frontend structure** — Organize frontend code primarily by the main client URL segment, such as `/account` for account pages or `/checkout` for checkout pages. Keep feature-specific pages, components, services, styles, types, and tests together under the matching route folder; nested routes may be grouped within it when they belong to the same feature. Group components by the page that uses them, for example `pages/ProfilePage/components/`. Place components reused by multiple pages or routes in `_shared/components/`. Place cross-feature utility functions in `_shared/utils/`, HTTP or API clients in `_shared/clients/`, and reusable hooks in `_shared/hooks/`. Prefix cross-route shared directories with `_`. Do not organize frontend folders primarily by backend API endpoint. Separate component implementation, styling, and feature-specific utilities when the project structure calls for it.
8. **Testability and low coupling** — Keep functions, classes, and methods small and single-responsibility so they are easy to test independently. Separate business logic from I/O and framework-specific code. Pass dependencies explicitly or inject them rather than relying on global state, and depend on stable interfaces or abstractions instead of concrete implementations where useful. Prefer pure functions for logic that does not need side effects.
9. **Declaration order** — Declare functions and class methods in invocation order: a caller must appear before the functions or methods it invokes in the same file.
10. **Do not change unit tests if not asked** — Only modify unit tests when explicitly instructed to do so.

## Example file structure

```text
backend/src/
  users/                  # API branch for /users; endpoint-specific feature code
    router.py              # HTTP routes and request/response wiring
    models/
      db_user.py           # Database model for users
    schemas/
      user_create_schema.py    # Input schema for creating a user
      user_retrieve_schema.py  # Output schema for retrieving a user
    services/
      create_user_service.py   # Business logic for creating users
      retrieve_user_service/
        service.py        # Orchestrates user retrieval
        filters.py        # Feature-specific retrieval filters
        sorting.py        # Feature-specific retrieval sorting
  _config/                # Shared application configuration
    app_settings.py       # Environment and application settings
  _utils/                 # Shared infrastructure used across API branches
    database/
      get_db_service.py   # Shared database session/dependency setup
    pagination/
      pagination_service.py # Shared pagination behavior
  _alembic/               # Database migrations and migration environment
    env.py                # Configures Alembic and target metadata
    versions/
      20260101_add_users.py # One versioned database migration

frontend/src/
  account/                # Client route feature for /account
    pages/
      ProfilePage/
        ProfilePage.tsx     # Page composition for the profile route
        ProfilePage.test.tsx # Co-located tests for the profile page
        ProfilePage.styles.tsx # Page-level styling
        components/
          ProfileForm/
            ProfileForm.tsx   # Component used by ProfilePage
            ProfileForm.styles.tsx # ProfileForm styling
    services/
      ProfileService.ts   # Feature API and external-operation boundary
      ProfileService.test.ts # Co-located service tests
    types.ts              # Feature-specific shared types
    constants.ts          # Feature-specific constants
  _shared/
    clients/
      apiClient.ts        # Shared HTTP client and request configuration
    hooks/
      useDebouncedValue.ts # Shared reusable React hook
    utils/                # Cross-feature utilities and infrastructure
      formatDate.ts       # Shared pure utility function
    components/           # Components reused across multiple pages or features
      ConfirmDialog/
        ConfirmDialog.tsx # Shared confirmation dialog
        ConfirmDialog.styles.tsx # Shared confirmation dialog styling
      Navbar/
        Navbar.tsx        # Shared navigation component
        Navbar.styles.tsx # Shared navigation styling
```
