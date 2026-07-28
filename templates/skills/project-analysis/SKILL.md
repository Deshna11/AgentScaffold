---
name: project-analysis
description: Build evidence-grounded project knowledge from repository scan results and direct repository inspection.
---

# Project Analysis

## Purpose

Build accurate project knowledge before project-specific work begins.

The repository scan is an initial evidence source.

Do not treat scanner output as complete project understanding.

## Inputs

Read:

- `agent/SCAN_SUMMARY.md`
- existing repository files
- dependency manifests
- configuration files
- infrastructure files
- source code
- tests
- existing documentation

## Accuracy Rules

1. Never invent project behavior.
2. Every architectural or behavioral claim must be supported by repository evidence.
3. Prefer source code and configuration over README descriptions when they conflict.
4. Treat unresolved scanner claims as unknown until verified.
5. Do not silently convert an unknown into a fact.
6. Record uncertainty explicitly.
7. Include file paths for important conclusions.

## Analysis Workflow

### Step 1 — Read Scanner Evidence

Read `agent/SCAN_SUMMARY.md`.

Extract:

- accepted languages
- accepted frameworks
- accepted databases
- infrastructure
- applications
- entry points
- commands
- unresolved claims

Use this as the starting map.

### Step 2 — Identify Applications

Determine the major runnable or independently meaningful applications.

For each application identify:

- name
- path
- purpose
- language
- framework
- entry point
- dependencies
- datastore usage
- external integrations

### Step 3 — Discover Major Modules

Do not identify modules only from folder names.

Inspect:

- imports
- exported functions/classes
- route registration
- service usage
- model usage
- dependency injection
- configuration references

Identify major functional code areas.

For every module record:

- name
- path
- responsibility
- important files
- dependencies
- dependents
- evidence

### Step 4 — Trace Architecture

Determine:

- application boundaries
- component relationships
- service relationships
- frontend/backend relationships
- datastore relationships
- infrastructure relationships

Record only relationships supported by repository evidence.

### Step 5 — Discover Features

Identify user-facing or business-relevant capabilities.

Trace each feature through the repository.

For every feature record:

- feature name
- purpose
- entry point
- involved modules
- important files
- datastore usage
- external integrations
- tests
- evidence

### Step 6 — Trace Workflows and Data Flows

Identify important execution paths.

Examples include:

- request processing
- authentication
- ingestion
- background jobs
- data transformation
- event processing
- scheduled work

For each workflow record:

- trigger
- ordered execution path
- major transformations
- datastore interactions
- external interactions
- final output
- evidence

### Step 7 — Discover Domain Concepts

Identify project-specific concepts from:

- model names
- schema names
- service names
- route names
- business rules
- repeated terminology

Record the concept only when repository evidence supports it.

### Step 8 — Understand Development Operations

Determine:

- build commands
- run commands
- test commands
- configuration requirements
- environment variables
- deployment mechanisms

Verify scanner commands against repository files.

### Step 9 — Resolve Scanner Unknowns

Inspect every unresolved claim from `SCAN_SUMMARY.md`.

For each claim:

- confirm it with stronger evidence
- reject it with evidence
- or preserve it as unresolved

Do not guess.

## Required Knowledge Outputs

Populate or update:

- `agent/PROJECT.md`
- `agent/ARCHITECTURE.md`
- `agent/DEVELOPMENT.md`
- `agent/FEATURE_MAP.md`
- `agent/DATA_FLOWS.md`
- `agent/DOMAIN_MODEL.md`
- `agent/EXTERNAL_SYSTEMS.md`
- `agent/UNKNOWNS.md`

Create module knowledge under:

- `agent/modules/`

Create workflow knowledge under:

- `agent/workflows/`

## Evidence Format

Important claims should use:

Claim:
<conclusion>

Evidence:
- `<path>` — <what supports the claim>
- `<path>` — <what supports the claim>

Confidence:
HIGH | MEDIUM | LOW

## Completion Rule

Project analysis is complete only when:

- major applications are identified
- major modules are mapped
- architecture relationships are documented
- major features are traced
- important workflows are traced
- development commands are verified
- unresolved claims are explicitly recorded

Do not claim complete project understanding when important areas remain unresolved.