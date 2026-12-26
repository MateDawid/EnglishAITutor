---
applyTo: "backend/src/**"
description: "Use for backend structure and placement."
---

# Backend structure

Use [the canonical codebase structure](../../docs/codebase-structure.md) for
the physical layout. This instruction states placement rules that must be
followed for backend changes.

- Inspect the nearest analogous backend feature and test before creating files.
- Organize application code primarily by feature/API or domain branch.
- Non-underscore top-level feature directories under `backend/src` correspond
  to API/domain branches; do not create repository-wide `routers/`, `models/`,
  `schemas/`, or `services/` packages merely to collect files by framework layer.
- Within a feature, add responsibility directories only when supported by the
  established analogue and the feature's actual responsibilities.
- `_config`, `_utils`, and `_alembic` are reserved shared/tooling namespaces,
  not API branches.
- Put shared infrastructure in an established shared namespace, not in a feature
  and not in framework-layer folders across features.
- Put Alembic changes in the configured migration layout documented in the
  canonical structure.
- Put tests under `backend/tests` according to the backend test instruction.
- If framework configuration depends on a directory name, update that
  configuration when the directory is renamed.
- Do not broaden or reorganize unrelated code to fit an example.
- If placement is ambiguous and no established analogue exists, stop and ask
  rather than inventing a parallel convention.
