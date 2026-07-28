from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional

@dataclass
class RepositoryContext:
    project_name: str
    workspace_path: str
    file_count: int
    directory_tree: Dict[str, Any] = field(default_factory=dict)
    git_branch: Optional[str] = None

@dataclass
class TechnologyContext:
    languages: List[str] = field(default_factory=list)
    frameworks: List[str] = field(default_factory=list)
    databases: List[str] = field(default_factory=list)
    dependencies: Dict[str, str] = field(default_factory=dict)

@dataclass
class ArchitectureContext:
    style: str  # e.g., "monolithic", "microservices", "layered"
    boundaries: List[str] = field(default_factory=list)
    directory_purposes: Dict[str, str] = field(default_factory=dict)

@dataclass
class ConventionContext:
    naming_conventions: List[str] = field(default_factory=list)
    style_guidelines: List[str] = field(default_factory=list)
    formatting_rules: List[str] = field(default_factory=list)

@dataclass
class SkillContext:
    universal_skills: List[Dict[str, Any]] = field(default_factory=list)
    project_specific_skills: List[Dict[str, Any]] = field(default_factory=list)

@dataclass
class WorkflowContext:
    setup_commands: List[str] = field(default_factory=list)
    build_commands: List[str] = field(default_factory=list)
    test_commands: List[str] = field(default_factory=list)
    run_commands: List[str] = field(default_factory=list)

@dataclass
class DocumentationContext:
    existing_docs: List[str] = field(default_factory=list)
    docs_gaps: List[str] = field(default_factory=list)

@dataclass
class ProjectKnowledgeModel:
    repository: RepositoryContext
    technology: TechnologyContext
    architecture: ArchitectureContext
    convention: ConventionContext
    skills: SkillContext
    workflows: WorkflowContext
    documentation: DocumentationContext
