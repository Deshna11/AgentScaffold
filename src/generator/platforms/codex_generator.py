from typing import Dict
from generator.base_generator import BasePlatformGenerator
from generator.platform_registry import PlatformRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PlatformRegistry.register
class CodexGenerator(BasePlatformGenerator):
    @property
    def platform_id(self) -> str:
        return "codex"

    @property
    def platform_name(self) -> str:
        return "Codex / AGY"

    def generate(self, knowledge: UniversalKnowledgeModel) -> Dict[str, str]:
        files = {}
        graph = knowledge.graph

        # 1. AGENTS.md
        files["AGENTS.md"] = """# Agent Instructions

This repository contains a project-specific AgentScaffold package.

## Goal
Avoid broad repository exploration when a relevant project map or task-specific skill can narrow the investigation.

## Task Routing
1. Read `.agentscaffold/PROJECT_OVERVIEW.md`.
2. Identify the project area most relevant to the user's task.
3. Check `.agentscaffold/skills/` for a task-specific skill whose trigger matches the request.
4. If a justified skill exists, follow its investigation or implementation path.
5. Inspect repository evidence and verify assumptions before modifying source code.

## Context Discipline
- Do not read unrelated project areas without evidence that they are relevant.
- Prefer targeted search and file inspection.
- Do not load every skill for every task.
"""

        # 2. PROJECT_OVERVIEW.md
        concepts_table = "| Term / Concept | Description |\n| :--- | :--- |\n"
        for concept in graph.business_domain.key_concepts:
            concepts_table += f"| **{concept.term}** | {concept.description} |\n"

        files[".agentscaffold/PROJECT_OVERVIEW.md"] = f"""# Project Overview - {graph.project_name}

## Business Context
{graph.business_domain.business_context}

## Key Business Concepts
{concepts_table}
"""

        # 3. ARCHITECTURE.md
        patterns_list = "\n".join(f"- {p}" for p in graph.architecture.patterns)
        components_sec = ""
        for comp in graph.architecture.components:
            if isinstance(comp.responsibilities, list):
                resps = "\n".join(f"  - {r}" for r in comp.responsibilities)
            else:
                resps = "\n".join(f"  - {r.strip()}" for r in comp.responsibilities.split(","))
            components_sec += f"### {comp.name}\n\n*Purpose*: {comp.purpose}\n\n*Responsibilities*:\n{resps}\n\n"

        tech_table = "| Category | Details |\n| :--- | :--- |\n"
        if isinstance(graph.architecture.tech_stack, dict):
            for cat, items in graph.architecture.tech_stack.items():
                items_str = "<br>".join(f"- {i}" for i in items)
                tech_table += f"| **{cat.capitalize()}** | {items_str} |\n"
        else:
            grouped = {}
            for item in graph.architecture.tech_stack:
                grouped.setdefault(item.category, []).append(f"{item.name}: {item.description}")
            for cat, items in grouped.items():
                items_str = "<br>".join(f"- {i}" for i in items)
                tech_table += f"| **{cat.capitalize()}** | {items_str} |\n"

        mermaid_diag = ""
        if graph.architecture.mermaid_architecture:
            mermaid_diag = f"## Architecture Flow Diagram\n\n```mermaid\n{graph.architecture.mermaid_architecture}\n```\n"

        files[".agentscaffold/ARCHITECTURE.md"] = f"""# Repository Architecture

## Patterns
{patterns_list}

{mermaid_diag}
## Components
{components_sec}

## Tech Stack
{tech_table}
"""

        # 4. ENGINEERING_GUIDE.md
        workflows_sec = ""
        if isinstance(graph.developer_workflows, list):
            for wf in graph.developer_workflows:
                steps = "\n".join(f"{i}. {s}" for i, s in enumerate(wf.steps, 1))
                workflows_sec += f"### {wf.name}\n\n{steps}\n\n"
        else:
            workflows_sec = f"### Local Setup\n\n{graph.developer_workflows.local_setup or 'Default setup steps'}\n\n"
            def format_cmds(title, cmds):
                if not cmds:
                    return ""
                sect = f"### {title}\n\n"
                for cmd in cmds:
                    sect += f"* **Command**: `{cmd.command}`\n  * Description: {cmd.description}\n"
                return sect + "\n"
            workflows_sec += format_cmds("Building", graph.developer_workflows.building or [])
            workflows_sec += format_cmds("Running", graph.developer_workflows.running or [])
            workflows_sec += format_cmds("Testing", graph.developer_workflows.testing or [])

        conventions_list = ""
        for conv in graph.conventions_and_practices:
            if isinstance(conv, str):
                conventions_list += f"- {conv}\n"
            else:
                conventions_list += f"- **{conv.name}**: {conv.description}\n"

        files[".agentscaffold/ENGINEERING_GUIDE.md"] = f"""# Engineering Guide

## Workflows
{workflows_sec}

## Conventions
{conventions_list}
"""

        # 5. Workflows
        for wf in graph.critical_workflows:
            safe_name = wf.name.lower().replace(" ", "_").replace("-", "_")
            steps_sec = "".join(f"#### Step {i}: {s.component}\n*Role*: {s.role}\n\n" for i, s in enumerate(wf.steps, 1))
            diag_sec = f"```mermaid\n{wf.diagram}\n```\n" if wf.diagram else ""
            files[f".agentscaffold/workflows/{safe_name}.md"] = f"# Workflow: {wf.name}\n\n*Trigger*: {wf.trigger}\n\n{diag_sec}\n{steps_sec}"

        # 6. Skills
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            trig_list = "\n".join(f"- {t}" for t in skill.triggers)
            inv_list = "\n".join(f"- {s}" for s in skill.investigation_steps)
            file_list = "\n".join(f"- `{f}`" for f in skill.relevant_files)
            files[f".agentscaffold/skills/{safe_name}/SKILL.md"] = f"""---
name: {skill.name}
description: {skill.description}
category: {skill.category}
---

# Skill: {skill.name}

## Task Triggers
{trig_list}

## Relevant Files
{file_list}

## Investigation Path
{inv_list}
"""
        return files
