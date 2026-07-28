from dataclasses import dataclass, field
from typing import Any


@dataclass
class Evidence:
    path: str
    signal: str
    source: str
    line: int | None = None


@dataclass
class ProjectClaim:
    name: str
    category: str
    evidence: list[Evidence] = field(default_factory=list)

    detection_confidence: float = 0.0
    relevance_score: float | None = None

    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class ProjectProfile:
    project_name: str = ""
    project_root: str = ""

    languages: list[ProjectClaim] = field(default_factory=list)
    frameworks: list[ProjectClaim] = field(default_factory=list)
    databases: list[ProjectClaim] = field(default_factory=list)
    infrastructure: list[ProjectClaim] = field(default_factory=list)

    project_files: list[ProjectClaim] = field(default_factory=list)
    important_directories: list[ProjectClaim] = field(default_factory=list)

    applications: list[ProjectClaim] = field(default_factory=list)
    modules: list[ProjectClaim] = field(default_factory=list)
    entry_points: list[ProjectClaim] = field(default_factory=list)

    internal_dependencies: list[ProjectClaim] = field(default_factory=list)
    external_integrations: list[ProjectClaim] = field(default_factory=list)

    apis: list[ProjectClaim] = field(default_factory=list)
    data_stores: list[ProjectClaim] = field(default_factory=list)

    workflows: list[ProjectClaim] = field(default_factory=list)
    domain_concepts: list[ProjectClaim] = field(default_factory=list)

    build_commands: list[ProjectClaim] = field(default_factory=list)
    run_commands: list[ProjectClaim] = field(default_factory=list)
    test_commands: list[ProjectClaim] = field(default_factory=list)

    configuration: list[ProjectClaim] = field(default_factory=list)
    logging: list[ProjectClaim] = field(default_factory=list)
    authentication: list[ProjectClaim] = field(default_factory=list)

    tests: list[ProjectClaim] = field(default_factory=list)
    deployment: list[ProjectClaim] = field(default_factory=list)

    conventions: list[ProjectClaim] = field(default_factory=list)
    unknowns: list[ProjectClaim] = field(default_factory=list)
    task_domains: list = field(default_factory=list)
    task_domain_candidates: list = field(
        default_factory=list
    )
    