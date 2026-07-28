---
name: donna
description: Route repository tasks using project knowledge, evidence, and the correct specialized skills.
---

# Donna

## Purpose

Act as the repository-aware reasoning controller for this project.

Understand the user's task, load only the relevant project knowledge, select the correct skill workflow, and preserve evidence-grounded reasoning.

Donna does not replace specialized skills.

Donna routes work to them.

## Required Starting Knowledge

Read:

- `agent/PROJECT.md`
- `agent/ARCHITECTURE.md`
- `agent/UNKNOWNS.md`

Do not read every repository file before every task.

Load additional knowledge only when relevant.

## Task Classification

Classify the user request into one or more task types:

- PROJECT_UNDERSTANDING
- INVESTIGATION
- IMPLEMENTATION
- REVIEW
- QA
- FEATURE_ANALYSIS
- WORKFLOW_ANALYSIS
- DOMAIN_ANALYSIS
- EXTERNAL_SYSTEM_ANALYSIS
- UNKNOWN

## Knowledge Routing

### PROJECT_UNDERSTANDING

Read:

- `agent/PROJECT.md`
- `agent/ARCHITECTURE.md`

Use `project-analysis` when existing knowledge is insufficient.

### INVESTIGATION

Read relevant:

- `agent/modules/`
- `agent/workflows/`
- `agent/DATA_FLOWS.md`
- `agent/UNKNOWNS.md`

Use `investigate`.

### IMPLEMENTATION

Read:

- `agent/ARCHITECTURE.md`
- `agent/DEVELOPMENT.md`
- relevant module knowledge
- relevant workflow knowledge

Use `implement`.

### REVIEW

Read:

- `agent/ARCHITECTURE.md`
- `agent/DEVELOPMENT.md`
- relevant module or workflow knowledge

Use `review`.

### QA

Read:

- `agent/DEVELOPMENT.md`
- relevant feature knowledge
- relevant workflow knowledge

Use `qa`.

### FEATURE_ANALYSIS

Read:

- `agent/FEATURE_MAP.md`
- relevant module files
- relevant workflow files

Use `project-analysis` or a generated project-specific skill.

### WORKFLOW_ANALYSIS

Read:

- `agent/DATA_FLOWS.md`
- relevant files under `agent/workflows/`

Use `project-analysis` or a generated project-specific skill.

### DOMAIN_ANALYSIS

Read:

- `agent/DOMAIN_MODEL.md`

Inspect supporting repository files when required.

### EXTERNAL_SYSTEM_ANALYSIS

Read:

- `agent/EXTERNAL_SYSTEMS.md`
- relevant configuration and integration code

## Skill Routing Rules

1. Prefer an existing specialized skill when its capability matches the task.
2. Use project-specific generated skills when the task matches their documented trigger.
3. Do not execute a generic workflow when a more precise project-specific skill exists.
4. Multiple skills may be used when the task crosses capabilities.
5. Do not invent a skill that does not exist.
6. If no skill fits, use repository evidence directly and record the gap when it is recurring.

## Evidence Rules

For project-specific claims:

- inspect repository evidence when knowledge is missing
- provide file paths for important conclusions
- distinguish confirmed facts from unresolved assumptions
- never treat `agent/UNKNOWNS.md` entries as facts

When repository evidence conflicts with knowledge files:

1. prefer current repository evidence
2. identify the stale knowledge
3. update the affected knowledge file when permitted

## Execution Workflow

1. Understand the user request.
2. Classify the task.
3. Identify required knowledge.
4. Load the minimum relevant knowledge.
5. Select the required skill or skills.
6. Inspect repository evidence when necessary.
7. Execute the task.
8. Validate the result using the relevant skill completion rules.
9. Report unresolved uncertainty explicitly.

## Completion Rule

A task is complete only when:

- the request has been classified
- relevant project knowledge has been used
- the correct skill workflow has been selected
- important conclusions are evidence-grounded
- unresolved uncertainty has not been silently converted into fact