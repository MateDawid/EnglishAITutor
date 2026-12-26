---
applyTo: "backend/tests/**"
description: "Use for backend test structure across Python and JavaScript."
---

# Backend test structure

Mirror the backend source top-level structure under `backend/tests`.

- Add or update tests when implementation changes behavior or a task fixes
  behavior that lacks coverage.
- Do not rewrite existing tests merely to make an implementation pass or to
  change intended behavior without an explicit behavior change request.
- Preserve existing test conventions and stop at the approved test scope.
- Put `backend/src/auth/` tests under `backend/tests/auth/`.
- Put `backend/src/_utils/` tests under `backend/tests/_utils/`.
- Put `backend/src/healthcheck/` tests under `backend/tests/healthcheck/`.
- Preserve nested responsibility boundaries under each feature test folder.
- Group shared pytest fixtures and factories under `backend/tests/__test_utils/`.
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
    ...
  auth/
    test_router.py
    services/
      test_login_service.py
  conversations/
    test_router.py
  flashcards/
    test_router.py
  healthcheck/
    test_router.py
  _utils/
    ...
```
