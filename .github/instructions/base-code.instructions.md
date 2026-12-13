---
applyTo: "**/*.{ts,tsx,js,mjs,py}, !**/*.test.{ts,tsx,js,mjs,py}, !**/*.spec.{ts,tsx,js,mjs,py}, !**/test_*.py, !**/*_test.py, !**/tests/**, !**/__tests__/**"
description: "Use for shared principles when creating or updating code."
---

# Base code principles

## Golden Rules

1. **Documentation** — Document every function, class, and class method using the documentation format of the language.
2. **Single responsibility** — Each function, class, and class method should have a single responsibility.
3. **Separate concerns** — Separate business logic from data access, validation, and presentation.
4. **Simplicity** — Keep code simple and readable. Avoid unnecessary complexity.
5. **Separate files by responsibility** — Split code by responsibility, module boundary, and cohesion, not solely by class or function count. A file may contain a small related set of types or functions that share one responsibility. Avoid files that combine unrelated behavior or mix presentation, business logic, and data access.
6. **Testability and low coupling** — Keep units small and independently testable. Separate business logic from I/O and framework code. Pass dependencies explicitly or use stable abstractions. Prefer pure functions for logic that does not need side effects.
7. **Declaration order** — Declare functions and class methods in invocation order. A caller should appear before the functions or methods it invokes in the same file.
8. **Do not change unit tests unless asked** — Only create, modify, or delete unit tests when explicitly approved.
