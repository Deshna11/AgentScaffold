from typing import Dict
from generator.base_generator import BasePlatformGenerator
from generator.platform_registry import PlatformRegistry
from models.universal_knowledge import UniversalKnowledgeModel

@PlatformRegistry.register
class WindsurfGenerator(BasePlatformGenerator):
    @property
    def platform_id(self) -> str:
        return "windsurf"

    @property
    def platform_name(self) -> str:
        return "Windsurf"

    def generate(self, knowledge: UniversalKnowledgeModel) -> Dict[str, str]:
        files = {}
        graph = knowledge.graph

        # .windsurfrules
        conventions_str = ""
        for conv in graph.conventions_and_practices:
            if isinstance(conv, str):
                conventions_str += f"- {conv}\n"
            else:
                conventions_str += f"- **{conv.name}**: {conv.description}\n"

        files[".windsurfrules"] = f"""# Windsurf Rules for {graph.project_name}

## Business Domain
{graph.business_domain.business_context}

## Core Architecture Patterns
{", ".join(graph.architecture.patterns)}

## Engineering Conventions
{conventions_str}
"""

        # .windsurf/rules/architecture.md
        files[".windsurf/rules/architecture.md"] = f"""# System Architecture & Component Map

## Overview
{graph.business_domain.business_context}

## System Components
"""
        for comp in graph.architecture.components:
            files[".windsurf/rules/architecture.md"] += f"- **{comp.name}**: {comp.purpose}\n"

        # Domain Skills for Windsurf Cascade Context
        for skill in knowledge.skills:
            safe_name = skill.name.lower().replace(" ", "-")
            trig = "\n".join(f"- {t}" for t in skill.triggers)
            steps = "\n".join(f"- {s}" for s in skill.investigation_steps)

            files[f".windsurf/rules/skills/{safe_name}.md"] = f"""# {skill.name}

## Trigger
{trig}

## Execution Steps
{steps}
"""

        return files
