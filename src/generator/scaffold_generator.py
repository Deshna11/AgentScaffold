from pathlib import Path
from typing import Any

class ScaffoldGenerator:
    def __init__(self, project_path: Path, scan_result: Any, graph: Any):
        self.project_path = Path(project_path).resolve()
        self.scan_result = scan_result
        self.graph = graph  # Validated KnowledgeGraph Pydantic model

    def generate(self) -> dict:
        self.create_directories()
        
        generated_files = []
        
        agents_file = self.create_agents_file()
        generated_files.append(agents_file)
        
        overview_file = self.create_project_overview()
        generated_files.append(overview_file)
        
        architecture_file = self.create_architecture()
        generated_files.append(architecture_file)
        
        engineering_file = self.create_engineering_guide()
        generated_files.append(engineering_file)
        
        workflow_files = self.create_workflow_docs()
        generated_files.extend(workflow_files)
        
        return {
            "generated_files": generated_files,
            "agent_instruction_file": agents_file,
            "project_overview": overview_file,
            "architecture": architecture_file,
            "engineering_guide": engineering_file,
            "workflows": workflow_files,
        }

    def create_directories(self):
        directories = [
            ".agentscaffold",
            ".agentscaffold/workflows",
            ".agentscaffold/skills",
        ]
        for directory in directories:
            (self.project_path / directory).mkdir(parents=True, exist_ok=True)

    def create_agents_file(self) -> str:
        destination = self.project_path / "AGENTS.md"
        content = """# Agent Instructions

This repository contains a project-specific AgentScaffold plugin.

## Goal

Avoid broad repository exploration when a relevant project map or task-specific skill can narrow the investigation.

## Task Routing

Before deeply exploring the repository:

1. Read `.agentscaffold/PROJECT_OVERVIEW.md`.
2. Identify the project area most relevant to the user's task.
3. Check `.agentscaffold/skills/` for a task-specific skill whose trigger matches the request.
4. If a justified skill exists, follow its investigation or implementation path.
5. Inspect repository evidence and verify assumptions before modifying source code.

## Context Discipline

- Do not read unrelated project areas without evidence that they are relevant.
- Prefer targeted search and file inspection.
- Do not load every skill for every task.
- Use only the skill relevant to the current task.
- Expand investigation scope only when current evidence is insufficient.
- Repository source code is the final source of truth.

## Skill Rules

Skills provide project-specific routing and procedures.

A skill may define:

- task triggers
- relevant project areas
- investigation starting points
- known execution flow
- diagnostic signals
- validation steps
- areas that should not be inspected initially

Skills are guidance, not unquestionable truth.

If repository evidence contradicts a skill, follow repository evidence.

## Safety

- Do not invent project behaviour.
- Do not invent commands.
- Do not modify unrelated files.
- Do not assume architecture from file or directory names alone.
"""
        destination.write_text(content, encoding="utf-8")
        return "AGENTS.md"

    def create_project_overview(self) -> str:
        destination = self.project_path / ".agentscaffold" / "PROJECT_OVERVIEW.md"
        
        concepts_table = "| Term / Concept | Description |\n| :--- | :--- |\n"
        for concept in self.graph.business_domain.key_concepts:
            concepts_table += f"| **{concept.term}** | {concept.description} |\n"
            
        content = f"""# Project Overview - {self.graph.project_name}

This document outlines the core business domain and context of the repository.

## Business Context

{self.graph.business_domain.business_context}

## Key Business Concepts

{concepts_table}
"""
        destination.write_text(content, encoding="utf-8")
        return ".agentscaffold/PROJECT_OVERVIEW.md"

    def create_architecture(self) -> str:
        destination = self.project_path / ".agentscaffold" / "ARCHITECTURE.md"
        
        patterns_list = "\n".join(f"- {pattern}" for pattern in self.graph.architecture.patterns)
        
        components_section = ""
        for comp in self.graph.architecture.components:
            if isinstance(comp.responsibilities, list):
                resps = "\n".join(f"  - {resp}" for resp in comp.responsibilities)
            else:
                resps = "\n".join(f"  - {r.strip()}" for r in comp.responsibilities.split(","))
            components_section += f"### {comp.name}\n\n*Purpose*: {comp.purpose}\n\n*Responsibilities*:\n{resps}\n\n"
            
        tech_table = "| Category | Tech / Details |\n| :--- | :--- |\n"
        if isinstance(self.graph.architecture.tech_stack, dict):
            for category, items in self.graph.architecture.tech_stack.items():
                items_str = "<br>".join(f"- {item}" for item in items)
                tech_table += f"| **{category.capitalize()}** | {items_str} |\n"
        else:
            grouped = {}
            for item in self.graph.architecture.tech_stack:
                grouped.setdefault(item.category, []).append(f"{item.name}: {item.description}")
            for category, items in grouped.items():
                items_str = "<br>".join(f"- {item}" for item in items)
                tech_table += f"| **{category.capitalize()}** | {items_str} |\n"

        mermaid_diag = ""
        if self.graph.architecture.mermaid_architecture:
            mermaid_diag = f"## Architecture Flow Diagram\n\n```mermaid\n{self.graph.architecture.mermaid_architecture}\n```\n"

        content = f"""# Repository Architecture

This document describes the technical architecture and component layout of the project.

## Architecture Patterns

{patterns_list}

{mermaid_diag}
## Main System Components

{components_section}
## Technology Stack

{tech_table}
"""
        destination.write_text(content, encoding="utf-8")
        return ".agentscaffold/ARCHITECTURE.md"

    def create_engineering_guide(self) -> str:
        destination = self.project_path / ".agentscaffold" / "ENGINEERING_GUIDE.md"
        
        workflows_section = ""
        
        if isinstance(self.graph.developer_workflows, list):
            for wf in self.graph.developer_workflows:
                steps = "\n".join(f"{i}. {step}" for i, step in enumerate(wf.steps, 1))
                workflows_section += f"### Workflow: {wf.name}\n\n*Steps*:\n{steps}\n\n"
        else:
            workflows_section = f"### Local Setup\n\n{self.graph.developer_workflows.local_setup or 'Default setup steps'}\n\n"
            
            def format_commands(title: str, cmds: list) -> str:
                sect = f"### {title}\n\n"
                if not cmds:
                    return ""
                for cmd in cmds:
                    apps = ", ".join(cmd.applies_to)
                    sect += f"* **Command**: `{cmd.command}`\n  * Description: {cmd.description}\n  * Applies to: {apps}\n\n"
                return sect

            workflows_section += format_commands("Building Projects", self.graph.developer_workflows.building or [])
            workflows_section += format_commands("Running Projects", self.graph.developer_workflows.running or [])
            workflows_section += format_commands("Testing Projects", self.graph.developer_workflows.testing or [])

        conventions_list = ""
        for conv in self.graph.conventions_and_practices:
            if isinstance(conv, str):
                conventions_list += f"- {conv}\n"
            else:
                conventions_list += f"- **{conv.name}**: {conv.description}\n"

        content = f"""# Engineering Guide & Developer Workflows

This document captures standard engineering practices, conventions, and operational workflows inside this repository.

## Developer Workflows

{workflows_section}
## Coding Conventions & Engineering Practices

{conventions_list}
"""
        destination.write_text(content, encoding="utf-8")
        return ".agentscaffold/ENGINEERING_GUIDE.md"

    def create_workflow_docs(self) -> list:
        generated = []
        for wf in self.graph.critical_workflows:
            safe_name = wf.name.lower().replace(" ", "_").replace("-", "_")
            filename = f".agentscaffold/workflows/{safe_name}.md"
            destination = self.project_path / filename
            
            steps_section = ""
            for idx, step in enumerate(wf.steps, 1):
                steps_section += f"#### Step {idx}: {step.component}\n\n*Role*: {step.role}\n\n"

            diagram_section = ""
            if wf.diagram:
                diagram_section = f"### Flow Diagram\n\n```mermaid\n{wf.diagram}\n```\n"

            content = f"""# Workflow: {wf.name}

This document details the lifecycle and sequence of a critical workflow.

## Trigger & Starting Point

*Trigger*: {wf.trigger}

{diagram_section}
## Steps Execution Flow

{steps_section}
"""
            destination.write_text(content, encoding="utf-8")
            generated.append(filename)
        return generated