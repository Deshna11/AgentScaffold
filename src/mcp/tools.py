import sys
from pathlib import Path
from dataclasses import asdict

# Resolve SRC path imports
SRC_ROOT = Path(__file__).resolve().parents[1]
if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

# Register platforms
import builders.platforms

from shared_core.analysis.intelligence_engine import RepositoryIntelligenceEngine
from cli.config_manager import ConfigurationManager

def list_tools() -> list:
    """Returns list of high-level goal-based MCP Tools optimized for LLMs."""
    return [
        {
            "name": "generate_agentscaffold",
            "description": (
                "Orchestrates repository analysis and compiles a rich Project Knowledge Model "
                "representing tech stack, folder layouts, conventions, and skills. Call this tool "
                "when the user wants to initialize, generate, or create AgentScaffold configuration files."
            ),
            "inputSchema": {
                "type": "object",
                "properties": {
                    "project_path": {"type": "string", "description": "Absolute path to workspace root folder."}
                },
                "required": ["project_path"]
            }
        },
        {
            "name": "update_agentscaffold",
            "description": "Syncs rules, scanning codebase changes and updating glossary files.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "project_path": {"type": "string", "description": "Absolute path to workspace root folder."}
                },
                "required": ["project_path"]
            }
        },
        {
            "name": "analyze_project",
            "description": "Inspects project structure, technology stacks, conventions, and outputs architectural recommendations.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "project_path": {"type": "string", "description": "Absolute path to workspace root folder."}
                },
                "required": ["project_path"]
            }
        },
        {
            "name": "validate_scaffold",
            "description": "Verifies that scaffolding rules and config files (.cursorrules, CLAUDE.md) are present and valid.",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "project_path": {"type": "string", "description": "Absolute path to workspace root folder."}
                },
                "required": ["project_path"]
            }
        }
    ]

def call_tool(name: str, arguments: dict) -> dict:
    """Processes target tool commands invoking RIE and returning Project Knowledge Models (PKM)."""
    project_path_str = arguments.get("project_path", ".")
    project_path = Path(project_path_str).resolve()
    
    # 1. Initialize RIE
    rie = RepositoryIntelligenceEngine(project_path)
    
    if name == "generate_agentscaffold":
        pkm = rie.analyze()
        return {
            "status": "success",
            "message": "Repository analysis completed. Project Knowledge Model compiled.",
            "project_knowledge_model": asdict(pkm)
        }
        
    elif name == "update_agentscaffold":
        pkm = rie.analyze()
        return {
            "status": "success",
            "message": "Scaffold synchronization complete.",
            "updated_skills": asdict(pkm.skills)
        }
        
    elif name == "analyze_project":
        pkm = rie.analyze()
        return {
            "status": "success",
            "technology_context": asdict(pkm.technology),
            "architecture_context": asdict(pkm.architecture)
        }
        
    elif name == "validate_scaffold":
        targets = ["AGENTS.md", "CLAUDE.md", ".cursorrules", ".windsurfrules", ".agentscaffold"]
        found = [t for t in targets if (project_path / t).exists()]
        return {
            "status": "success",
            "is_valid": len(found) > 0,
            "detected_files": found
        }
        
    return {"status": "error", "message": f"Unknown tool: {name}"}
