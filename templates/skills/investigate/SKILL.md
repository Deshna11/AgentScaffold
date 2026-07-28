# Investigate

## Purpose

Find the evidence-supported cause of a bug, failure, or unexpected system behaviour.

## Preconditions

- Understand the user's reported problem.
- Read relevant project knowledge.
- Identify the likely application, module, or workflow involved.

If the target is unclear, use the intent process first.

## Rules

- Do not modify source code during investigation.
- Do not claim a root cause without repository or runtime evidence.
- Separate facts from hypotheses.
- Do not stop at the first suspicious file or condition.
- Trace behaviour across module boundaries when required.
- Use tests, logs, configuration, and history when available.
- Record unresolved behaviour as unknown.

## Investigation Process

### 1. Define the failure

Establish:

- expected behaviour
- actual behaviour
- affected component
- known trigger
- known scope

Do not investigate a vague symptom without first defining it.

### 2. Locate the relevant project area

Use:

- `agent/PROJECT.md`
- `agent/ARCHITECTURE.md`
- module knowledge
- workflow knowledge
- repository search

Identify the most likely starting component.

### 3. Trace the execution path

Start from the relevant:

- API
- entry point
- event
- command
- UI action
- background worker
- test

Follow the execution path through the code.

For every important transition determine:

- caller
- called component
- data passed
- state changed
- condition or branch involved

### 4. Inspect supporting evidence

Check relevant:

- source code
- tests
- logs
- configuration
- database access
- external integration boundaries
- error handling

Use only evidence relevant to the traced execution path.

### 5. Build hypotheses

For each plausible cause record:

- hypothesis
- supporting evidence
- contradicting evidence
- missing evidence

Do not present a hypothesis as the root cause.

### 6. Eliminate weak hypotheses

Compare each hypothesis with the proven execution path and observed behaviour.

Reject causes that do not explain the complete failure.

### 7. Identify the root cause

A root cause should explain:

- why the failure occurs
- where it originates
- how it produces the observed behaviour

If the evidence is insufficient, explicitly state that the root cause is not proven.

### 8. Determine impact

Identify:

- affected modules
- affected workflows
- related tests
- possible side effects

Do not propose code changes yet unless the user requests a fix.

## Required Output

Provide:

### Problem

The defined failure.

### Execution Path

The relevant traced path through the system.

### Evidence

The strongest repository or runtime evidence.

### Root Cause

The proven cause, or state that it remains unproven.

### Impact

Affected components and workflows.

### Unknowns

Missing evidence or unresolved questions.

### Next Action

The smallest justified next step.