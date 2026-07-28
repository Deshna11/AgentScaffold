from typing import Dict
from builders.base_builder import BasePluginBuilder, PluginPackage
from builders.plugin_registry import PluginBuilderRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PluginBuilderRegistry.register
class WindsurfPluginBuilder(BasePluginBuilder):
    @property
    def plugin_id(self) -> str:
        return "windsurf"

    @property
    def plugin_name(self) -> str:
        return "Windsurf Cascade Package"

    @property
    def manifest_filename(self) -> str:
        return ".windsurf/rules/architecture.md"

    def build(self, knowledge: UniversalKnowledgeModel) -> PluginPackage:
        files = {}
        graph = knowledge.graph

        # 1. Root policy: .windsurfrules
        files[".windsurfrules"] = f"""# Windsurf Policy for {graph.project_name}

<business_domain>
{knowledge.business_overview}
</business_domain>

<patterns>
{", ".join(graph.architecture.patterns)}
</patterns>
"""

        # 2. Workspace rule: .windsurf/rules/architecture.md
        comp_str = "\n".join(f"- **{c.name}**: {c.purpose}" for c in graph.architecture.components)
        files[self.manifest_filename] = f"""# Architecture & Components

<overview>
{knowledge.business_overview}
</overview>

<components>
{comp_str}
</components>
"""

        # 3. Soul Rules: .windsurf/rules/soul.md
        files[".windsurf/rules/soul.md"] = f"""# System Soul

<soul>
{knowledge.soul}
</soul>
"""

        # 4. XML Tagged Skill Rules: .windsurf/rules/skills/<skill>.md
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            trig = "\n".join(f"- {t}" for t in skill.triggers)
            steps = "\n".join(f"- {s}" for s in skill.investigation_steps)

            files[f".windsurf/rules/skills/{safe_name}.md"] = f"""# {skill.name}

<triggers>
{trig}
</triggers>

<instructions>
{steps}
</instructions>
"""

            files[f".windsurf/rules/skills/{safe_name}.md"] = f"""# {skill.name}

<triggers>
{trig}
</triggers>

<instructions>
{steps}
</instructions>
"""

        # 5. GETTING_STARTED.md Onboarding Guide
        files["GETTING_STARTED.md"] = f"""# GETTING_STARTED.md - AI Agent Package Onboarding Guide

Congratulations! You have successfully generated an AI Agent Package for **{graph.project_name}** using AgentScaffold.

This package empowers **Windsurf Cascade** to understand your repository dynamically.

---

## 📂 What Was Generated

We have generated **10 universal skills** and XML workspace rules for this project.

### 1. Root Files
- **`.windsurfrules`**: Unified policy configurations.

### 2. Workspace Directories
- **`.windsurf/rules/architecture.md`**: Core system component relationships.
- **`.windsurf/rules/soul.md`**: AI guidelines and coding aesthetics.
- **`.windsurf/rules/skills/`**: 10 universal skills (`intent.md`, `investigate.md`, `update-packages.md`, etc.).

---

## 🚀 How to Use Them

### 🎯 If using Windsurf (Cascade):
1. Open this repository folder in Windsurf.
2. Open Cascade Chat (`Ctrl + L` or `Cmd + L`).
3. Cascade automatically loads and applies the rules inside `.windsurf/rules/` matching the context.
4. Try asking:
   > *"How do I run tests in this project?"*
   Cascade will read the workspace rules automatically.

---

## 🌿 Repository Sync & Best Practices

1. **What to Commit**: Commit all `.windsurf/` files and folders to your Git repository.
2. **When to Update**: The **`update-packages`** skill is active! Simply trigger it inside Windsurf.
"""

        return PluginPackage(
            plugin_id=self.plugin_id,
            plugin_name=self.plugin_name,
            manifest_filename=self.manifest_filename,
            files=files
        )
