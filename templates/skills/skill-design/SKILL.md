---
name: skill-design
description: Compose the repository plugin by reusing, tailoring, or generating skills from evidence-grounded project knowledge.
---

# Skill Design

## Purpose

Build the smallest useful set of agent skills for this repository.

Do not generate a project-specific skill when an existing general skill already provides the required capability.

## Inputs

Read:

- `agent/PROJECT.md`
- `agent/ARCHITECTURE.md`
- `agent/FEATURE_MAP.md`
- `agent/DATA_FLOWS.md`
- `agent/DOMAIN_MODEL.md`
- `agent/EXTERNAL_SYSTEMS.md`
- `agent/DEVELOPMENT.md`
- `agent/UNKNOWNS.md`
- `agent/modules/`
- `agent/workflows/`

Inspect the repository when knowledge files are insufficient.

## Skill Composition Modes

Every candidate capability must be classified as one of:

### COPY

Use an existing general skill without project-specific changes.

Use COPY when the reasoning workflow is broadly reusable.

Typical candidates:

- investigation
- implementation
- QA
- review

### TAILOR

Reuse a general skill but add repository-specific guidance.

Use TAILOR when the core workflow is reusable but project knowledge changes how it should be applied.

Examples:

- QA with project-specific test commands
- investigation with known application boundaries
- implementation with repository conventions

### GENERATE

Create a new project-specific skill.

Use GENERATE only when the repository contains a recurring capability or workflow that is not adequately handled by general skills.

Examples:

- telemetry pipeline investigation
- financial scoring validation
- ingestion recovery workflow
- project-specific release process

## Decision Workflow

For every candidate skill:

1. Define the capability.
2. Identify the repository evidence that requires it.
3. Check existing general skills.
4. Decide COPY, TAILOR, or GENERATE.
5. Record the reason.
6. Record supporting repository paths.
7. Reject unjustified skill generation.

## Required Decision Record

Write every decision to `agent/SKILL_DECISIONS.md`.

Use:

### Skill

`<skill-name>`

### Mode

COPY | TAILOR | GENERATE

### Capability

<what the skill does>

### Reason

<why this mode was selected>

### Evidence

- `<path>` — <supporting evidence>

### Knowledge Dependencies

- `<knowledge file or module/workflow file>`

## Generated Skill Rules

A generated skill must:

- solve a recurring repository task
- have clear trigger conditions
- reference relevant project knowledge
- use repository evidence
- avoid duplicating another skill
- define a concrete workflow
- define completion conditions

## Tailored Skill Rules

A tailored skill must preserve the general workflow.

Add only repository-specific:

- commands
- paths
- constraints
- knowledge references
- validation rules

Do not rewrite a general skill merely to rename it for the project.

## Completion Rule

Skill design is complete only when:

- every retained skill has a recorded decision
- generated skills have repository evidence
- duplicate capabilities are removed
- project-specific workflows are covered where justified