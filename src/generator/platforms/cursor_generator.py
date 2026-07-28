from typing import Dict
from generator.base_generator import BasePlatformGenerator
from generator.platform_registry import PlatformRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PlatformRegistry.register
class CursorGenerator(BasePlatformGenerator):
    @property
    def platform_id(self) -> str:
        return "cursor"

    @property
    def platform_name(self) -> str:
        return "Cursor"

    def generate(self, knowledge: UniversalKnowledgeModel) -> Dict[str, str]:
        files = {}
        graph = knowledge.graph

        # Root .cursorrules
        patterns_str = ", ".join(graph.architecture.patterns)
        files[".cursorrules"] = f"""# Cursor Rules for {graph.project_name}

{graph.business_domain.business_context}

## Core Rules
1. Architecture Patterns: {patterns_str}
2. Follow modular code organization and preserve existing project conventions.
3. Check rules in `.cursor/rules/` for specialized domain task guidance.
"""

        # Architecture MDC rule
        files[".cursor/rules/architecture.mdc"] = f"""---
description: System Architecture and Tech Stack Guidelines
globs: "*"
alwaysApply: true
---
# Architecture Overview

## Business Context
{graph.business_domain.business_context}

## System Architecture Patterns
{patterns_str}
"""

        # Developer Workflows MDC rule
        cmds_list = ""
        if not isinstance(graph.developer_workflows, list):
            if graph.developer_workflows.building:
                cmds_list += "### Build Commands\n" + "\n".join(f"- `{c.command}`: {c.description}" for c in graph.developer_workflows.building) + "\n\n"
            if graph.developer_workflows.testing:
                cmds_list += "### Test Commands\n" + "\n".join(f"- `{c.command}`: {c.description}" for c in graph.developer_workflows.testing) + "\n\n"

        files[".cursor/rules/developer-workflows.mdc"] = f"""---
description: Developer Workflows, Commands, and Testing Guidance
globs: "*"
alwaysApply: false
---
# Developer Workflows

{cmds_list}
"""

        # Skills as MDC rules
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            globs = ", ".join(f'"{f}"' for f in skill.relevant_files) if skill.relevant_files else '"*"'
            trig = "\n".join(f"- {t}" for t in skill.triggers)
            steps = "\n".join(f"- {s}" for s in skill.investigation_steps)

            files[f".cursor/rules/{safe_name}.mdc"] = f"""---
description: {skill.description}
globs: {globs}
alwaysApply: false
---
# Skill: {skill.name}

## When to apply
{trig}

## Instructions & Steps
{steps}
"""

        return files
