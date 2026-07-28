from pathlib import Path


class PluginIndexGenerator:
    def __init__(self, project_path):
        self.project_path = Path(project_path)

    def generate(self, skill_plans):
        agents_root = (
            self.project_path / ".agents"
        )

        agents_root.mkdir(
            parents=True,
            exist_ok=True,
        )

        index_file = agents_root / "README.md"

        skill_entries = []

        for plan in skill_plans:
            skill_entries.append(
                f"""### `{plan.name}`

**Domain:** {plan.domain}

**Purpose:** {plan.purpose}

**Trigger:** {plan.trigger}

**Skill file:** `skills/{plan.name}/SKILL.md`
"""
            )

        skills_content = "\n".join(
            skill_entries
        )

        content = f"""# Repository Agent Package

This directory contains repository-specific agent
instructions generated from project evidence.

## How to Use

Before investigating or modifying the repository:

1. Identify the task domain.
2. Check the available skills below.
3. Open the matching `SKILL.md`.
4. Start with the repository paths and workflow
   documented by that skill.
5. Expand outside the skill boundary only when direct
   repository evidence requires it.

## Available Skills

{skills_content}

## Package Boundary

Files inside `.agentscaffold/` are generated agent guidance.

They do not replace application source code, runtime
configuration, or project documentation.
"""

        index_file.write_text(
            content,
            encoding="utf-8",
        )

        return str(
            index_file.relative_to(
                self.project_path
            )
        )