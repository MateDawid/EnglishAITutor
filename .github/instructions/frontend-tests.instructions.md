---
applyTo: "**/*.test.{ts,tsx}, **/*.spec.{ts,tsx}"
description: "Use for shared frontend test structure and conventions."
---

# Frontend test structure

- Mirror the frontend source feature structure in a separate test directory, without putting `_tests` suffixes on feature folders.
- Place tests under flat mirrored feature directories, for example `tests/account/pages/ProfilePage.test.tsx`, `tests/account/components/ProfileForm.test.tsx`, or `tests/account/hooks/useProfile.test.ts`.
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
  account/
    pages/
      ProfilePage.test.tsx
    components/
      ProfileForm.test.tsx
    hooks/
      useProfile.test.ts
  __test_utils/
    test_utils/
      renderWithProviders.tsx
      mockStorage.ts

frontend/src/
  account/
    pages/
      ProfilePage.tsx
      ProfilePage.styles.tsx
    components/
      ProfileForm/
        index.tsx
        ProfileForm.tsx
        ProfileForm.styles.tsx
    hooks/
      useProfile.ts
```
