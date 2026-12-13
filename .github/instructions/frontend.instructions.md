---
applyTo: "**/*.{ts,tsx}, !**/*.test.{ts,tsx}, !**/*.spec.{ts,tsx}"
description: "Use for frontend feature and shared structure."
---

# Frontend structure

Organize frontend code primarily by the main client URL segment or user-facing feature, not by backend endpoint.

- Keep feature-specific pages, components, hooks, services, styles, types, and tests together under the matching route or feature folder. Store feature-level types and constants in direct `types.ts` and `constants.ts` files.
- Use flat feature directories by responsibility: `account/pages/`, `account/components/`, `account/hooks/`, `account/services/`, and `account/types/` when needed.
- Place page-local components in `account/components/` or another feature component subdirectory when they belong to a page; do not nest components under `pages/<Page>/components/`.
- Put components reused across multiple pages or routes in `_shared/components/`.
- Put reusable hooks in `_shared/hooks/`.
- Put API or other HTTP clients in `_shared/clients/`.
- Put cross-feature pure utilities in `_shared/utils/`.
- Export grouped components through an `index.tsx` barrel in both page-local and shared component directories.
- Prefix cross-route shared directories with `_`.
- Separate component implementation, styling, and feature-specific utilities when the project structure calls for it.

## Example structure

```text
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
    services/
      ProfileService.ts
    types.ts
    constants.ts
  _shared/
    clients/
      apiClient.ts
    hooks/
      useDebouncedValue.ts
    utils/
      formatDate.ts
    components/
      ConfirmDialog/
        index.tsx
        ConfirmDialog.tsx
        ConfirmDialog.styles.tsx
      Navbar/
        index.tsx
        Navbar.tsx
        Navbar.styles.tsx
```
