from typing import Dict
from builders.base_builder import BasePluginBuilder, PluginPackage
from builders.plugin_registry import PluginBuilderRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PluginBuilderRegistry.register
class CursorPluginBuilder(BasePluginBuilder):
    @property
    def plugin_id(self) -> str:
        return "cursor"

    @property
    def plugin_name(self) -> str:
        return "Cursor Rules Package"

    @property
    def manifest_filename(self) -> str:
        return ".cursor/rules/architecture.mdc"

    def build(self, knowledge: UniversalKnowledgeModel) -> PluginPackage:
        files = {}
        graph = knowledge.graph

        # 1. Legacy Root Fallback: .cursorrules
        files[".cursorrules"] = f"""# Cursor Rules for {graph.project_name}
{knowledge.business_overview}
Patterns: {", ".join(graph.architecture.patterns)}
"""

        # 2. Modern Modular Rules: .cursor/rules/architecture.mdc
        files[".cursor/rules/architecture.mdc"] = f"""---
description: System Architecture & Tech Stack Rules
alwaysApply: true
globs: ["*"]
---
# System Architecture

## Overview
{knowledge.business_overview}

## Architecture Patterns
- {", ".join(graph.architecture.patterns)}
"""

        # 3. Soul / Behavioral Rules: .cursor/rules/soul.mdc
        files[".cursor/rules/soul.mdc"] = f"""---
description: Core Agent Soul and Rules of Engagement
alwaysApply: true
globs: ["*"]
---
# System Soul

## Behavioral Guidelines
{knowledge.soul}
"""

        # 4. Developer Workflows & Contributing: .cursor/rules/developer-workflows.mdc
        files[".cursor/rules/developer-workflows.mdc"] = f"""---
description: Build, Run, Test, and Contributing Guidelines
alwaysApply: false
globs: ["*"]
---
# Developer Workflows

## Engineering & Execution
{knowledge.engineering_guide}

## Contributing & Reviews
{knowledge.contributing}
"""

        # 5. Modular Skill rules
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            globs_str = ", ".join(f'"{f}"' for f in skill.relevant_files) if skill.relevant_files else '"*"'
            steps = "\n".join(f"- {s}" for s in skill.investigation_steps)

            files[f".cursor/rules/{safe_name}.mdc"] = f"""---
description: {skill.description}
alwaysApply: false
globs: [{globs_str}]
---
# Skill: {skill.name}

## Instructions
{steps}
"""

        # 6. GETTING_STARTED.md Onboarding Guide
        files["GETTING_STARTED.md"] = f"""# GETTING_STARTED.md - AI Agent Package Onboarding Guide

Congratulations! You have successfully generated an AI Agent Package for **{graph.project_name}** using AgentScaffold.

This package empowers **Cursor** to understand your repository dynamically.

---

## 📂 What Was Generated

We have generated **10 universal skills** and workspace rules for this project.

### 1. Root Files
- **`.cursorrules`**: Legacy root rule instructions.

### 2. Workspace Directories
- **`.cursor/rules/architecture.mdc`**: Unified system architecture rules.
- **`.cursor/rules/soul.mdc`**: Behavioral rules of engagement and styling rules.
- **`.cursor/rules/developer-workflows.mdc`**: Specific build, run, test, and PR review guides.
- **`.cursor/rules/*.mdc`**: 10 universal skills (`intent`, `investigate`, `plan-eng-review`, `qa`, `update-packages`, etc.) triggered by glob patterns.

---

## 🚀 How to Use Them

### 🎯 If using Cursor:
1. Open this repository folder in Cursor.
2. Open Cursor Chat (`Ctrl + L` or `Cmd + L`) or Composer (`Ctrl + I` or `Cmd + I`).
3. Cursor automatically loads and applies the rules inside `.cursor/rules/` matching the files you edit.
4. Try asking:
   > *"How do I run tests in this project?"*
   Cursor will read `developer-workflows.mdc` automatically and explain the test commands.

---

## 🌿 Repository Sync & Best Practices

1. **What to Commit**: Commit all `.mdc` files and `.cursorrules` to your Git repository so your entire team gets the same rules!
2. **When to Update**: The **`update-packages`** skill is active! Simply instruct Cursor in chat:
   > *"Update the Cursor rules to reflect my new file additions."*
   Cursor will rewrite or add rules automatically!
"""

        return PluginPackage(
            plugin_id=self.plugin_id,
            plugin_name=self.plugin_name,
            manifest_filename=self.manifest_filename,
            files=files
        )
