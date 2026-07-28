from pathlib import Path
from models.project_profile import ProjectProfile, ProjectClaim, Evidence
from scanner.application_scanner import ApplicationScanner
from scanner.module_scanner import ModuleScanner
from scanner.entry_point_scanner import EntryPointScanner
from scanner.command_scanner import CommandScanner
from dataclasses import dataclass, field
from scanner.task_domain_scanner import TaskDomainScanner
from decision.claim_decision_engine import (
    ClaimDecision,
    ClaimDecisionEngine,
    ClaimStatus,
)
from models.project_profile import ProjectClaim
from resolution.evidence_resolver import EvidenceResolver
from resolution.claim_resolution_pipeline import (
    ClaimResolutionPipeline,
)
import re
from scanner.path_filter import PathFilter
from scanner.task_domain_qualifier import TaskDomainQualifier
import os
from scanner.repository_walker import RepositoryWalker                                                                                                                                                                                                                                                                                                                                                                                                               

@dataclass
class ClaimResolutionResult:
    claim: ProjectClaim
    final_decision: ClaimDecision
    decision_history: list[ClaimDecision] = field(
        default_factory=list
    )
    verification_attempted: bool = False

class ProjectScanner:
    def __init__(self, project_path):
        self.project_path = Path(project_path)
        self.path_filter = PathFilter(self.project_path)
        self.decision_engine = ClaimDecisionEngine()
    
        self.evidence_resolver = EvidenceResolver(
            self.project_path
        )
        self.walker = RepositoryWalker(
            self.project_path
        )
    
        self.claim_resolution_pipeline = ClaimResolutionPipeline(
            decision_engine=self.decision_engine,
            evidence_resolver=self.evidence_resolver,
        )
        IGNORED_DIRECTORY_NAMES = {
            ".git",
            ".codex",
            "agent",
            "node_modules",
            ".venv",
            "venv",
            "__pycache__",
            "dist",
            "build",
            "coverage",
            "pods",
            ".cxx",
            "bin",
            "obj",
            "vendor",
            "vendor_prefixed",
        }
    
        IGNORED_PATH_PATTERNS = {
            ("wp-content", "plugins"),
            ("wp-includes",),
        }
    
    def is_ignored_path(self, path):
        return self.path_filter.is_ignored(path)
        

    def scan(self):
        language_claims = self.detect_languages()
        framework_claims = self.detect_frameworks()
        database_claims = self.detect_databases()
    
        accepted_languages, unresolved_languages = (
            self.resolve_claims(language_claims)
        )
    
        accepted_frameworks, unresolved_frameworks = (
            self.resolve_claims(framework_claims)
        )
    
        accepted_databases, unresolved_databases = (
            self.resolve_claims(database_claims)
        )
    
        commands = CommandScanner(
            self.project_path
        ).scan()
        
        task_domain_scanner = TaskDomainScanner(
            self.project_path
        )
        
        task_domains = task_domain_scanner.scan()
        task_domain_qualifier = TaskDomainQualifier()

        task_domain_candidates = (
            task_domain_qualifier.qualify(task_domains)
        )
    
        return ProjectProfile(
            project_name=self.project_path.name,
            project_root=str(self.project_path),
    
            languages=accepted_languages,
            frameworks=accepted_frameworks,
            databases=accepted_databases,
            task_domains=task_domains,
            task_domain_candidates=task_domain_candidates,
    
            infrastructure=self.detect_infrastructure(),
            project_files=self.detect_project_files(),
            important_directories=self.detect_important_directories(),
    
            applications=ApplicationScanner(
                self.project_path
            ).scan(),
    
            modules=ModuleScanner(
                self.project_path
            ).scan(),
    
            entry_points=EntryPointScanner(
                self.project_path
            ).scan(),
    
            build_commands=commands["build_commands"],
            run_commands=commands["run_commands"],
            test_commands=commands["test_commands"],
    
            unknowns=[
                *unresolved_languages,
                *unresolved_frameworks,
                *unresolved_databases,
            ],
        )
            
    def detect_languages(self):
        extension_map = {
            ".py": "Python",
            ".js": "JavaScript",
            ".jsx": "JavaScript",
            ".ts": "TypeScript",
            ".tsx": "TypeScript",
            ".cs": "C#",
            ".java": "Java",
            ".go": "Go",
            ".rs": "Rust",
            ".php": "PHP",
        }
    
        
    
        language_evidence = {}
    
        

        for root, dirs, files in os.walk(self.project_path):
            dirs[:] = [
                directory
                for directory in dirs
                if directory.lower() not in {
                    "node_modules",
                    ".git",
                    ".venv",
                    "__pycache__",
                    "dist",
                    "build",
                    ".gradle",
                    "target",
                    "out",
                    "vendor",
                    "bin",
                    "obj",
                    "workspaces",
                    ".agentscaffold",
                    ".agents",
                }
            ]
        
            for filename in files:
                file = Path(root) / filename
                if not file.is_file():
                    continue
            
                if self.is_ignored_path(file):
                    continue
                
                relative_path = file.relative_to(self.project_path)
        
                language = extension_map.get(
                    file.suffix.lower()
                )
        
                if language is None:
                    continue
        
                evidence = Evidence(
                    path=str(relative_path),
                    signal=(
                        f"File extension "
                        f"'{file.suffix.lower()}'"
                    ),
                    source="language_scanner",
                )
        
                language_evidence.setdefault(
                    language,
                    [],
                ).append(evidence)
    
        claims = []
    
        total_language_files = sum(
            len(evidence_items)
            for evidence_items in language_evidence.values()
        )
    
        for language, evidence_items in sorted(
            language_evidence.items()
        ):
            file_count = len(evidence_items)
    
            detection_confidence = 0.99
    
            if total_language_files > 0:
                relevance_score = (
                    file_count / total_language_files
                )
            else:
                relevance_score = 0.0
    
            claims.append(
                ProjectClaim(
                    name=language,
                    category="language",
                    evidence=evidence_items,
                    detection_confidence=(
                        detection_confidence
                    ),
                    relevance_score=round(
                        relevance_score,
                        4,
                    ),
                    metadata={
                        "detected_file_count": file_count,
                        "total_language_file_count": (
                            total_language_files
                        ),
                    },
                )
            )
    
        return claims

    def detect_project_files(self):
        important_files = {
            "package.json",
            "requirements.txt",
            "pyproject.toml",
            "pom.xml",
            "build.gradle",
            "Dockerfile",
            "docker-compose.yml",
            "docker-compose.yaml",
        }
    
        detected_files = []
    
        for root, dirs, files in os.walk(self.project_path):
    
            dirs[:] = [
                d
                for d in dirs
                if d.lower() not in {
                    "node_modules",
                    ".git",
                    ".venv",
                    "__pycache__",
                    "build",
                    "dist",
                    ".gradle",
                    "target",
                    "obj",
                    "bin",
                    "workspaces",
                    ".agentscaffold",
                    ".agents",
                }
            ]
    
            for filename in files:
                if filename not in important_files:
                    continue
    
                file_path = Path(root) / filename
    
                if self.is_ignored_path(file_path):
                    continue
    
                detected_files.append(
                    str(file_path.relative_to(self.project_path))
                )
    
        return sorted(detected_files)

    def detect_important_directories(self):
        important_names = {
            "src",
            "app",
            "api",
            "backend",
            "frontend",
            "tests",
            "test",
            "services",
            "modules",
            "controllers",
            "models",
            "database",
            "db",
        }
    
        detected_directories = []
    
        for root, dirs, _ in os.walk(self.project_path):
    
            dirs[:] = [
                d
                for d in dirs
                if d.lower() not in {
                    "node_modules",
                    ".git",
                    ".venv",
                    "__pycache__",
                    "build",
                    "dist",
                    ".gradle",
                    "target",
                    "obj",
                    "bin",
                    "workspaces",
                    ".agentscaffold",
                    ".agents",
                }
            ]
    
            for directory_name in dirs:
                directory = Path(root) / directory_name
    
                if self.is_ignored_path(directory):
                    continue
    
                if directory.name.lower() in important_names:
                    detected_directories.append(
                        str(directory.relative_to(self.project_path))
                    )
    
        return sorted(detected_directories)
    

    def detect_frameworks(self):
        framework_signals = {
            "FastAPI": {
                "dependency_signals": ["fastapi"],
                "code_signals": [
                    "from fastapi import",
                    "import fastapi",
                    "fastapi(",
                ],
            },
            "Django": {
                "dependency_signals": ["django"],
                "code_signals": [
                    "from django",
                    "import django",
                    "django.setup(",
                ],
            },
            "Flask": {
                "dependency_signals": ["flask"],
                "code_signals": [
                    "from flask import",
                    "import flask",
                    "flask(",
                ],
            },
            "React": {
                "dependency_signals": ["react"],
                "code_signals": [
                    "from 'react'",
                    'from "react"',
                    "reactdom",
                    "usestate(",
                    "useeffect(",
                ],
            },
            "Next.js": {
                "dependency_signals": ["next"],
                "code_signals": [
                    "from 'next/",
                    'from "next/',
                    "nextconfig",
                ],
            },
            "Express": {
                "dependency_signals": ["express"],
                "code_signals": [
                    "require('express')",
                    'require("express")',
                    "from 'express'",
                    'from "express"',
                    "express()",
                ],
            },
            "Angular": {
                "dependency_signals": ["@angular/core"],
                "code_signals": [
                    "@component(",
                    "from '@angular/core'",
                    'from "@angular/core"',
                ],
            },
            "Vue": {
                "dependency_signals": ["vue"],
                "code_signals": [
                    "createapp(",
                    "from 'vue'",
                    'from "vue"',
                ],
            },
        }
    
        dependency_files = {
            "package.json",
            "requirements.txt",
            "pyproject.toml",
        }
    
        code_extensions = {
            ".py",
            ".js",
            ".jsx",
            ".ts",
            ".tsx",
        }
    
        detected_evidence = {}
    
        for root, dirs, files in os.walk(self.project_path):
    
            dirs[:] = [
                d
                for d in dirs
                if d.lower() not in {
                    "node_modules",
                    ".git",
                    ".venv",
                    "__pycache__",
                    "build",
                    "dist",
                    ".gradle",
                    "target",
                    "obj",
                    "bin",
                    "workspaces",
                    ".agentscaffold",
                    ".agents",
                }
            ]
    
            for filename in files:
    
                file_path = Path(root) / filename
    
                if not file_path.is_file():
                    continue
    
                if self.is_ignored_path(file_path):
                    continue
    
                relative_path = file_path.relative_to(
                    self.project_path
                )
    
                is_dependency_file = (
                    file_path.name in dependency_files
                )
    
                is_code_file = (
                    file_path.suffix.lower()
                    in code_extensions
                )
    
                if (
                    not is_dependency_file
                    and not is_code_file
                ):
                    continue
    
                try:
                    content = file_path.read_text(
                        encoding="utf-8",
                        errors="ignore",
                    ).lower()
    
                except OSError:
                    continue
    
                for framework, signals in framework_signals.items():
    
                    if is_dependency_file:
                        for signal in signals[
                            "dependency_signals"
                        ]:
                            if signal.lower() in content:
                                detected_evidence.setdefault(
                                    framework,
                                    [],
                                ).append(
                                    Evidence(
                                        path=str(relative_path),
                                        signal=(
                                            f"Dependency signal '{signal}'"
                                        ),
                                        source=(
                                            "framework_dependency_scanner"
                                        ),
                                    )
                                )
    
                    if is_code_file:
                        for signal in signals[
                            "code_signals"
                        ]:
                            if signal.lower() in content:
                                detected_evidence.setdefault(
                                    framework,
                                    [],
                                ).append(
                                    Evidence(
                                        path=str(relative_path),
                                        signal=(
                                            f"Code signal '{signal}'"
                                        ),
                                        source="framework_code_scanner",
                                    )
                                )
    
        claims = []
    
        for framework, evidence_items in sorted(
            detected_evidence.items()
        ):
    
            dependency_evidence = [
                item
                for item in evidence_items
                if item.source
                == "framework_dependency_scanner"
            ]
    
            code_evidence = [
                item
                for item in evidence_items
                if item.source
                == "framework_code_scanner"
            ]
    
            if dependency_evidence and code_evidence:
                confidence = 0.98
    
            elif len(code_evidence) >= 2:
                confidence = 0.92
    
            elif code_evidence:
                confidence = 0.82
    
            elif dependency_evidence:
                confidence = 0.68
    
            else:
                confidence = 0.0
    
            claims.append(
                ProjectClaim(
                    name=framework,
                    category="framework",
                    evidence=evidence_items,
                    detection_confidence=confidence,
                    relevance_score=None,
                    metadata={
                        "dependency_evidence_count": len(
                            dependency_evidence
                        ),
                        "code_evidence_count": len(
                            code_evidence
                        ),
                    },
                )
            )
    
        return claims
    
    def detect_databases(self):
        database_signals = {
            "PostgreSQL": {
                "dependency_signals": [
                    "psycopg2",
                    "psycopg",
                    "asyncpg",
                    "postgresql",
                ],
                "configuration_signals": [
                    "postgres://",
                    "postgresql://",
                    "postgres_host",
                    "postgres_db",
                ],
                "infrastructure_signals": [
                    "image: postgres",
                    "postgres:",
                ],
                "code_signals": [
                    "create_engine(",
                    "asyncpg.connect(",
                    "psycopg2.connect(",
                    "psycopg.connect(",
                ],
            },
            "MySQL": {
                "dependency_signals": [
                    "mysqlclient",
                    "pymysql",
                    "mysql-connector",
                    "mysql2",
                ],
                "configuration_signals": [
                    "mysql://",
                    "mysql_host",
                    "mysql_database",
                ],
                "infrastructure_signals": [
                    "image: mysql",
                    "mysql:",
                ],
                "code_signals": [
                    "pymysql.connect(",
                    "mysql.connector.connect(",
                    "createconnection(",
                ],
            },
            "MongoDB": {
                "dependency_signals": [
                    "pymongo",
                    "motor",
                    "mongoose",
                    "mongodb",
                ],
                "configuration_signals": [
                    "mongodb://",
                    "mongodb+srv://",
                    "mongo_uri",
                ],
                "infrastructure_signals": [
                    "image: mongo",
                    "mongo:",
                ],
                "code_signals": [
                    "mongoclient(",
                    "mongoose.connect(",
                ],
            },
            "Redis": {
                "dependency_signals": [
                    "redis",
                    "ioredis",
                ],
                "configuration_signals": [
                    "redis://",
                    "redis_host",
                    "redis_url",
                ],
                "infrastructure_signals": [
                    "image: redis",
                    "redis:",
                ],
                "code_signals": [
                    "redis(",
                    "redis.from_url(",
                    "createredisclient(",
                ],
            },
            "SQLite": {
                "dependency_signals": [
                    "sqlite3",
                    "better-sqlite3",
                ],
                "configuration_signals": [
                    "sqlite://",
                    "sqlite:///",
                ],
                "infrastructure_signals": [],
                "code_signals": [
                    "sqlite3.connect(",
                    "new database(",
                ],
            },
        }
    
        dependency_files = {
            "package.json",
            "requirements.txt",
            "pyproject.toml",
            "pipfile",
        }
    
        configuration_files = {
            ".env",
            ".env.example",
            ".env.sample",
            "settings.py",
            "config.py",
            "application.yml",
            "application.yaml",
            "application.properties",
        }
    
        infrastructure_files = {
            "docker-compose.yml",
            "docker-compose.yaml",
            "compose.yml",
            "compose.yaml",
        }
    
        code_extensions = {
            ".py",
            ".js",
            ".jsx",
            ".ts",
            ".tsx",
            ".java",
            ".cs",
            ".go",
            ".rs",
        }
    
        detected_evidence = {}
    
        for root, dirs, files in os.walk(self.project_path):
        
            dirs[:] = [
                d
                for d in dirs
                if d.lower() not in {
                    "node_modules",
                    ".git",
                    ".venv",
                    "__pycache__",
                    "build",
                    "dist",
                    ".gradle",
                    "target",
                    "obj",
                    "bin",
                    "workspaces",
                    ".agentscaffold",
                    ".agents",
                }
            ]
        
            for filename in files:
        
                file_path = Path(root) / filename
        
                if not file_path.is_file():
                    continue
        
                if self.is_ignored_path(file_path):
                    continue
        
                relative_path = file_path.relative_to(
                    self.project_path
                )
        
                file_name = file_path.name.lower()
        
                is_dependency_file = (
                    file_name in dependency_files
                )
        
                is_configuration_file = (
                    file_name in configuration_files
                )
        
                is_infrastructure_file = (
                    file_name in infrastructure_files
                )
        
                is_code_file = (
                    file_path.suffix.lower()
                    in code_extensions
                )
        
                if not any(
                    [
                        is_dependency_file,
                        is_configuration_file,
                        is_infrastructure_file,
                        is_code_file,
                    ]
                ):
                    continue
        
                try:
                    content = file_path.read_text(
                        encoding="utf-8",
                        errors="ignore",
                    ).lower()
        
                except OSError:
                    continue
 
                # Keep the rest of your existing detection logic here
                for database, signals in database_signals.items():
                    signal_groups = []
        
                    if is_dependency_file:
                        signal_groups.append(
                            (
                                "dependency_signals",
                                "database_dependency_scanner",
                            )
                        )
        
                    if is_configuration_file:
                        signal_groups.append(
                            (
                                "configuration_signals",
                                "database_configuration_scanner",
                            )
                        )
        
                    if is_infrastructure_file:
                        signal_groups.append(
                            (
                                "infrastructure_signals",
                                "database_infrastructure_scanner",
                            )
                        )
        
                    if is_code_file:
                        signal_groups.append(
                            (
                                "code_signals",
                                "database_code_scanner",
                            )
                        )
        
                    for signal_group, source in signal_groups:
                        for signal in signals[signal_group]:
                            if signal_group == "dependency_signals":
                                pattern = (
                                    r"(?<![a-zA-Z0-9_.-])"
                                    + re.escape(signal.lower())
                                    + r"(?![a-zA-Z0-9_.-])"
                                )
                            
                                matched = re.search(
                                    pattern,
                                    content,
                                ) is not None
                            else:
                                matched = signal.lower() in content
                            
                            if matched:
                                detected_evidence.setdefault(
                                    database,
                                    [],
                                ).append(
                                    Evidence(
                                        path=str(relative_path),
                                        signal=(
                                            f"{signal_group}: '{signal}'"
                                        ),
                                        source=source,
                                    )
                                )
    
        claims = []
    
        for database, evidence_items in sorted(
            detected_evidence.items()
        ):
            evidence_sources = {
                item.source for item in evidence_items
            }
    
            source_count = len(evidence_sources)
    
            has_code_evidence = (
                "database_code_scanner" in evidence_sources
            )
    
            has_configuration_evidence = (
                "database_configuration_scanner"
                in evidence_sources
            )
    
            has_infrastructure_evidence = (
                "database_infrastructure_scanner"
                in evidence_sources
            )
    
            if source_count >= 3:
                confidence = 0.99
            elif has_code_evidence and (
                has_configuration_evidence
                or has_infrastructure_evidence
            ):
                confidence = 0.96
            elif source_count >= 2:
                confidence = 0.90
            elif has_code_evidence:
                confidence = 0.82
            else:
                confidence = 0.65
    
            claims.append(
                ProjectClaim(
                    name=database,
                    category="database",
                    evidence=evidence_items,
                    detection_confidence=confidence,
                    metadata={
                        "evidence_source_count": source_count,
                        "evidence_sources": sorted(evidence_sources),
                    },
                )
            )
    
        return claims

    def detect_infrastructure(self):
        infrastructure_files = {
            "Dockerfile": "Docker",
            "docker-compose.yml": "Docker Compose",
            "docker-compose.yaml": "Docker Compose",
            "Jenkinsfile": "Jenkins",
            "azure-pipelines.yml": "Azure Pipelines",
        }
    
        detected = set()
    
        for root, dirs, files in os.walk(self.project_path):
    
            dirs[:] = [
                d
                for d in dirs
                if d.lower() not in {
                    "node_modules",
                    ".git",
                    ".venv",
                    "__pycache__",
                    "build",
                    "dist",
                    ".gradle",
                    "target",
                    "obj",
                    "bin",
                    "workspaces",
                    ".agentscaffold",
                    ".agents",
                }
            ]
    
            for filename in files:
                if filename in infrastructure_files:
                    detected.add(
                        infrastructure_files[filename]
                    )
    
        github_workflows = (
            self.project_path
            / ".github"
            / "workflows"
        )
    
        if github_workflows.exists():
            detected.add("GitHub Actions")
    
        return sorted(detected)
    def resolve_claims(self, claims):
        results = self.claim_resolution_pipeline.resolve_many(
            claims
        )
    
        accepted_claims = []
        unresolved_claims = []
    
        for result in results:
            status = result.final_decision.status.value
    
            result.claim.metadata["resolution_status"] = status
            result.claim.metadata["resolution_reason"] = (
                result.final_decision.reason
            )
            result.claim.metadata["verification_attempted"] = (
                result.verification_attempted
            )
    
            result.claim.metadata["decision_history"] = [
                {
                    "status": decision.status.value,
                    "reason": decision.reason,
                }
                for decision in result.decision_history
            ]
    
            if status == "accepted":
                accepted_claims.append(result.claim)
            else:
                unresolved_claims.append(result.claim)
    
        return accepted_claims, unresolved_claims