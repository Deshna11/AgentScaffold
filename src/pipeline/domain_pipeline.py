from scanner.task_domain_scanner import TaskDomain
from scanner.task_domain_qualifier import (
    TaskDomainQualifier,
)


class DomainPipeline:
    def run(self, snapshot):
        task_domains = [
            TaskDomain(**domain)
            for domain in snapshot.get(
                "task_domains",
                [],
            )
        ]

        qualifier = TaskDomainQualifier()

        task_domain_candidates = (
            qualifier.qualify(task_domains)
        )

        return task_domain_candidates