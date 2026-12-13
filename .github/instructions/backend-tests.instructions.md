---
applyTo: "**/{test_*.py,*_test.py,*.test.js,*.spec.js,*.test.mjs,*.spec.mjs}"
description: "Use for backend test structure across Python and JavaScript."
---

# Backend test structure

Mirror the backend source top-level structure under `tests` directory.

- Put `src/users/` tests under `tests/users/`.
- Put `src/_utils/` tests under `tests/_utils/`.
- Put `src/healthcheck/` tests under `tests/healthcheck/`.
- Preserve nested responsibility boundaries under each feature test folder.
- Group shared pytest fixtures and factories under `tests/__test_utils/`.
- Split shared fixtures by purpose, such as database, client, and authentication modules, and load them once through the root `tests/conftest.py`.
- Nested `conftest.py` files may define fixtures scoped to their test subtree.
- Do not register pytest plugins in nested `conftest.py` files; load plugins once through the root `tests/conftest.py`.
- Keep test helpers close to the tests that use them. Module- or feature-specific models, fixtures, factories, and utilities may remain in the corresponding test directory or a nearby test file. Put them in `tests/__test_utils/` only when they are genuinely reused across feature test suites.
- Use package-qualified imports for test helpers to avoid conflicts with source package names.
- Configure both source and test roots for pytest and Pylance where the project is not automatically resolving imports.

## Example structure

```text
backend/tests/
  conftest.py
  __test_utils/
    fixtures/
      database_fixtures.py
      client_fixtures.py
      auth_fixtures.py
    factories/
      user.py
      flashcard.py
      user_rating.py
  users/
    models/
      test_db_user.py
    services/
      test_create_user_service.py
  healthcheck/
    test_router.py
    services/
      test_healthcheck_service.py
  _config/
    test_app_settings.py
  _utils/
    database/
      test_utils.py
```
