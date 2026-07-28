import os
from pathlib import Path

from scanner.path_filter import PathFilter
from scanner.repository_walker import RepositoryWalker

class ModuleScanner:
    def __init__(self, project_path):
        self.project_path = Path(project_path).resolve()
        self.path_filter = PathFilter(self.project_path)
        self.walker = RepositoryWalker(
            self.project_path
        )

    def scan(self):
        modules = []

        module_names = {
            "services",
            "controllers",
            "models",
            "modules",
            "api",
            "database",
            "db",
        }

        code_extensions = {
            ".py",
            ".js",
            ".ts",
            ".tsx",
            ".cs",
            ".java",
            ".go",
            ".rs",
        }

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

            current_dir = Path(root)

            if current_dir == self.project_path:
                continue

            if self.path_filter.is_ignored(current_dir):
                continue

            relative_path = current_dir.relative_to(
                self.project_path
            )

            if (
                "agent" in relative_path.parts
                or ".codex" in relative_path.parts
            ):
                continue

            if current_dir.name.lower() not in module_names:
                continue

            code_file_count = 0

            for _, _, module_files in os.walk(current_dir):
                for filename in module_files:
                    if (
                        Path(filename).suffix.lower()
                        in code_extensions
                    ):
                        code_file_count += 1

            modules.append(
                {
                    "name": current_dir.name,
                    "path": str(relative_path),
                    "code_file_count": code_file_count,
                }
            )

        return modules