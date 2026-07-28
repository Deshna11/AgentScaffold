import json
from typing import Dict, Any, Optional
from pathlib import Path

from llm.llm_client import LLMClient
from models.knowledge_graph import KnowledgeGraph

class RepositoryUnderstandingEngine:
    def __init__(
        self,
        provider: str,
        api_key: Optional[str] = None,
        api_base: Optional[str] = None,
        model: Optional[str] = None,
    ):
        self.llm_client = LLMClient(provider, api_key, api_base, model)

    def build_context(self, scan_result: Dict[str, Any]) -> str:
        project_name = scan_result.get("project_name", "Unknown")
        project_root = scan_result.get("project_root", "")
        
        languages = [c.get("name") for c in scan_result.get("languages", []) if c.get("name")]
        frameworks = [c.get("name") for c in scan_result.get("frameworks", []) if c.get("name")]
        databases = [c.get("name") for c in scan_result.get("databases", []) if c.get("name")]
        infrastructure = scan_result.get("infrastructure", [])
        project_files = scan_result.get("project_files", [])
        important_dirs = scan_result.get("important_directories", [])
        
        applications = [c.get("name") for c in scan_result.get("applications", []) if c.get("name")]
        
        modules = []
        for c in scan_result.get("modules", []):
            if c.get("name"):
                modules.append({
                    "name": c.get("name"),
                    "path": c.get("metadata", {}).get("path") or c.get("path", "")
                })

        entry_points = []
        for c in scan_result.get("entry_points", []):
            if c.get("name"):
                entry_points.append({
                    "name": c.get("name"),
                    "path": c.get("metadata", {}).get("path") or c.get("path", "")
                })
        
        build_cmds = scan_result.get("build_commands", [])
        run_cmds = scan_result.get("run_commands", [])
        test_cmds = scan_result.get("test_commands", [])

        context = f"Project Name: {project_name}\n"
        context += f"Root Path: {project_root}\n\n"
        context += f"Detected Languages: {', '.join(languages) if languages else 'None'}\n"
        context += f"Detected Frameworks: {', '.join(frameworks) if frameworks else 'None'}\n"
        context += f"Detected Databases: {', '.join(databases) if databases else 'None'}\n"
        context += f"Detected Infrastructure: {', '.join(infrastructure) if infrastructure else 'None'}\n\n"
        
        context += "Important Project Files:\n"
        for f in project_files:
            context += f" - {f}\n"
        context += "\n"
        
        context += "Important Directories:\n"
        for d in important_dirs:
            context += f" - {d}\n"
        context += "\n"
        
        context += "Applications Detected:\n"
        for app in applications:
            context += f" - {app}\n"
        context += "\n"
        
        context += "Modules Detected:\n"
        for mod in modules:
            context += f" - {mod.get('name')} at path {mod.get('path')}\n"
        context += "\n"
        
        context += "Entry Points Detected:\n"
        for ep in entry_points:
            context += f" - {ep.get('name')} at path {ep.get('path')}\n"
        context += "\n"
        
        context += f"Build Commands: {build_cmds}\n"
        context += f"Run Commands: {run_cmds}\n"
        context += f"Test Commands: {test_cmds}\n"
        
        return context

    def understand(self, scan_result: Dict[str, Any]) -> KnowledgeGraph:
        context = self.build_context(scan_result)
        
        system_instruction = (
            "You are a Principal Software Architect who excels at understanding software repositories.\n"
            "Your task is to analyze the provided deterministic repository evidence (file list, detected languages, frameworks, apps, modules, etc.) "
            "and output a comprehensive, structured repository understanding matching the requested JSON schema.\n"
            "Think of this as the knowledge a senior engineer would need in their first week to become fully productive.\n"
            "Never make up facts; align all architecture details and modules with the scanner evidence.\n"
            "Keep description text dense, concise, and professional."
        )

        prompt = (
            f"Here is the static analysis evidence for the repository:\n\n"
            f"{context}\n\n"
            "Using this evidence, analyze and return a JSON object with the following fields:\n"
            "1. 'project_name': Name of the project.\n"
            "2. 'business_domain': Describe 'business_context' (purpose/value) and list 'key_concepts' (key domain terms/nouns and descriptions).\n"
            "3. 'architecture': List the core 'patterns' used, 'components' overview (names, purposes, specific responsibilities), "
            "'tech_stack' details (categories, names, how/where used in the project), and a 'mermaid_architecture' diagram showing how components communicate.\n"
            "4. 'critical_workflows': Key end-to-end system flows. For each, provide 'name', 'trigger', list of 'steps' with component roles, and an optional 'diagram' in Mermaid sequence format.\n"
            "5. 'developer_workflows': Standard day-to-day commands/steps (e.g., local setup, building, testing, linting).\n"
            "6. 'conventions_and_practices': Important style, test, logging, or deployment practices discovered.\n"
            "7. 'business_overview': Detailed business context overview describing the project's purpose and system objectives.\n"
            "8. 'business_domain_context': A dictionary or glossary layout explaining key terms, business nouns, domain rules, and boundaries.\n"
            "9. 'soul': A set of core behavioral guidelines, rules of engagement, code style preferences, and constraints for the AI agent (e.g., always write unit tests, handle exceptions at boundary, keep functions small).\n"
            "10. 'contributing': Guidelines for coding standards, pull requests, reviews, and collaboration rules.\n"
            "11. 'plans': Roadmap of future milestones, task list, or execution plans based on the current state.\n\n"
            "CRITICAL: The output MUST be valid JSON matching this structure and containing only the JSON. Do not include markdown code block formatting (such as ```json) in your raw response."
        )

        schema = KnowledgeGraph.model_json_schema()
        
        response_text = self.llm_client.generate_response(
            prompt=prompt,
            system_instruction=system_instruction,
            json_schema=schema
        )

        clean_text = response_text.strip()
        if clean_text.startswith("```json"):
            clean_text = clean_text[7:]
        if clean_text.startswith("```"):
            clean_text = clean_text[3:]
        if clean_text.endswith("```"):
            clean_text = clean_text[:-3]
        clean_text = clean_text.strip()

        try:
            data = json.loads(clean_text)
            return KnowledgeGraph(**data)
        except Exception as e:
            raise ValueError(f"Failed to parse LLM structured response as KnowledgeGraph: {e}. Raw response: {response_text}")
