from dataclasses import dataclass, field
from pathlib import Path
import re
from scanner.repository_walker import RepositoryWalker
import os

@dataclass
class TaskDomain:
    name: str
    relevant_paths: list[str] = field(default_factory=list)
    signals: list[str] = field(default_factory=list)
    evidence_count: int = 0
    confidence: float = 0.0
    symbol_evidence_count: int = 0


class TaskDomainScanner:
    def __init__(self, project_path):
        self.project_path = Path(project_path).resolve()
        self.walker = RepositoryWalker(
            self.project_path
        )
        self.ignored_path_parts = {
            ".git",
            ".agents",
            ".agentscaffold",
            ".codex",
            "agent",
            "node_modules",
            ".venv",
            "venv",
            "__pycache__",
            "dist",
            "build",
            "vendor",
            "vendors",
            "pods",
            ".yarn",
            ".cxx",
            "bin",
            "obj",
            "wp-admin",
            "wp-includes",
            "plugins",
            "themes",
            "languages",
            "uploads",
            "assets",
            "workspaces",
        }
        self.ignored_directories = {
            ".git",
            ".agents",
            ".agentscaffold",
            ".codex",
            "agent",
            "node_modules",
            ".venv",
            "venv",
            "__pycache__",
            "dist",
            "build",
            "workspaces",
        }

        self.ignored_terms = {
            "src",
            "test",
            "tests",
            "main",
            "app",
            "index",
            "component",
            "components",
            "service",
            "services",
            "model",
            "models",
            "utils",
            "config",
            "backend",
            "frontend",
            "python",
            "typescript",
            "javascript",
        }


    def scan(self):
        term_evidence = {}
    
        ignored_dirs = {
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
    
        for root, dirs, files in os.walk(self.project_path):
    
            dirs[:] = [
                d
                for d in dirs
                if d.lower() not in ignored_dirs
            ]
    
            for filename in files:
    
                file = Path(root) / filename
    
                if not self._is_source_file(file):
                    continue
    
                relative_path = file.relative_to(
                    self.project_path
                )
    
                if self._is_ignored(relative_path):
                    continue
    
                path_terms = self._extract_path_terms(
                    relative_path
                )
    
                symbol_terms = self._extract_symbol_terms(
                    file
                )
    
                all_terms = path_terms | symbol_terms
    
                for term in all_terms:
    
                    evidence = term_evidence.setdefault(
                        term,
                        {
                            "paths": set(),
                            "symbol_paths": set(),
                        },
                    )
    
                    evidence["paths"].add(
                        str(relative_path)
                    )
    
                    if term in symbol_terms:
                        evidence["symbol_paths"].add(
                            str(relative_path)
                        )
    
        domains = []
    
        for term, evidence in sorted(
            term_evidence.items()
        ):
    
            paths = evidence["paths"]
            symbol_paths = evidence["symbol_paths"]
    
            if len(paths) < 2:
                continue
    
            if not symbol_paths:
                continue
    
            confidence = self._calculate_confidence(
                len(paths)
            )
    
            if confidence < 0.6:
                continue
    
            sorted_paths = sorted(paths)
    
            domains.append(
                TaskDomain(
                    name=term,
                    relevant_paths=sorted_paths[:20],
                    signals=[
                        (
                            f"Domain signal '{term}' appears "
                            f"across {len(paths)} project files "
                            f"with code-symbol evidence in "
                            f"{len(symbol_paths)} files"
                        )
                    ],
                    evidence_count=len(paths),
                    confidence=confidence,
                    symbol_evidence_count=len(
                        symbol_paths
                    ),
                )
            )
    
        return domains
    def _is_ignored(self, relative_path):
        parts = {
            part.lower()
            for part in relative_path.parts
        }
    
        if parts & self.ignored_path_parts:
            return True
    
        return False
    
    def _is_source_file(self, file):
        source_extensions = {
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
    
        return file.suffix.lower() in source_extensions

    def _extract_path_terms(self, relative_path):
        terms = set()
    
        for part in relative_path.parts:
            stem = Path(part).stem
    
            tokens = re.findall(
                r"[A-Za-z][A-Za-z0-9]+",
                stem,
            )
    
            for token in tokens:
                normalized = token.lower()
    
                if self._is_valid_term(normalized):
                    terms.add(normalized)
    
        return terms


    def _extract_symbol_terms(self, file):
        terms = set()
    
        try:
            content = file.read_text(
                encoding="utf-8",
                errors="ignore",
            )
    
            symbol_patterns = [
                r"\bclass\s+([A-Za-z][A-Za-z0-9_]*)",
                r"\binterface\s+([A-Za-z][A-Za-z0-9_]*)",
                r"\b(?:def|function)\s+([A-Za-z][A-Za-z0-9_]*)",
            ]
    
            for pattern in symbol_patterns:
                for symbol in re.findall(pattern, content):
                    words = re.findall(
                        r"[A-Z]?[a-z]+|[A-Z]+(?=[A-Z]|$)",
                        symbol,
                    )
    
                    for word in words:
                        normalized = word.lower()
    
                        if self._is_valid_term(normalized):
                            terms.add(normalized)
    
        except OSError:
            pass
    
        return terms
    
    def _is_valid_term(self, term):
        if len(term) < 4:
            return False
    
        if term in self.ignored_terms:
            return False
    
        if any(character.isdigit() for character in term):
            return False
    
        return True

    def _calculate_confidence(self, evidence_count):
        if evidence_count >= 8:
            return 0.95

        if evidence_count >= 5:
            return 0.85

        if evidence_count >= 3:
            return 0.75

        if evidence_count >= 2:
            return 0.6

        return 0.0