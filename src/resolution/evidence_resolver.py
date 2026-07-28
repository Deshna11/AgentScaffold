from pathlib import Path

from models.project_profile import Evidence, ProjectClaim
from scanner.repository_walker import RepositoryWalker


class EvidenceResolver:
    IGNORED_DIRECTORIES = {
        ".git",
        ".codex",
        "agent",
        "node_modules",
        ".venv",
        "venv",
        "__pycache__",
        "dist",
        "build",
        "workspaces",
        ".agentscaffold",
        ".agents",
    }

    FRAMEWORK_VERIFICATION_SIGNALS = {
        "FastAPI": {
            "signals": [
                "from fastapi import",
                "import fastapi",
                "fastapi(",
                "@app.get(",
                "@app.post(",
                "@app.put(",
                "@app.delete(",
                "include_router(",
            ],
            "extensions": {".py"},
        },
        "Django": {
            "signals": [
                "from django",
                "import django",
                "django.setup(",
                "urlpatterns",
                "models.model",
                "settings.configure(",
            ],
            "extensions": {".py"},
        },
        "Flask": {
            "signals": [
                "from flask import",
                "import flask",
                "flask(",
                "@app.route(",
                "blueprint(",
            ],
            "extensions": {".py"},
        },
        "React": {
            "signals": [
                "from 'react'",
                'from "react"',
                "usestate(",
                "useeffect(",
                "reactdom.createroot(",
                "createelement(",
            ],
            "extensions": {
                ".js",
                ".jsx",
                ".ts",
                ".tsx",
            },
        },
        "Next.js": {
            "signals": [
                "from 'next/",
                'from "next/',
                "nextconfig",
                "getserversideprops",
                "getstaticprops",
                "next/navigation",
            ],
            "extensions": {
                ".js",
                ".jsx",
                ".ts",
                ".tsx",
            },
        },
        "Express": {
            "signals": [
                "require('express')",
                'require("express")',
                "from 'express'",
                'from "express"',
                "express()",
                "app.listen(",
                "express.router(",
            ],
            "extensions": {
                ".js",
                ".ts",
            },
        },
        "Angular": {
            "signals": [
                "@component(",
                "@ngmodule(",
                "from '@angular/core'",
                'from "@angular/core"',
                "bootstrapapplication(",
            ],
            "extensions": {
                ".ts",
            },
        },
        "Vue": {
            "signals": [
                "from 'vue'",
                'from "vue"',
                "createapp(",
                "definecomponent(",
                "<template>",
            ],
            "extensions": {
                ".js",
                ".ts",
                ".vue",
            },
        },
    }

    DATABASE_VERIFICATION_SIGNALS = {
        "PostgreSQL": [
            "postgresql://",
            "postgres://",
            "psycopg2.connect(",
            "psycopg.connect(",
            "asyncpg.connect(",
            "create_async_engine(",
            "create_engine(",
        ],
        "MySQL": [
            "mysql://",
            "pymysql.connect(",
            "mysql.connector.connect(",
            "mysql.createconnection(",
        ],
        "MongoDB": [
            "mongodb://",
            "mongodb+srv://",
            "mongoclient(",
            "mongoose.connect(",
            "asyncio_motor_client",
        ],
        "Redis": [
            "redis://",
            "redis.from_url(",
            "redis.fromurl(",
            "ioredis(",
            "createredisclient(",
        ],
        "SQLite": [
            "sqlite://",
            "sqlite:///",
            "sqlite3.connect(",
            "better-sqlite3",
        ],
    }

    CODE_EXTENSIONS = {
        ".py",
        ".js",
        ".jsx",
        ".ts",
        ".tsx",
        ".java",
        ".cs",
        ".go",
        ".rs",
        ".php",
        ".vue",
    }

    CONFIGURATION_FILES = {
        ".env",
        ".env.example",
        ".env.sample",
        "docker-compose.yml",
        "docker-compose.yaml",
        "compose.yml",
        "compose.yaml",
        "settings.py",
        "config.py",
        "application.yml",
        "application.yaml",
        "application.properties",
    }

    def __init__(self, project_path: Path):
        self.project_path = Path(project_path)
        self.walker = RepositoryWalker(self.project_path)

    def resolve(self, claim: ProjectClaim) -> ProjectClaim:
        if claim.category == "framework":
            return self._resolve_framework(claim)

        if claim.category == "database":
            return self._resolve_database(claim)

        if claim.category == "language":
            return self._resolve_language(claim)

        return claim

    def _resolve_framework(
        self,
        claim: ProjectClaim,
    ) -> ProjectClaim:
        verification = self.FRAMEWORK_VERIFICATION_SIGNALS.get(
            claim.name
        )

        if verification is None:
            return claim
        
        if claim.name == "React":
            react_component_files = []
        
            for file_path in self._iter_project_files():
                if file_path.suffix.lower() not in {
                    ".jsx",
                    ".tsx",
                }:
                    continue
        
                relative_path = file_path.relative_to(
                    self.project_path
                )
        
                react_component_files.append(
                    Evidence(
                        path=str(relative_path),
                        signal=(
                            "JSX/TSX component file detected"
                        ),
                        source="framework_structural_resolver",
                    )
                )
        
            self._merge_evidence(
                claim,
                react_component_files,
            )

        new_evidence = self._search_signals(
            signals=verification["signals"],
            allowed_extensions=verification["extensions"],
            source="framework_evidence_resolver",
        )

        self._merge_evidence(claim, new_evidence)

        source_count = len(
            {evidence.source for evidence in claim.evidence}
        )

        resolved_evidence_count = len(
            [
                evidence
                for evidence in claim.evidence
                if evidence.source
                == "framework_evidence_resolver"
            ]
        )
        structural_evidence_count = len(
            [
                evidence
                for evidence in claim.evidence
                if evidence.source
                == "framework_structural_resolver"
            ]
        )

        if (
            resolved_evidence_count >= 3
            or (
                structural_evidence_count >= 1
                and claim.metadata.get(
                    "dependency_evidence_count",
                    0,
                ) >= 1
            )
        ):
            claim.detection_confidence = max(
                claim.detection_confidence,
                0.98,
            )
        
        elif resolved_evidence_count >= 2:
            claim.detection_confidence = max(
                claim.detection_confidence,
                0.94,
            )
        
        elif resolved_evidence_count == 1:
            claim.detection_confidence = max(
                claim.detection_confidence,
                0.86,
            )
        claim.metadata["structural_evidence_count"] = (
            structural_evidence_count
        )
        claim.metadata["resolved_evidence_count"] = (
            resolved_evidence_count
        )
        claim.metadata["evidence_source_count"] = source_count

        return claim

    def _resolve_database(
        self,
        claim: ProjectClaim,
    ) -> ProjectClaim:
        signals = self.DATABASE_VERIFICATION_SIGNALS.get(
            claim.name
        )

        if signals is None:
            return claim

        new_evidence = self._search_signals(
            signals=signals,
            allowed_extensions=self.CODE_EXTENSIONS,
            allowed_file_names=self.CONFIGURATION_FILES,
            source="database_evidence_resolver",
        )

        self._merge_evidence(claim, new_evidence)

        resolved_evidence_count = len(
            [
                evidence
                for evidence in claim.evidence
                if evidence.source
                == "database_evidence_resolver"
            ]
        )

        if resolved_evidence_count >= 3:
            claim.detection_confidence = max(claim.detection_confidence, 0.98)
        elif resolved_evidence_count >= 2:
            claim.detection_confidence = max(claim.detection_confidence, 0.94)
        elif resolved_evidence_count == 1:
            claim.detection_confidence = max(claim.detection_confidence, 0.86)

        claim.metadata["resolved_evidence_count"] = (
            resolved_evidence_count
        )

        return claim

    def _resolve_language(
        self,
        claim: ProjectClaim,
    ) -> ProjectClaim:
        file_count = claim.metadata.get(
            "detected_file_count",
            0,
        )
    
        total_code_files = 0
    
        for file_path in self._iter_project_files():
            if file_path.suffix.lower() in self.CODE_EXTENSIONS:
                total_code_files += 1
    
        if total_code_files == 0:
            return claim
    
        language_ratio = file_count / total_code_files
    
        claim.relevance_score = round(
            language_ratio,
            4,
        )
    
        claim.metadata["project_code_file_count"] = (
            total_code_files
        )
    
        return claim

    def _search_signals(
        self,
        signals: list[str],
        allowed_extensions: set[str] | None = None,
        allowed_file_names: set[str] | None = None,
        source: str = "evidence_resolver",
    ) -> list[Evidence]:
        evidence_items = []

        for file_path in self._iter_project_files():
            extension_allowed = (
                allowed_extensions is not None
                and file_path.suffix.lower()
                in allowed_extensions
            )

            file_name_allowed = (
                allowed_file_names is not None
                and file_path.name.lower()
                in allowed_file_names
            )

            if not extension_allowed and not file_name_allowed:
                continue

            try:
                lines = file_path.read_text(
                    encoding="utf-8",
                    errors="ignore",
                ).splitlines()
            except OSError:
                continue

            relative_path = file_path.relative_to(
                self.project_path
            )

            for line_number, line in enumerate(
                lines,
                start=1,
            ):
                lowered_line = line.lower()

                for signal in signals:
                    if signal.lower() not in lowered_line:
                        continue

                    evidence_items.append(
                        Evidence(
                            path=str(relative_path),
                            signal=(
                                f"Verified signal '{signal}'"
                            ),
                            source=source,
                            line=line_number,
                        )
                    )

        return evidence_items

    def _merge_evidence(
        self,
        claim: ProjectClaim,
        new_evidence: list[Evidence],
    ) -> None:
        existing_keys = {
            (
                evidence.path,
                evidence.signal,
                evidence.source,
                evidence.line,
            )
            for evidence in claim.evidence
        }

        for evidence in new_evidence:
            evidence_key = (
                evidence.path,
                evidence.signal,
                evidence.source,
                evidence.line,
            )

            if evidence_key in existing_keys:
                continue

            claim.evidence.append(evidence)
            existing_keys.add(evidence_key)

    def _iter_project_files(self):
        walker = RepositoryWalker(self.project_path)
    
        for file_path in walker.iter_files():
            if not file_path.is_file():
                continue
    
            relative_path = file_path.relative_to(
                self.project_path
            )
    
            if any(
                part.lower() in self.IGNORED_DIRECTORIES
                for part in relative_path.parts
            ):
                continue
    
            yield file_path