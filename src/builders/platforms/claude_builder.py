import json
from typing import Dict
from builders.base_builder import BasePluginBuilder, PluginPackage
from builders.plugin_registry import PluginBuilderRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PluginBuilderRegistry.register
class ClaudePluginBuilder(BasePluginBuilder):
    @property
    def plugin_id(self) -> str:
        return "claude"

    @property
    def plugin_name(self) -> str:
        return "Claude Code Plugin"

    @property
    def manifest_filename(self) -> str:
        return ".claude-plugin/plugin.json"

    def build(self, knowledge: UniversalKnowledgeModel) -> PluginPackage:
        files = {}
        graph = knowledge.graph

        # 1. Official Claude Plugin Manifest: .claude-plugin/plugin.json
        manifest = {
            "name": f"{graph.project_name.lower().replace(' ', '-')}-claude-plugin",
            "version": "1.0.0",
            "description": f"Claude Code Agent Plugin for {graph.project_name}",
            "author": "AgentScaffold",
            "entrypoint": "CLAUDE.md"
        }
        files[self.manifest_filename] = json.dumps(manifest, indent=2)

        # 2. Root CLAUDE.md guidelines & cheat sheet
        cmds_sec = ""
        if not isinstance(graph.developer_workflows, list):
            if graph.developer_workflows.local_setup:
                cmds_sec += f"- **Setup**: `{graph.developer_workflows.local_setup}`\n"
            if graph.developer_workflows.building:
                for c in graph.developer_workflows.building:
                    cmds_sec += f"- **Build**: `{c.command}` ({c.description})\n"
            if graph.developer_workflows.testing:
                for c in graph.developer_workflows.testing:
                    cmds_sec += f"- **Test**: `{c.command}` ({c.description})\n"

        files["CLAUDE.md"] = f"""# CLAUDE.md Guidelines for {graph.project_name}

## Project Overview
{knowledge.business_overview}

## Core Philosophy & Soul Rules
{knowledge.soul}

## Essential Commands
{cmds_sec}

## Contributing Guidelines
{knowledge.contributing}

## Task Skills
Skills are stored in `.claude/skills/` and will activate automatically based on task context.
"""

        # 3. Modular Claude Code Skills: .claude/skills/<name>/SKILL.md
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            trig = "\n".join(f"- {t}" for t in skill.triggers)
            steps = "\n".join(f"- {s}" for s in skill.investigation_steps)

            files[f".claude/skills/{safe_name}/SKILL.md"] = f"""---
name: {skill.name}
description: {skill.description}
when_to_use: {skill.triggers[0] if skill.triggers else 'When requested.'}
---
# {skill.name}

## Overview
{skill.description}

## When to Use
{trig}

## Instructions
{steps}
"""

        # 4. GETTING_STARTED.md Onboarding Guide
        files["GETTING_STARTED.md"] = f"""# GETTING_STARTED.md - AI Agent Package Onboarding Guide

Congratulations! You have successfully generated an AI Agent Package for **{graph.project_name}** using AgentScaffold.

This package empowers **Claude Code** to understand your repository dynamically.

---

## 📂 What Was Generated

We have generated **10 universal skills** and custom workflows for this project.

### 1. Root Guidelines
- **`CLAUDE.md`**: Main instructions, setup commands, and contributing rules loaded on boot.

### 2. Workspace Directories
- **`.claude-plugin/plugin.json`**: Official Claude configuration manifest.
- **`.claude/skills/`**: 10 universal skills (`intent`, `investigate`, `plan-eng-review`, `qa`, `update-packages`, etc.).

---

## 🚀 How to Use Them

### 🧠 If using Claude Code (CLI):
1. Install the Claude CLI tool.
2. Open your terminal in this repository folder.
3. Run `claude`.
4. Claude automatically discovers `.claude-plugin/plugin.json` and loads `CLAUDE.md` on boot.
5. Start asking coding prompts!

---

## 🌿 Repository Sync & Best Practices

1. **What to Commit**: Commit all `.md` and configuration folders (`.claude-plugin/`, `.claude/`) to your Git repository.
2. **When to Update**: The **`update-packages`** skill is active! Simply instruct Claude:
   > *"Update the agent rules snapshot to reflect my new changes."*
   Claude will update the workspace configuration on the fly!
"""

        return PluginPackage(
            plugin_id=self.plugin_id,
            plugin_name=self.plugin_name,
            manifest_filename=self.manifest_filename,
            files=files
        )
