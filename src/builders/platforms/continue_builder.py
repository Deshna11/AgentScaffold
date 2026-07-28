from typing import Dict
from builders.base_builder import BasePluginBuilder, PluginPackage
from builders.plugin_registry import PluginBuilderRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PluginBuilderRegistry.register
class ContinuePluginBuilder(BasePluginBuilder):
    @property
    def plugin_id(self) -> str:
        return "continue"

    @property
    def plugin_name(self) -> str:
        return "Continue.dev Plugin"

    @property
    def manifest_filename(self) -> str:
        return ".continue/config.yaml"

    def build(self, knowledge: UniversalKnowledgeModel) -> PluginPackage:
        files = {}
        graph = knowledge.graph

        # 1. Official Continue Configuration Manifest: .continue/config.yaml
        yaml_content = f"""name: {graph.project_name} Agent Package
version: 1.0.0
schema: v1
rules:
  - name: Architecture Guidelines
    globs: ["**/*"]
  - name: Soul Guidelines
    globs: ["**/*"]
prompts:
"""
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            yaml_content += f"""  - name: {safe_name}
    description: {skill.description}
"""

        files[self.manifest_filename] = yaml_content

        # 2. Modular Rules: .continue/rules/architecture.md
        files[".continue/rules/architecture.md"] = f"""---
name: Architecture Guidelines
globs: ["**/*"]
---
# System Architecture for {graph.project_name}

{knowledge.business_overview}

Patterns: {", ".join(graph.architecture.patterns)}
"""

        # 3. Soul Rules: .continue/rules/soul.md
        files[".continue/rules/soul.md"] = f"""---
name: Soul Guidelines
globs: ["**/*"]
---
# System Soul

{knowledge.soul}
"""

        # 4. Modular Prompt Templates: .continue/prompts/<skill>.prompt
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            steps = "\n".join(f"- {s}" for s in skill.investigation_steps)

            files[f".continue/prompts/{safe_name}.prompt"] = f"""---
name: {skill.name}
description: {skill.description}
---
# {skill.name}

## Instructions
{steps}
"""

        # 5. GETTING_STARTED.md Onboarding Guide
        files["GETTING_STARTED.md"] = f"""# GETTING_STARTED.md - AI Agent Package Onboarding Guide

Congratulations! You have successfully generated an AI Agent Package for **{graph.project_name}** using AgentScaffold.

This package empowers **Continue.dev** to understand your repository dynamically.

---

## 📂 What Was Generated

We have generated **10 universal skills** and custom prompt rules for this project.

### 1. Workspace Rules
- **`.continue/config.yaml`**: Main configuration linking rules and custom prompt shortcuts.
- **`.continue/rules/architecture.md`**: Core system architecture patterns.
- **`.continue/rules/soul.md`**: AI guidelines and coding aesthetics.

### 2. Workspace Prompt Templates
- **`.continue/prompts/`**: 10 modular prompt shortcuts (`intent.prompt`, `investigate.prompt`, `update-packages.prompt`, etc.).

---

## 🚀 How to Use Them

### 🎯 If using Continue extension (VS Code / JetBrains):
1. Open this repository folder in your IDE.
2. In the Continue sidebar chat panel, type `/` to see custom prompt templates.
3. Select any template (e.g. `/investigate` or `/qa`) to invoke the generated workspace skills.
4. Continue will automatically consult the rules inside `.continue/rules/` for all prompts.

---

## 🌿 Repository Sync & Best Practices

1. **What to Commit**: Commit all `.continue/` files and folders to your Git repository.
2. **When to Update**: The **`update-packages`** skill is active! Simply trigger the `/update-packages` prompt in the Continue sidebar.
"""

        return PluginPackage(
            plugin_id=self.plugin_id,
            plugin_name=self.plugin_name,
            manifest_filename=self.manifest_filename,
            files=files
        )
