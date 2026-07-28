from planner.skill_planner import SkillPlan
from planner.repository_evidence_builder import (
    RepositoryEvidenceBuilder,
)

class RepositorySkillPlanner:

    def plan(self, scan_result):
        evidence = RepositoryEvidenceBuilder().build(
            scan_result
        )
        skills = []

        frameworks = {
            framework["name"].lower()
            for framework in scan_result["frameworks"]
        }
        
        databases = {
            database["name"].lower()
            for database in scan_result["databases"]
        }
        
        infrastructure = {
            item.lower()
            for item in scan_result["infrastructure"]
        }

        # Always useful
        skills.append(
            self._skill(
                "understand-repository",
                "repository",
                "Understand the project architecture before making changes.",
                "Use when starting work in an unfamiliar repository.",
                scan_result["important_directories"],
            )
        )

        skills.append(
            self._skill(
                "trace-request-flow",
                "execution",
                "Trace the execution flow from entry point to business logic.",
                "Use when debugging or modifying request handling.",
                evidence["execution"],
            )
        )

        if "fastapi" in frameworks:
            skills.append(
                self._skill(
                    "modify-api",
                    "api",
                    "Modify FastAPI endpoints and request flow.",
                    "Use when changing backend APIs.",
                    evidence["api"],
                )
            )

        if "react" in frameworks:
            skills.append(
                self._skill(
                    "modify-frontend",
                    "frontend",
                    "Modify React components and UI behaviour.",
                    "Use when changing frontend functionality.",
                    evidence["frontend"],  
                )
            )

        if databases:
            skills.append(
                self._skill(
                    "modify-database",
                    "database",
                    "Modify database models and persistence logic.",
                    "Use when changing stored data.",
                    evidence["database"],
                )
            )

        if infrastructure:
            skills.append(
                self._skill(
                    "operate-infrastructure",
                    "infrastructure",
                    "Work with deployment and infrastructure configuration.",
                    "Use when changing Docker, CI/CD or deployment.",
                    evidence["infrastructure"],
                )
            )

        return skills

    def _skill(
        self,
        name,
        domain,
        purpose,
        trigger,
        evidence,
    ):
        return SkillPlan(
            name=name,
            domain=domain,
            purpose=purpose,
            trigger=trigger,
            relevant_paths=evidence,
            investigation_boundary=evidence[:10],
            evidence_count=0,
            confidence=1.0,
        )