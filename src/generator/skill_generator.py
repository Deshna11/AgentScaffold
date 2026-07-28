from pathlib import Path

class SkillGenerator:
    def __init__(self, project_path):
        self.project_path = Path(project_path)

    def generate(self, skill_plans) -> list:
        generated_files = []
        skills_root = (
            self.project_path
            / ".agentscaffold"
            / "skills"
        )
        for plan in skill_plans:
            skill_directory = (
                skills_root / plan.name
            )
            skill_directory.mkdir(
                parents=True,
                exist_ok=True,
            )
            skill_file = (
                skill_directory / "SKILL.md"
            )
            content = self._build_content(plan)
            skill_file.write_text(
                content,
                encoding="utf-8",
            )
            generated_files.append(
                str(
                    skill_file.relative_to(
                        self.project_path
                    )
                )
            )
        return generated_files

    def _build_content(self, plan) -> str:
        relevant_paths = "\n".join(
            f"- `{path}`"
            for path in plan.relevant_paths
        )

        boundaries = "\n".join(
            f"- `{path}`"
            for path in plan.investigation_boundary
        )

        return f"""# Skill: {plan.name}

*Category*: {plan.category.capitalize()} Skill

## Purpose

{plan.purpose}

## Trigger

{plan.trigger}

## Repository Evidence

{relevant_paths}

Trace direct calls and dependencies before modifying code.

## Investigation Boundary

Start with these repository areas:

{boundaries}

Do not scan the entire repository before checking the listed areas.

## Working Rules

1. Read the repository evidence paths first.
2. Trace direct callers, dependencies, and data flow.
3. Avoid unrelated modules.
4. Preserve existing project conventions.
5. Validate the affected execution path before finishing.
"""