---
applyTo: "**/*.tsx, !**/*.test.tsx, !**/*.spec.tsx"
description: "Use when creating or updating React code."
---

# Writing React code

Follow every rule below when creating or updating React code, in addition to the base code, frontend structure, and TypeScript rules.

## Golden Rules (React-specific)

1. **Composite components** — build complex UIs by composing smaller, reusable components.
2. **Separate files for each component** — each React component should be in its own file, named after the component.
3. **Separate files for component styling** — each React component should have its own styling file, named after the component, like `ComponentName.styles.tsx`.
4. **Hooks usage** — use React hooks for managing state and side effects in functional components, following the rules of hooks.
5. **Prop types** — define and validate prop types for each component, using TypeScript interfaces or types for props.
6. **Handlers and helpers** — declare component-specific event handlers and non-rendering helper functions inside the component so they can close over state and setters. Keep JSX callbacks limited to forwarding arguments; do not put state-update logic inline or pass state setters to external helpers.
7. **Page decomposition** — keep route/page components focused on owning shared state and composing the screen. Extract substantial, independently meaningful sections or repeated rows into single-responsibility components under a feature-local `components/` directory; connect them with typed props and callbacks. Give each extracted component its own `.styles.tsx` file, and avoid extracting trivial markup without a clear responsibility.