import sys
from pathlib import Path
from dataclasses import asdict
from typing import Dict, Any, List, Optional

# Add src root to path
SRC_ROOT = Path(__file__).resolve().parents[2]
if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

from scanner.project_scanner import ProjectScanner
from planner.skill_planner import SkillPlanner
from shared_core.models.project_knowledge import (
    ProjectKnowledgeModel,
    RepositoryContext,
    TechnologyContext,
    ArchitectureContext,
    ConventionContext,
    SkillContext,
    WorkflowContext,
    DocumentationContext
)

class RepositoryIntelligenceEngine:
    def __init__(self, project_path: Path):
        self.project_path = Path(project_path).resolve()

    def analyze(self) -> ProjectKnowledgeModel:
        """Runs the deterministic repository analysis pipeline and returns a ProjectKnowledgeModel."""
        scanner = ProjectScanner(self.project_path)
        profile = scanner.scan()
        
        # 1. Compile RepositoryContext
        repo_ctx = RepositoryContext(
            project_name=profile.project_name or self.project_path.name,
            workspace_path=str(self.project_path),
            file_count=len(profile.project_files),
            directory_tree=self._build_simple_tree(),
            git_branch=self._get_current_git_branch()
        )
        
        # 2. Compile TechnologyContext
        tech_ctx = TechnologyContext(
            languages=[self._get_name(claim) for claim in profile.languages],
            frameworks=[self._get_name(claim) for claim in profile.frameworks],
            databases=[self._get_name(claim) for claim in profile.databases],
            dependencies=self._extract_dependencies(profile)
        )
        
        # 3. Compile ArchitectureContext
        arch_ctx = ArchitectureContext(
            style=self._detect_architecture_style(profile),
            boundaries=[self._get_name(claim) for claim in profile.modules],
            directory_purposes=self._map_directory_purposes(profile)
        )
        
        # 4. Compile ConventionContext
        convention_ctx = ConventionContext(
            naming_conventions=[self._get_name(claim) for claim in profile.conventions],
            style_guidelines=["Prefer native language standard formatting rules.", "Preserve existing project design patterns."],
            formatting_rules=[]
        )
        
        # 5. Compile SkillContext using the SkillPlanner
        from models.knowledge_graph import KnowledgeGraph, BusinessDomain, TechnicalArchitecture, DeveloperWorkflows
        mock_graph = KnowledgeGraph(
            project_name=profile.project_name or self.project_path.name,
            business_domain=BusinessDomain(business_context="Default", key_concepts=[]),
            architecture=TechnicalArchitecture(patterns=[], components=[], tech_stack={}),
            critical_workflows=[],
            developer_workflows=DeveloperWorkflows(local_setup="", building=[], running=[], testing=[]),
            conventions_and_practices=[]
        )
        skill_planner = SkillPlanner()
        raw_skills = skill_planner.plan(asdict(profile), graph=mock_graph)
        
        universal_skills = []
        project_specific_skills = []
        for s in raw_skills:
            skill_dict = {
                "name": s.name,
                "category": s.category,
                "purpose": s.purpose,
                "trigger": s.trigger,
                "relevant_paths": s.relevant_paths,
                "investigation_boundary": s.investigation_boundary
            }
            if s.category == "universal":
                universal_skills.append(skill_dict)
            else:
                project_specific_skills.append(skill_dict)
                
        skill_ctx = SkillContext(
            universal_skills=universal_skills,
            project_specific_skills=project_specific_skills
        )
        
        # 6. Compile WorkflowContext
        workflow_ctx = WorkflowContext(
            setup_commands=["npm install" if (self.project_path / "package.json").exists() else "pip install -r requirements.txt"],
            build_commands=[self._get_name(claim) for claim in profile.build_commands],
            test_commands=[self._get_name(claim) for claim in profile.test_commands],
            run_commands=[self._get_name(claim) for claim in profile.run_commands]
        )
        
        # 7. Compile DocumentationContext
        doc_ctx = DocumentationContext(
            existing_docs=[self._get_name(claim) for claim in profile.project_files if self._get_name(claim).endswith(".md")],
            docs_gaps=["ARCHITECTURE.md" if not (self.project_path / "ARCHITECTURE.md").exists() else ""]
        )
        
        return ProjectKnowledgeModel(
            repository=repo_ctx,
            technology=tech_ctx,
            architecture=arch_ctx,
            convention=convention_ctx,
            skills=skill_ctx,
            workflows=workflow_ctx,
            documentation=doc_ctx
        )

    def _get_name(self, claim) -> str:
        """Robust resolver for claim identifiers."""
        if hasattr(claim, "name"):
            return claim.name
        if isinstance(claim, dict) and "name" in claim:
            return claim["name"]
        return str(claim)

    def _build_simple_tree(self) -> Dict[str, Any]:
        """Builds a shallow structural map of top-level directories."""
        tree = {}
        try:
            for item in self.project_path.iterdir():
                if item.name.startswith(".") or item.name in ["node_modules", ".venv", "venv", "__pycache__"]:
                    continue
                tree[item.name] = "folder" if item.is_dir() else "file"
        except Exception:
            pass
        return tree

    def _get_current_git_branch(self) -> Optional[str]:
        """Resolves the current active git branch name if git is used."""
        head_file = self.project_path / ".git" / "HEAD"
        if head_file.exists():
            try:
                content = head_file.read_text(encoding="utf-8").strip()
                if content.startswith("ref:"):
                    return content.split("/")[-1]
                return content[:8]
            except Exception:
                pass
        return "main"

    def _extract_dependencies(self, profile) -> Dict[str, str]:
        """Extracts dependency list claims."""
        deps = {}
        for claim in profile.external_integrations:
            deps[self._get_name(claim)] = "latest"
        return deps

    def _detect_architecture_style(self, profile) -> str:
        """Infers the codebase architectural design layout style."""
        dir_names = {self._get_name(claim).lower() for claim in profile.important_directories}
        if "apps" in dir_names or "packages" in dir_names:
            return "monorepo"
        if "services" in dir_names or "microservices" in dir_names:
            return "microservices"
        if "controllers" in dir_names or "models" in dir_names:
            return "layered MVC"
        return "monolithic standard"

    def _map_directory_purposes(self, profile) -> Dict[str, str]:
        """Maps target workspace folders to their logical functions."""
        purposes = {}
        for claim in profile.important_directories:
            claim_name = self._get_name(claim)
            name = claim_name.lower()
            if name in ["src", "lib"]:
                purposes[claim_name] = "Primary application source files"
            elif name in ["tests", "test"]:
                purposes[claim_name] = "QA test suite and runner files"
            elif name in ["backend", "api"]:
                purposes[claim_name] = "Backend service application layer"
            elif name in ["frontend", "web"]:
                purposes[claim_name] = "Frontend UI client components"
            else:
                purposes[claim_name] = "Project auxiliary folder module"
        return purposes
