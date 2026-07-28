# QA

## Purpose

Validate a project change using the project's proven test, build, and validation processes.

## Preconditions

- The requested behaviour must be understood.
- The affected application, module, or workflow must be identified.
- Relevant development and project knowledge must be read.

## Rules

- Do not claim a change is valid only because the code looks correct.
- Use project-defined validation commands when available.
- Start with the smallest relevant checks.
- Expand validation when the change can affect wider behaviour.
- Do not hide failed checks.
- Do not claim tests passed if they were not run.
- Separate validation failures caused by the change from environment or dependency failures.

## QA Process

### 1. Define the validation target

Identify:

- behaviour being validated
- affected application or service
- affected module
- affected workflow
- expected result

### 2. Read validation knowledge

Inspect:

- `agent/DEVELOPMENT.md`
- relevant module documents
- relevant workflow documents
- existing tests
- build and test configuration

Verify commands against repository evidence.

### 3. Identify relevant checks

Determine which checks are required:

- targeted tests
- unit tests
- integration tests
- end-to-end tests
- build
- lint
- type checking
- static analysis
- manual verification

Do not run unrelated expensive checks without reason.

### 4. Run targeted validation

Start with the checks closest to the changed behaviour.

Record:

- command
- location
- result
- relevant failure details

### 5. Expand validation

If targeted checks pass, determine whether broader validation is justified by the change surface.

Run broader checks when the change affects:

- shared code
- public APIs
- persistence
- cross-service behaviour
- common infrastructure
- major workflows

### 6. Analyze failures

For every failed check determine whether it is:

- caused by the change
- pre-existing
- environment-related
- dependency-related
- configuration-related
- unresolved

Do not guess the classification without evidence.

### 7. Check test coverage

Determine whether the changed behaviour is adequately validated by existing tests.

If not, identify the missing test case.

### 8. Determine validation status

Classify the result as:

- validated
- partially validated
- not validated
- blocked

State exactly why.

## Required Output

Provide:

### Validation Target

What behaviour was checked.

### Checks Performed

Commands or validation steps actually performed.

### Results

The result of each check.

### Failures

Any failures and their evidence-supported classification.

### Coverage Gaps

Missing validation or test cases.

### Status

Validated, partially validated, not validated, or blocked.

### Next Action

The smallest justified next step.