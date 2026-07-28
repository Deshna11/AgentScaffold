# Review

## Purpose

Review a project change for correctness, regressions, incomplete implementation, and violations of proven project behaviour or conventions.

## Preconditions

- Understand the intended change.
- Identify the affected application, module, and workflow.
- Read relevant project knowledge.
- Inspect the actual change or diff.

## Rules

- Review the actual change, not the author's explanation alone.
- Prioritize correctness and regressions over formatting preferences.
- Do not report hypothetical issues without a plausible failure path.
- Verify findings against repository evidence.
- Do not treat personal style preferences as defects.
- Do not hide uncertainty.
- Do not modify code unless the user requests fixes.

## Review Process

### 1. Understand the intended behaviour

Establish:

- requested outcome
- previous behaviour
- expected new behaviour
- affected project area

### 2. Inspect the change surface

Identify:

- changed files
- added files
- deleted files
- configuration changes
- test changes

Determine whether every changed file is relevant to the intended behaviour.

### 3. Trace the affected execution path

Use project knowledge and repository evidence to understand the path affected by the change.

Check:

- entry point
- major calls
- state changes
- data flow
- persistence
- external integrations
- final result

### 4. Check correctness

Determine whether the implementation actually produces the intended behaviour.

Inspect:

- conditions
- validation
- state transitions
- error handling
- return values
- side effects

### 5. Check regressions

Look for plausible impact on:

- related workflows
- shared modules
- public APIs
- persisted data
- configuration
- external integrations
- existing tests

Only report a regression risk when a concrete affected path exists.

### 6. Check completeness

Look for:

- missing wiring
- missing configuration
- missing tests
- partially updated callers
- stale references
- incomplete failure handling

### 7. Check project consistency

Compare the change with proven repository patterns.

Check:

- architecture
- naming
- validation
- error handling
- testing
- configuration

Report only meaningful inconsistencies.

### 8. Classify findings

Classify every finding as:

- critical
- high
- medium
- low

For each finding provide:

- problem
- affected path
- evidence
- likely impact

Do not inflate severity.

### 9. Determine review status

Classify the change as:

- acceptable
- acceptable with minor issues
- changes required
- blocked from review

## Required Output

### Review Scope

What change was reviewed.

### Findings

For each finding:

- Severity:
- Problem:
- Affected path:
- Evidence:
- Impact:

### Validation Gaps

Tests or checks that are missing or were not performed.

### Status

Acceptable, acceptable with minor issues, changes required, or blocked from review.

### Next Action

The smallest justified next step.