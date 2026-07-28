from typing import Dict
from generator.base_generator import BasePlatformGenerator
from generator.platform_registry import PlatformRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PlatformRegistry.register
class ClaudeCodeGenerator(BasePlatformGenerator):
    @property
    def platform_id(self) -> str:
        return "claude"

    @property
    def platform_name(self) -> str:
        return "Claude Code"

    def generate(self, knowledge: UniversalKnowledgeModel) -> Dict[str, str]:
        files = {}
        graph = knowledge.graph

        # Extract Build / Run / Test commands for CLAUDE.md cheat sheet
        cmds_sec = ""
        if isinstance(graph.developer_workflows, list):
            for wf in graph.developer_workflows:
                cmds_sec += f"### {wf.name}\n" + "\n".join(f"- {s}" for s in wf.steps) + "\n\n"
        else:
            if graph.developer_workflows.local_setup:
                cmds_sec += f"- **Setup**: `{graph.developer_workflows.local_setup}`\n"
            if graph.developer_workflows.building:
                for c in graph.developer_workflows.building:
                    cmds_sec += f"- **Build**: `{c.command}` ({c.description})\n"
            if graph.developer_workflows.running:
                for c in graph.developer_workflows.running:
                    cmds_sec += f"- **Run**: `{c.command}` ({c.description})\n"
            if graph.developer_workflows.testing:
                for c in graph.developer_workflows.testing:
                    cmds_sec += f"- **Test**: `{c.command}` ({c.description})\n"

        conventions_sec = ""
        for conv in graph.conventions_and_practices:
            if isinstance(conv, str):
                conventions_sec += f"- {conv}\n"
            else:
                conventions_sec += f"- **{conv.name}**: {conv.description}\n"

        files["CLAUDE.md"] = f"""# CLAUDE.md Guidelines for {graph.project_name}

## Project Overview
{graph.business_domain.business_context}

## Essential Commands
{cmds_sec}

## Architecture & Code Style
- **Patterns**: {", ".join(graph.architecture.patterns)}
- **Key Conventions**:
{conventions_sec}

## Task Routing
- Consult task skills in `.claude/skills/` before attempting major changes or refactors.
- Always run tests after making modifications.
"""

        # Renders skills into .claude/skills/
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            trig_list = "\n".join(f"- {t}" for t in skill.triggers)
            inv_list = "\n".join(f"- {s}" for s in skill.investigation_steps)
            file_list = "\n".join(f"- `{f}`" for f in skill.relevant_files)
            files[f".claude/skills/{safe_name}/SKILL.md"] = f"""# {skill.name}

## Overview
{skill.description}

## Triggers
{trig_list}

## Key Files
{file_list}

## Workflow & Investigation
{inv_list}
"""
        return files
