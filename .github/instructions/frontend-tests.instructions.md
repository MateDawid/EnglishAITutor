---
applyTo: "frontend/tests/**"
description: "Use for shared frontend test structure and conventions."
---

# Frontend test structure

- Add or update tests when implementation changes behavior or a task fixes
  behavior that lacks coverage.
- Do not rewrite existing tests merely to make an implementation pass or to
  change intended behavior without an explicit behavior change request.
- Preserve existing test conventions and stop at the approved test scope.
- Mirror the frontend source feature structure in a separate test directory, without putting `_tests` suffixes on feature folders.
- Place tests under mirrored feature directories, for example
  `frontend/tests/auth/pages/LoginPage.test.tsx` or
  `frontend/tests/chat/components/ChatBox.test.tsx`.
- Put shared test setup and fixtures in `tests/__test_utils/` or the project's equivalent shared test location.
- Keep feature-specific test helpers close to the feature tests that use them.
- Reuse shared test setup instead of copying large setup blocks across test files.
- Exercise public user-visible behavior rather than implementation details.
- Mock only external boundaries such as network calls, navigation, storage, or external libraries.
- Keep test setup small and explicit.
- Use package or project conventions for the test runner and editor import resolution.

## Example structure

```text
frontend/tests/
  auth/
    pages/
      LoginPage.test.tsx
  __test_utils/
    test_utils/
      renderWithProviders.tsx
      mockStorage.ts

frontend/src/
  auth/
    pages/
      LoginPage.tsx
      LoginPage.styles.tsx
```
