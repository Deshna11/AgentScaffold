import sys
import json
from dataclasses import asdict
from pathlib import Path
from pipeline.domain_pipeline import DomainPipeline
from scanner.project_scanner import ProjectScanner
from models.project_profile import ProjectProfile
CACHE_FILE = ".agentscaffold/scan_snapshot.json"


def save_snapshot(project_path, project_profile):
    cache_path = Path(project_path) / CACHE_FILE

    cache_path.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    cache_path.write_text(
        json.dumps(
            asdict(project_profile),
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    return cache_path


def main():
    if len(sys.argv) < 2:
        print(
            "Usage: python src/main.py "
            "<project-path> [--full-scan]"
        )
        return

    project_path = sys.argv[1]

    full_scan = "--full-scan" in sys.argv

    cache_path = (
        Path(project_path) / CACHE_FILE
    )

    if full_scan or not cache_path.exists():
        print("Running full repository scan...")

        scanner = ProjectScanner(project_path)
        project_profile = scanner.scan()

        save_snapshot(
            project_path,
            project_profile,
        )

        print(
            f"Scan snapshot saved: {cache_path}"
        )

    else:
        
        print("Scan snapshot found.")
        
        print(
            
            "Skipping expensive repository scan."
        
        )
    

        
        snapshot = json.loads(
            
            cache_path.read_text(
                
                encoding="utf-8"
            
            )
        
        )
    

        
        domain_pipeline = DomainPipeline()
    

        
        task_domain_candidates = (
            
            domain_pipeline.run(snapshot)
        
        )
    

        
        snapshot["task_domain_candidates"] = [
            
            asdict(candidate)
            
            for candidate in task_domain_candidates
        
        ]
    

        
        cache_path.write_text(
            
            json.dumps(
                
                snapshot,
                
                indent=2,
                
                ensure_ascii=False,
            
            ),
            
            encoding="utf-8",
        
        )
    

        
    project_profile = ProjectProfile(
        **snapshot
    )
    scan_result = asdict(project_profile)

    import os
    provider = os.environ.get("LLM_PROVIDER", "gemini").lower()
    api_key = None
    if provider == "gemini":
        api_key = os.environ.get("GEMINI_API_KEY")
    elif provider == "openai":
        api_key = os.environ.get("OPENAI_API_KEY")
    elif provider == "anthropic":
        api_key = os.environ.get("ANTHROPIC_API_KEY")

    api_base = os.environ.get("LLM_API_BASE")

    print(f"Running LLM Repository Understanding Layer (Provider: {provider})...")
    if not api_key and provider not in ["ollama", "local"]:
        print(f"WARNING: No API key found in environment for provider '{provider}'. Running under dry-run / fallback mode.")
        from models.knowledge_graph import KnowledgeGraph, BusinessDomain, TechnicalArchitecture, DeveloperWorkflows
        graph = KnowledgeGraph(
            project_name=project_profile.project_name or "Project",
            business_domain=BusinessDomain(
                business_context="Default business context (run with API keys to generate full understanding).",
                key_concepts=[]
            ),
            architecture=TechnicalArchitecture(
                patterns=[],
                components=[],
                tech_stack={}
            ),
            critical_workflows=[],
            developer_workflows=DeveloperWorkflows(
                local_setup="Default local setup steps",
                building=[],
                running=[],
                testing=[]
            ),
            conventions_and_practices=[]
        )
    else:
        from llm.repository_understanding_engine import RepositoryUnderstandingEngine
        from decision.repository_validator import RepositoryValidator
        
        engine = RepositoryUnderstandingEngine(provider, api_key, api_base)
        graph = engine.understand(scan_result)
        
        validator = RepositoryValidator(scan_result)
        graph = validator.validate(graph)

    from planner.skill_planner import SkillPlanner
    from generator.skill_generator import SkillGenerator

    skill_planner = SkillPlanner()
    skill_plans = skill_planner.plan(scan_result, graph)

    skill_generator = SkillGenerator(project_path)
    generated_skill_files = skill_generator.generate(skill_plans)

    from generator.scaffold_generator import ScaffoldGenerator
    generator = ScaffoldGenerator(project_path, scan_result, graph)
    generation_result = generator.generate()

    print("\nRESULT\n")

    print(
        f"Project: {project_profile.project_name}"
    )

    print(
        f"Task domains: "
        f"{len(project_profile.task_domains)}"
    )

    print(
        f"Skill plans: {len(skill_plans)}"
    )
    
    for skill_plan in skill_plans:
        print(
            f"  - {skill_plan.name} ({skill_plan.category})"
        )

    print(
        f"Generated files: "
        f"{generation_result.get('generated_files', [])}"
    )
    print(
        f"Generated skills: "
        f"{len(generated_skill_files)}"
    )
    
    for skill_file in generated_skill_files:
        print(
            f"  - {skill_file}"
        )


if __name__ == "__main__":
    main()