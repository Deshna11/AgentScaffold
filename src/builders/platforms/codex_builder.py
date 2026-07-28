import json
from typing import Dict
from builders.base_builder import BasePluginBuilder, PluginPackage
from builders.plugin_registry import PluginBuilderRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PluginBuilderRegistry.register
class CodexPluginBuilder(BasePluginBuilder):
    @property
    def plugin_id(self) -> str:
        return "codex"

    @property
    def plugin_name(self) -> str:
        return "Codex / AGY Plugin"

    @property
    def manifest_filename(self) -> str:
        return ".agentscaffold/plugin.json"

    def build(self, knowledge: UniversalKnowledgeModel) -> PluginPackage:
        files = {}
        graph = knowledge.graph

        # 1. Official Plugin Manifest: .agentscaffold/plugin.json
        manifest = {
            "name": f"{graph.project_name.lower().replace(' ', '-')}-agent-plugin",
            "version": "1.0.0",
            "description": f"Codex / AGY Agent Plugin for {graph.project_name}",
            "entrypoint": "AGENTS.md",
            "capabilities": ["skills", "workflows", "architecture", "engineering_guide", "soul", "plans"]
        }
        files[self.manifest_filename] = json.dumps(manifest, indent=2)

        # 2. AGENTS.md
        files["AGENTS.md"] = f"""# AGENTS.md - Instructions for {graph.project_name}

This repository is powered by a Codex / AGY Agent Plugin.

## Reference Core Guides
1. Read [BUSINESS_OVERVIEW.md](file:///BUSINESS_OVERVIEW.md) for business context.
2. Read [BUSINESS_DOMAIN_CONTEXT.md](file:///BUSINESS_DOMAIN_CONTEXT.md) for key terminology glossary.
3. Read [ARCHITECTURE.md](file:///ARCHITECTURE.md) for system components & tech stack.
4. Read [ENGINEERING.md](file:///ENGINEERING.md) & [CONTRIBUTING.md](file:///CONTRIBUTING.md) for build, run, and review standards.
5. Read [SOUL.md](file:///SOUL.md) for core agent rules of engagement.
6. Consult [PLANS.md](file:///PLANS.md) for target roadmap of execution tasks.
"""

        # 3. BUSINESS_OVERVIEW.md
        files["BUSINESS_OVERVIEW.md"] = f"""# Business Overview

## Project Name
{graph.project_name}

## Business Context
{knowledge.business_overview}
"""

        # 4. BUSINESS_DOMAIN_CONTEXT.md
        files["BUSINESS_DOMAIN_CONTEXT.md"] = f"""# Business Domain Context

## Terminology Glossary
{knowledge.business_domain_context}
"""

        # 5. ARCHITECTURE.md
        patterns_list = "\n".join(f"- {p}" for p in graph.architecture.patterns)
        comp_sec = "".join(f"### {c.name}\n*Purpose*: {c.purpose}\n\n" for c in graph.architecture.components)
        tech_table = "| Category | Details |\n| :--- | :--- |\n"
        if isinstance(graph.architecture.tech_stack, dict):
            for cat, items in graph.architecture.tech_stack.items():
                tech_table += f"| **{cat.capitalize()}** | {'<br>'.join(items)} |\n"
        else:
            grouped = {}
            for item in graph.architecture.tech_stack:
                grouped.setdefault(item.category, []).append(f"{item.name}: {item.description}")
            for cat, items in grouped.items():
                tech_table += f"| **{cat.capitalize()}** | {'<br>'.join(items)} |\n"

        files["ARCHITECTURE.md"] = f"""# System Architecture

## Patterns
{patterns_list}

## Components
{comp_sec}

## Tech Stack
{tech_table}
"""

        # 6. ENGINEERING.md
        files["ENGINEERING.md"] = f"""# Engineering Guide

## Build and Run Guidelines
{knowledge.engineering_guide}
"""

        # 7. CONTRIBUTING.md
        files["CONTRIBUTING.md"] = f"""# Contributing Standards

## Code Quality and Style Guidelines
{knowledge.contributing}
"""

        # 8. PLANS.md
        files["PLANS.md"] = f"""# Plans and Milestones

## Roadmap
{knowledge.plans}
"""

        # 9. SOUL.md
        files["SOUL.md"] = f"""# System Soul

## Core Philosophy and Agent Rules of Engagement
{knowledge.soul}
"""

        # 10. Workflows
        for wf in graph.critical_workflows:
            safe_name = wf.name.lower().replace(" ", "_").replace("-", "_")
            files[f".agentscaffold/workflows/{safe_name}.md"] = f"# Workflow: {wf.name}\n\n*Trigger*: {wf.trigger}"

        # 11. Skills
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            trig = "\n".join(f"- {t}" for t in skill.triggers)
            steps = "\n".join(f"- {s}" for s in skill.investigation_steps)
            files[f".agentscaffold/skills/{safe_name}/SKILL.md"] = f"---\nname: {skill.name}\ndescription: {skill.description}\n---\n# {skill.name}\n\n## Triggers\n{trig}\n\n## Steps\n{steps}"

        # 12. GETTING_STARTED.md Onboarding Guide
        files["GETTING_STARTED.md"] = f"""# GETTING_STARTED.md - AI Agent Package Onboarding Guide

Congratulations! You have successfully generated an AI Agent Package for **{graph.project_name}** using AgentScaffold.

This package empowers AI coding tools to understand your repository dynamically.

---

## 📂 What Was Generated

We have generated **10 universal skills**, technology guides, and business concepts for this project.

### 1. Root Files (Knowledge Layer)
- **`AGENTS.md`**: Entrypoint routing instructions for AI assistants.
- **`BUSINESS_OVERVIEW.md`**: Understands high-level business goals and context.
- **`BUSINESS_DOMAIN_CONTEXT.md`**: Project-specific domain terminology glossary.
- **`ARCHITECTURE.md`**: Maps system components, patterns, and tech stack.
- **`ENGINEERING.md`**: Specific build, run, and test rules.
- **`CONTRIBUTING.md`**: Standard style and code review practices.
- **`PLANS.md`**: Target roadmaps and milestones.
- **`SOUL.md`**: Tone, rules of engagement, and coding aesthetics.

### 2. Workspace Directories (Skills & Workflows)
- **`.agentscaffold/plugin.json`**: Official Codex configuration manifest.
- **`.agentscaffold/workflows/`**: Mermaid sequence diagrams for critical request paths.
- **`.agentscaffold/skills/`**: 10 universal skills (`intent`, `investigate`, `plan-eng-review`, `qa`, `update-packages`, etc.).

---

## 🚀 How to Use Them

### 🤖 If using Codex / AGY CLI:
1. Open your terminal in this repository.
2. The agent automatically discovers `.agentscaffold/plugin.json` and loads `AGENTS.md` on boot.
3. Start coding! The agent will use these guides.

### 🧠 If using Claude Code (CLI):
1. Install Claude CLI.
2. Run `claude` inside this folder. It automatically loads `CLAUDE.md`.

### 🎯 If using Cursor:
1. Open this repository in Cursor.
2. All rules inside `.cursor/rules/` will apply automatically as you compose code.

---

## 🌿 Repository Sync & Best Practices

1. **What to Commit**: Commit all `.md` and configuration folders (`.agentscaffold/`, `.cursor/rules/`, `.claude/`, etc.) to your Git repository.
2. **What to Edit**: You can edit `PLANS.md` or `SOUL.md` manually to tell the AI agent your custom coding guidelines or roadmap.
3. **When to Update**: The **`update-packages`** skill is active! Simply instruct your AI agent:
   > *"Update the agent rules snapshot to reflect my new changes."*
   The agent will update the workspace configuration on the fly!
"""

        return PluginPackage(
            plugin_id=self.plugin_id,
            plugin_name=self.plugin_name,
            manifest_filename=self.manifest_filename,
            files=files
        )
