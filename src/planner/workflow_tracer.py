import re
from pathlib import Path


class WorkflowTracer:
    CODE_EXTENSIONS = {
        ".py",
        ".cs",
        ".java",
        ".ts",
        ".tsx",
        ".js",
        ".jsx",
        ".go",
        ".rs",
        ".php",
    }

    SYMBOL_PATTERNS = [
        r"\bclass\s+([A-Za-z][A-Za-z0-9_]*)",
        r"\binterface\s+([A-Za-z][A-Za-z0-9_]*)",
        r"\b(?:def|function)\s+([A-Za-z][A-Za-z0-9_]*)",
    ]

    def __init__(self, project_path):
        self.project_path = Path(project_path)

    def trace(self, skill_plans):
        for plan in skill_plans:
            plan.workflow_steps = self._trace_plan(plan)

        return skill_plans

    def _trace_plan(self, plan):
        workflow_steps = []

        for relative_path in plan.relevant_paths:
            file_path = (
                self.project_path / relative_path
            )

            if (
                not file_path.is_file()
                or file_path.suffix.lower()
                not in self.CODE_EXTENSIONS
            ):
                continue

            try:
                content = file_path.read_text(
                    encoding="utf-8",
                    errors="ignore",
                )
            except OSError:
                continue

            symbols = self._extract_symbols(content)

            role = self._infer_role(relative_path)

            if not symbols:
                continue

            workflow_steps.append(
                {
                    "path": relative_path,
                    "role": role,
                    "symbols": symbols[:5],
                }
            )

        return self._order_steps(
            workflow_steps
        )[:12]

    def _extract_symbols(self, content):
        symbols = []

        for pattern in self.SYMBOL_PATTERNS:
            for symbol in re.findall(
                pattern,
                content,
            ):
                if symbol not in symbols:
                    symbols.append(symbol)

        return symbols

    def _infer_role(self, path):
        normalized = path.lower().replace(
            "\\",
            "/",
        )

        role_signals = [
            ("controller", "request/controller"),
            ("service", "service/business logic"),
            ("mapping", "mapping/transformation"),
            ("repository", "data access"),
            ("dbmodel", "database model"),
            ("models", "domain/data model"),
            ("component", "UI component"),
            ("api", "API client"),
            ("test", "validation/test"),
        ]

        for signal, role in role_signals:
            if signal in normalized:
                return role

        return "supporting code"

    def _order_steps(self, steps):
        role_order = {
            "request/controller": 1,
            "service/business logic": 2,
            "mapping/transformation": 3,
            "data access": 4,
            "database model": 5,
            "domain/data model": 6,
            "API client": 7,
            "UI component": 8,
            "validation/test": 9,
            "supporting code": 10,
        }

        return sorted(
            steps,
            key=lambda step: role_order.get(
                step["role"],
                99,
            ),
        )