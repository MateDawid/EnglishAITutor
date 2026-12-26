---
name: implementation-plan
description: Prepare or update a concise, trackable implementation checklist when the user asks for an implementation plan.
---

# Implementation plan

Use this skill when the user asks for an implementation plan or explicitly
requests this skill.

## Prepare the plan

1. Read the user's requirements, relevant repository instructions and enough existing code to
   understand the change. Preserve confirmed decisions; do not invent business rules.
2. Ask the user about ambiguities that materially affect the plan or implementation. Do not select
   business rules on their behalf.
3. Use the requested file location. If no location is specified and it cannot be inferred, ask
   where to save the plan.
4. Structure the Markdown file in this order: `# Feature implementation plan`,
   `## Problem to solve`, `## Expected outcomes`, and `## Implementation steps`.
5. Under `## Problem to solve`, briefly describe the current gap and the problem the feature will
   resolve. Do not copy the user story unless requested.
6. Under `## Expected outcomes`, list concrete results using `[TECHNICAL]` or `[BUSINESS]` at the
   start of each bullet. Include both types when the feature has both technical and business
   outcomes; make outcomes specific enough to verify.
7. Under `## Implementation steps`, use a flat checklist. Give each item a short, independently
   trackable checkbox title on its own line. After a blank line, put that task's detailed
   description in indented continuation paragraphs under the same item. When a task creates or
   updates multiple related files, show their layout in a task-local tree code block. Nest
   directories and files according to their real parent/child paths; do not list full paths as
   sibling entries. Label files as new, updated, reused, or tests as applicable. Include the
   data/schema details, API contracts, diagrams, security rules, and verification needed to
   implement that task independently, as relevant. Keep technical context beside its task; do not
   collect it in separate global sections. Repeat shared context when needed for a task to stand on
   its own. Do not add nested checkboxes or substeps.
8. Split distinct features or screens into separate tasks when appropriate, order tasks for
   practical implementation, and include relevant verification.

## Maintain progress

- Preserve the user's edits, agreed decisions and existing checked items when updating a plan.
- Mark a step complete only after the work is implemented and its expected outcome is verified.
- Do not implement the checklist merely because a plan was requested. Wait for the user's
  approval before making implementation changes, and work through steps as requested.
- Do not overwrite an existing plan without checking its contents and incorporating relevant
  progress.

## Format

````markdown
# Feature implementation plan

## Problem to solve

Describe the current gap and the problem this feature resolves.

## Expected outcomes

- [TECHNICAL] State an observable implementation result.
- [BUSINESS] State the user or business result.

## Implementation steps

- [ ] Add the first independently trackable feature.

  Describe the behavior, data constraints, and API contract here. Show a multi-file layout
  task-locally when relevant:

  ```text
  Apps/app/
  ├── src/
  │   └── api/
  │       └── feature.ts (new)
  └── server/
      ├── route.mjs (new)
      └── index.mjs (update)
  ```

  Include a task-specific diagram when it clarifies the flow:

  ```mermaid
  flowchart LR
      UI --> API --> Service
  ```

- [ ] Add the next independently trackable feature.

  Describe its implementation context and verification here.

- [ ] Verify the implemented behavior.

  List the relevant commands and expected outcomes here.
````
