import json
from typing import Dict
from generator.base_generator import BasePlatformGenerator
from generator.platform_registry import PlatformRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PlatformRegistry.register
class ContinueGenerator(BasePlatformGenerator):
    @property
    def platform_id(self) -> str:
        return "continue"

    @property
    def platform_name(self) -> str:
        return "Continue.dev"

    def generate(self, knowledge: UniversalKnowledgeModel) -> Dict[str, str]:
        files = {}
        graph = knowledge.graph

        # .continue/config.json
        custom_prompts = [
            {
                "name": "architecture-review",
                "description": "Review architecture patterns and conventions",
                "prompt": f"Context: {graph.business_domain.business_context}\n\nPlease review the following code for alignment with overall architecture."
            }
        ]

        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            custom_prompts.append({
                "name": safe_name,
                "description": skill.description,
                "prompt": f"Perform task for skill '{skill.name}'. Triggers: {', '.join(skill.triggers)}. Steps:\n" + "\n".join(f"- {s}" for s in skill.investigation_steps)
            })

        config = {
            "customCommands": custom_prompts,
            "docs": [
                {
                    "title": f"{graph.project_name} Overview",
                    "startUrl": ".continue/prompts/project-overview.prompt"
                }
            ]
        }

        files[".continue/config.json"] = json.dumps(config, indent=2)

        # .continue/prompts/project-overview.prompt
        files[".continue/prompts/project-overview.prompt"] = f"""---
name: Project Overview
description: High-level business context and system architecture
---

# {graph.project_name} Overview

{graph.business_domain.business_context}

## Patterns
{", ".join(graph.architecture.patterns)}
"""

        # Skill prompt files
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            steps_list = "\n".join(f"- {s}" for s in skill.investigation_steps)
            files[f".continue/prompts/{safe_name}.prompt"] = f"""---
name: {skill.name}
description: {skill.description}
---

# Task Skill: {skill.name}

## Investigation Steps
{steps_list}
"""

        return files
