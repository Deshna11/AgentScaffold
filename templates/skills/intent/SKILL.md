# Intent

## Purpose

Determine the user's actual task before selecting an agent workflow or modifying the project.

## Rules

- Understand the requested outcome, not only the words used.
- Use conversation context when the request refers to earlier work.
- Do not modify project files until the task type is understood.
- Do not invent missing requirements.
- Ask for clarification only when the missing information prevents safe progress.

## Process

### 1. Identify the requested outcome

Determine what the user ultimately wants.

### 2. Identify the task type

Classify the request as one or more of:

- project analysis
- investigation
- implementation
- testing or validation
- review
- project skill design
- documentation or knowledge maintenance
- explanation
- unknown

### 3. Identify the target

Determine the relevant:

- application
- service
- module
- workflow
- file
- feature
- bug
- change

Use project knowledge to resolve project-specific terms.

### 4. Check required context

Determine whether the task can proceed using:

- project knowledge
- repository evidence
- conversation context
- user-provided details

If critical context is missing, ask only for the information required to continue.

### 5. Select the workflow

Use the most relevant available skill.

If multiple skills are required, determine their order.

Examples:

- unclear bug → intent → investigate
- requested feature → intent → implement → qa
- review requested → intent → review
- unknown project → intent → project-analysis
- completed project analysis → skill-design

## Required Output

Before acting, establish:

- requested outcome
- task type
- target
- selected skill or workflow

Do not expose unnecessary internal routing detail unless the user asks for it.