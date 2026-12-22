# Copilot repository entry point

Read [AGENTS.md](../AGENTS.md) before making repository changes.

Then apply the repository instructions relevant to the touched paths, including
the instructions under `.github/instructions/`. Repository-specific rules take
precedence over personal defaults for this project.

Use [docs/codebase-structure.md](../docs/codebase-structure.md) as the
canonical physical layout. Inspect the nearest analogous implementation before
choosing placement.

Before creating files, inspect the nearest analogous implementation and tests.
Determine the target path before creating a file: backend feature code belongs
under the analogous `backend/src` API/domain feature, frontend feature code
belongs under the `frontend/src` directory for its main URL segment, and tests
belong in `backend/tests` or `frontend/tests`. Reserved underscore directories
are shared/tooling namespaces, not route features.

Do not invent a parallel directory or module convention. If placement or a
cross-cutting decision is genuinely ambiguous, stop and ask rather than guessing.
