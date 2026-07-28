from dataclasses import dataclass

from scanner.task_domain_scanner import TaskDomain


@dataclass
class QualifiedTaskDomain:
    name: str
    relevant_paths: list[str]
    signals: list[str]
    evidence_count: int
    confidence: float
    qualification_score: float
    status: str
    reason: str


class TaskDomainQualifier:
    MIN_EVIDENCE = 3
    MIN_SYMBOL_EVIDENCE = 2
    MIN_PATH_AREAS = 2
    QUALIFICATION_THRESHOLD = 0.72

    ENGINEERING_TASK_TERMS = {
        "auth",
        "authentication",
        "authorization",
        "billing",
        "booking",
        "cache",
        "configuration",
        "deployment",
        "event",
        "integration",
        "location",
        "logging",
        "migration",
        "notification",
        "payment",
        "permission",
        "queue",
        "ride",
        "routing",
        "scan",
        "search",
        "session",
        "sync",
        "tracking",
        "validation",
        "workflow",
        "zone",
    }

    GENERIC_TERMS = {
        "button",
        "factory",
        "extra",
        "extensions",
        "save",
        "create",
        "update",
        "delete",
        "default",
        "manager",
        "helper",
        "utils",
        "common",
        "base",
        "data",
        "value",
        "item",
        "object",
        "result",
        "response",
        "request",
        "string",
    }

    def qualify(self, domains):
        results = []
    
        for domain in domains:
            result = self._qualify_domain(domain)
    
            if result.status == "qualified":
                results.append(result)
    
        return results

    def _qualify_domain(self, domain):
        path_areas = {
            path.replace("/", "\\")
            .split("\\")[0]
            .lower()
            for path in domain.relevant_paths
        }

        evidence_score = min(
            domain.evidence_count / 10,
            1.0,
        )

        symbol_score = min(
            domain.symbol_evidence_count / 5,
            1.0,
        )

        spread_score = min(
            len(path_areas) / 3,
            1.0,
        )

        task_score = (
            1.0
            if domain.name
            in self.ENGINEERING_TASK_TERMS
            else 0.0
        )

        qualification_score = round(
            (
                domain.confidence * 0.20
                + evidence_score * 0.20
                + symbol_score * 0.25
                + spread_score * 0.15
                + task_score * 0.20
            ),
            4,
        )

        if domain.name in self.GENERIC_TERMS:
            status = "rejected"
            reason = "Generic implementation term."

        elif domain.evidence_count < self.MIN_EVIDENCE:
            status = "rejected"
            reason = "Insufficient repeated evidence."

        elif (
            domain.symbol_evidence_count
            < self.MIN_SYMBOL_EVIDENCE
        ):
            status = "rejected"
            reason = "Insufficient code-symbol evidence."

        elif len(path_areas) < self.MIN_PATH_AREAS:
            status = "rejected"
            reason = "Isolated to one structural area."

        elif task_score == 0:
            status = "rejected"
            reason = (
                "Does not currently represent a known "
                "reusable engineering task."
            )

        elif (
            qualification_score
            < self.QUALIFICATION_THRESHOLD
        ):
            status = "rejected"
            reason = "Qualification score below threshold."

        else:
            status = "qualified"
            reason = (
                "Repeated engineering task spans multiple "
                "repository areas with symbol evidence."
            )

        return QualifiedTaskDomain(
            name=domain.name,
            relevant_paths=domain.relevant_paths,
            signals=domain.signals,
            evidence_count=domain.evidence_count,
            confidence=domain.confidence,
            qualification_score=qualification_score,
            status=status,
            reason=reason,
        )