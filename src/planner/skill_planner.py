from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional

@dataclass
class SkillPlan:
    name: str
    category: str  # 'universal', 'technology', or 'repository'
    purpose: str
    trigger: str
    relevant_paths: List[str] = field(default_factory=list)
    investigation_boundary: List[str] = field(default_factory=list)
    confidence: float = 1.0
    evidence_count: int = 1

class SkillPlanner:
    def plan(self, scan_result: Dict[str, Any], graph: Any) -> List[SkillPlan]:
        plans = []
        
        # 1. Layer 1: Universal Skills
        plans.extend(self._plan_universal_skills())
        
        # 2. Layer 2: Technology-Specific Skills (based on scanner evidence)
        plans.extend(self._plan_technology_skills(scan_result))
        
        # 3. Layer 3: Repository-Specific Skills (based on LLM-inferred workflows)
        plans.extend(self._plan_repository_skills(graph))
        
        return plans

    def _plan_universal_skills(self) -> List[SkillPlan]:
        return [
            SkillPlan(
                name="donna",
                category="universal",
                purpose="Act as the repository-aware reasoning controller and task router for the workspace.",
                trigger="Use upon receiving new user prompts to coordinate workflows and load target documentation context.",
                relevant_paths=["SOUL.md", "BUSINESS_OVERVIEW.md"],
                investigation_boundary=["."]
            ),
            SkillPlan(
                name="implement",
                category="universal",
                purpose="Execute clean and precise code edits, file additions, or removals following codebase architecture patterns.",
                trigger="Use when writing features, editing functions, or deleting components after planning checks.",
                relevant_paths=["ENGINEERING.md"],
                investigation_boundary=["src/", "backend/", "frontend/"]
            ),
            SkillPlan(
                name="intent",
                category="universal",
                purpose="Understand and validate developer intent, analyze constraints, and resolve request ambiguities.",
                trigger="Use immediately to analyze developer requests, classify task types, and prompt for requirements.",
                relevant_paths=["SOUL.md", "BUSINESS_OVERVIEW.md"],
                investigation_boundary=["."]
            ),
            SkillPlan(
                name="investigate",
                category="universal",
                purpose="Find the evidence-supported cause of a bug, failure, or unexpected behavior without modifying source code.",
                trigger="Use when analyzing compile errors, test failures, or tracing source execution pathways.",
                relevant_paths=["ARCHITECTURE.md"],
                investigation_boundary=["src/", "backend/", "frontend/"]
            ),
            SkillPlan(
                name="project-analysis",
                category="universal",
                purpose="Build accurate, evidence-grounded project knowledge from repository scan snapshots and direct code reviews.",
                trigger="Use before project-specific work begins to review directories, manifests, and configs.",
                relevant_paths=["ARCHITECTURE.md"],
                investigation_boundary=["."]
            ),
            SkillPlan(
                name="qa",
                category="universal",
                purpose="Validate codebase changes using the project's proven build, test, and validation scripts.",
                trigger="Use after code changes to run unit/integration checks and verify edge cases.",
                relevant_paths=["ENGINEERING.md"],
                investigation_boundary=["src/", "tests/", "frontend/"]
            ),
            SkillPlan(
                name="review",
                category="universal",
                purpose="Inspect diffs for correctness, regressions, incomplete code, and violations of style standards.",
                trigger="Use when performing pull request checks or scanning changes against linter rules.",
                relevant_paths=["CONTRIBUTING.md"],
                investigation_boundary=["src/", "backend/", "frontend/"]
            ),
            SkillPlan(
                name="skill-design",
                category="universal",
                purpose="Compose the repository plugin by tailoring, configuring, or generating agent skills.",
                trigger="Use to customize rules files, select agent skills, or adjust custom workspace configurations.",
                relevant_paths=["PLANS.md", "ARCHITECTURE.md"],
                investigation_boundary=["."]
            )
        ]

    def _plan_technology_skills(self, scan_result: Dict[str, Any]) -> List[SkillPlan]:
        plans = []
        
        frameworks = {c.get("name", "").lower() for c in scan_result.get("frameworks", []) if c.get("name")}
        databases = {c.get("name", "").lower() for c in scan_result.get("databases", []) if c.get("name")}
        infrastructure = {str(item).lower() for item in scan_result.get("infrastructure", [])}

        if "react" in frameworks:
            plans.append(SkillPlan(
                name="react-development",
                category="technology",
                purpose="Development guidelines for UI components, state management, and JSX/TSX conventions in this codebase.",
                trigger="Use when modifying React screens, components, styles, or state lifecycle hooks.",
                relevant_paths=[".agentscaffold/ARCHITECTURE.md"],
                investigation_boundary=["frontend/"]
            ))

        if "fastapi" in frameworks:
            plans.append(SkillPlan(
                name="fastapi-development",
                category="technology",
                purpose="FastAPI development rules covering request/response body schemas, dependency injections, and routers.",
                trigger="Use when adding, editing, or managing API request paths and REST endpoints.",
                relevant_paths=[".agentscaffold/ARCHITECTURE.md"],
                investigation_boundary=["backend/"]
            ))

        if "mongodb" in databases:
            plans.append(SkillPlan(
                name="mongodb-development",
                category="technology",
                purpose="MongoDB query structures, Motor/Pymongo database client connections, and document schemas.",
                trigger="Use when writing MongoDB queries, database aggregation pipelines, or editing schemas.",
                relevant_paths=[".agentscaffold/ARCHITECTURE.md"],
                investigation_boundary=["backend/models/", "src/models/"]
            ))

        if "postgresql" in databases:
            plans.append(SkillPlan(
                name="postgresql-development",
                category="technology",
                purpose="PostgreSQL query patterns, SQL queries, table schemas, connection pools, and migrations.",
                trigger="Use when writing relational SQL queries or modifying database table structures.",
                relevant_paths=[".agentscaffold/ARCHITECTURE.md"],
                investigation_boundary=["backend/db/", "src/database/"]
            ))

        if "docker" in infrastructure:
            plans.append(SkillPlan(
                name="docker-deployment",
                category="technology",
                purpose="Docker orchestration, containerizing, Dockerfile setup, and docker-compose settings.",
                trigger="Use when updating docker-compose setups, Dockerfiles, or container settings.",
                relevant_paths=[".agentscaffold/ARCHITECTURE.md"],
                investigation_boundary=["Dockerfile", "docker-compose.yml"]
            ))

        return plans

    def _plan_repository_skills(self, graph: Any) -> List[SkillPlan]:
        plans = []
        for workflow in graph.critical_workflows:
            safe_name = workflow.name.lower().replace(" ", "-").replace("_", "-")
            wf_file = f".agentscaffold/workflows/{safe_name.replace('-', '_')}.md"
            
            plans.append(SkillPlan(
                name=f"{safe_name}-workflow",
                category="repository",
                purpose=f"Handle tasks and trace logic related to the critical business workflow: '{workflow.name}'.",
                trigger=f"Use when modifying code, resolving bugs, or writing tests for the '{workflow.name}' workflow.",
                relevant_paths=[wf_file, ".agentscaffold/PROJECT_OVERVIEW.md"],
                investigation_boundary=[".agentscaffold/workflows/"]
            ))
        return plans