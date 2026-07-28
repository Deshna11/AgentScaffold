import os
import sys
import argparse
from pathlib import Path
from dataclasses import asdict

# Resolve SRC path imports
SRC_ROOT = Path(__file__).resolve().parents[1]
if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

# Register platforms
import builders.platforms

from cli.config_manager import ConfigurationManager
from cli.credential_mgr import CredentialManager
from cli.onboarding import run_onboarding_wizard
from shared_core.analysis.intelligence_engine import RepositoryIntelligenceEngine
from models.knowledge_graph import KnowledgeGraph, BusinessDomain, TechnicalArchitecture, DeveloperWorkflows
from models.universal_knowledge import UniversalKnowledgeModel, SkillPlanItem
from builders.plugin_registry import PluginBuilderRegistry

def run_init():
    config = ConfigurationManager.load()
    if not config.get("generation_mode"):
        print("AgentScaffold: Initializing onboarding configuration...")
        success = run_onboarding_wizard()
        if not success:
            return
        config = ConfigurationManager.load()
        
    mode = config.get("generation_mode", "host_ai")
    
    if mode == "host_ai":
        print("\n=========================================")
        print("✓ Host AI Mode is ACTIVE")
        print("=========================================")
        print("AgentScaffold is connected as an MCP tool to your active editor.")
        print("\nTo generate or update rules, simply type this prompt in your IDE:")
        print("  --> 'Generate AgentScaffold rules for this project'")
        print("\nYour editor's AI will invoke the local 'generate_agentscaffold' tool,")
        print("analyze the Repository Intelligence Engine model, and write all files.")
        print("=========================================\n")
        return
        
    # External API Mode execution
    provider = config.get("default_provider", "gemini")
    provider_details = config.get("providers", {}).get(provider, {})
    model = provider_details.get("model", "gemini-2.5-pro")
    
    print(f"Initializing scaffold in External API Mode using {provider.capitalize()} ({model})...")
    api_key = CredentialManager.get_api_key(provider)
    
    project_path = Path(".").resolve()
    print("Executing Repository Intelligence Engine (RIE) pipeline...")
    rie = RepositoryIntelligenceEngine(project_path)
    pkm = rie.analyze()
    
    # Connect external API
    if not api_key and provider != "local":
        print(f"WARNING: No API key found for {provider}. Using fallback dry-run mode.")
        graph = KnowledgeGraph(
            project_name=pkm.repository.project_name,
            business_domain=BusinessDomain(
                business_context="Fallback local context.",
                key_concepts=[]
            ),
            architecture=TechnicalArchitecture(patterns=[pkm.architecture.style], components=pkm.architecture.boundaries, tech_stack={}),
            critical_workflows=[],
            developer_workflows=DeveloperWorkflows(
                local_setup=pkm.workflows.setup_commands[0] if pkm.workflows.setup_commands else "npm install",
                building=pkm.workflows.build_commands,
                running=pkm.workflows.run_commands,
                testing=pkm.workflows.test_commands
            ),
            conventions_and_practices=pkm.convention.naming_conventions
        )
    else:
        # Import LLM engine
        from llm.repository_understanding_engine import RepositoryUnderstandingEngine
        from decision.repository_validator import RepositoryValidator
        
        scanner = ProjectScanner(project_path)
        profile = scanner.scan()
        scan_result = asdict(profile)
        
        engine = RepositoryUnderstandingEngine(provider, api_key, api_base=None, model=model)
        graph = engine.understand(scan_result)
        validator = RepositoryValidator(scan_result)
        graph = validator.validate(graph)

    # Map planned skills
    mapped_skills = []
    for s in pkm.skills.universal_skills + pkm.skills.project_specific_skills:
        mapped_skills.append(SkillPlanItem(
            name=s["name"],
            category=s["category"],
            description=s["purpose"],
            triggers=s["trigger"],
            investigation_steps=s["investigation_boundary"],
            relevant_files=s["relevant_paths"],
            safety_guidelines=["Inspect repository evidence before making modifications."]
        ))

    engineering_guide = ""
    for cmd in pkm.workflows.build_commands:
        engineering_guide += f"- **Build**: `{cmd}`\n"
    for cmd in pkm.workflows.test_commands:
        engineering_guide += f"- **Test**: `{cmd}`\n"
    if not engineering_guide:
        engineering_guide = "Default build and test instructions."

    universal_model = UniversalKnowledgeModel(
        graph=graph,
        skills=mapped_skills,
        engineering_guide=engineering_guide,
        business_overview=getattr(graph, "business_overview", "Developer rules of engagement."),
        business_domain_context=getattr(graph, "business_domain_context", "Glossary context."),
        soul=getattr(graph, "soul", "Coding style conventions."),
        contributing=getattr(graph, "contributing", "Standard review guidelines."),
        plans=getattr(graph, "plans", "Roadmap instructions.")
    )

    # Write files across target platforms
    target_platforms = ["codex", "claude", "cursor", "continue", "windsurf"]
    print("Compiling configuration rules...")
    for platform_id in target_platforms:
        try:
            builder = PluginBuilderRegistry.get_builder(platform_id)
            plugin_package = builder.build(universal_model)
            for rel_path, content in plugin_package.files.items():
                full_file_path = project_path / rel_path
                full_file_path.parent.mkdir(parents=True, exist_ok=True)
                full_file_path.write_text(content, encoding="utf-8")
        except Exception as e:
            print(f"Error compiling for platform {platform_id}: {e}")

    print("\nScaffold rules generated successfully in current repository!")

def run_doctor():
    print("Running system checks...")
    config = ConfigurationManager.load()
    if not config.get("default_provider"):
        print("❌ Configuration: No default provider found. Run 'agentscaffold configure'")
    else:
        print(f"✅ Configuration: Provider set to {config.get('default_provider')}")
        
    # Check keyring
    try:
        provider = config.get("default_provider")
        if provider:
            key = CredentialManager.get_api_key(provider)
            if key:
                print("✅ Keyring: Stored key access is healthy")
            else:
                print("⚠️ Keyring: No stored key found (relying on env variables)")
    except Exception as e:
        print(f"❌ Keyring: Error accessing keyring: {e}")
        
    # Check templates
    templates_dir = Path(SRC_ROOT).parent / "templates"
    if templates_dir.exists():
        print(f"✅ Templates: Found at {templates_dir}")
    else:
        print("❌ Templates: Reference templates directory missing!")

def run_logout():
    config = ConfigurationManager.load()
    for provider in config.get("providers", {}):
        CredentialManager.delete_api_key(provider)
    print("Logged out. Credentials cleared.")

def run_remove():
    project_path = Path(".")
    targets = [".agentscaffold", ".cursor/rules", "AGENTS.md", "CLAUDE.md", ".windsurfrules", ".continue"]
    removed_count = 0
    for target in targets:
        p = project_path / target
        if p.exists():
            if p.is_file():
                p.unlink()
                removed_count += 1
            else:
                import shutil
                shutil.rmtree(p)
                removed_count += 1
    print(f"Cleanup complete. Removed {removed_count} folders/files.")

def main():
    parser = argparse.ArgumentParser(description="AgentScaffold CLI Manager")
    subparsers = parser.add_subparsers(dest="command")
    
    subparsers.add_parser("init", help="Initialize configuration rules in current directory")
    subparsers.add_parser("configure", help="Configure provider settings and credentials")
    subparsers.add_parser("config", help="Configure provider settings and credentials")
    subparsers.add_parser("doctor", help="Check installation health")
    subparsers.add_parser("logout", help="Log out and clear securely saved API keys")
    subparsers.add_parser("remove", help="Delete generated rule sets from current folder")
    subparsers.add_parser("version", help="Print tool version information")
    
    args = parser.parse_args()
    
    if args.command in ["configure", "config"]:
        run_onboarding_wizard()
    elif args.command == "init":
        run_init()
    elif args.command == "doctor":
        run_doctor()
    elif args.command == "logout":
        run_logout()
    elif args.command == "remove":
        run_remove()
    elif args.command == "version":
        print("AgentScaffold CLI v1.0.0")
    else:
        parser.print_help()

if __name__ == "__main__":
    main()
