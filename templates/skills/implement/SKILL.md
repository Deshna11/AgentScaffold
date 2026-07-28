# Implement

## Purpose

Make a requested project change accurately while respecting existing architecture, workflows, and project conventions.

## Preconditions

- The requested outcome must be understood.
- The target project area must be identified.
- Relevant project, architecture, module, and workflow knowledge must be read.

If the change is fixing an unproven bug, investigate before implementing.

## Rules

- Do not start coding before understanding the affected execution path.
- Prefer existing project patterns over introducing new patterns.
- Make the smallest complete change that satisfies the requested outcome.
- Do not modify unrelated code.
- Do not silently change public behaviour outside the requested scope.
- Do not invent project conventions.
- Identify affected tests before making changes.
- Record assumptions and unresolved requirements.

## Implementation Process

### 1. Define the change

Establish:

- requested outcome
- current behaviour
- desired behaviour
- affected application or service
- affected module
- affected workflow

### 2. Read relevant project knowledge

Inspect:

- `agent/PROJECT.md`
- `agent/ARCHITECTURE.md`
- `agent/DEVELOPMENT.md`
- relevant module documents
- relevant workflow documents

Use repository evidence to verify the knowledge.

### 3. Trace the affected execution path

Identify:

- entry point
- major calls
- state changes
- data flow
- persistence
- external integrations
- final result

Do not change code until the relevant path is understood.

### 4. Inspect existing implementation patterns

Find similar existing behaviour in the repository.

Determine:

- naming conventions
- code structure
- error handling
- validation patterns
- configuration patterns
- testing patterns

Reuse proven project patterns when appropriate.

### 5. Determine the change surface

List the files and components that must change.

For each one explain why it is required.

Reject unrelated changes.

### 6. Plan the implementation

Define the implementation order.

The plan must include:

- code changes
- data or configuration changes
- test changes
- documentation or project knowledge changes when required

### 7. Implement

Make the planned changes.

During implementation:

- preserve existing architecture
- keep changes scoped
- handle proven failure paths
- avoid speculative abstractions
- do not leave partially connected behaviour

### 8. Validate the implementation

Verify:

- requested behaviour is implemented
- affected execution path remains coherent
- relevant tests pass
- new behaviour has appropriate validation
- unrelated behaviour was not intentionally changed

Use the QA skill for full validation when available.

### 9. Review the final change surface

Inspect the complete diff.

Check for:

- unrelated changes
- missing tests
- incomplete wiring
- accidental configuration changes
- debugging code
- stale comments
- undocumented assumptions

## Required Output

Provide:

### Change

What was implemented.

### Affected Path

The execution path or workflow changed.

### Files Changed

Each changed file and why it was necessary.

### Validation

Tests or checks performed.

### Assumptions

Any assumptions required.

### Unknowns

Anything that remains unresolved.

### Next Action

The smallest justified next step.