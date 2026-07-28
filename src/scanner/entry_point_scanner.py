import os
from pathlib import Path
from scanner.path_filter import PathFilter
from scanner.repository_walker import RepositoryWalker

class EntryPointScanner:
    def __init__(self, project_path):
        self.project_path = Path(project_path).resolve()
        self.path_filter = PathFilter(self.project_path)
        self.walker = RepositoryWalker(
            self.project_path
        )

    def scan(self):
        entry_points = []

        entry_file_names = {
            "main.py",
            "app.py",
            "manage.py",
            "server.js",
            "server.ts",
            "index.js",
            "index.ts",
            "Program.cs",
            "Startup.cs",
            "main.go",
        }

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

                if self.path_filter.is_ignored(file_path):
                    continue

                relative_path = file_path.relative_to(
                    self.project_path
                )

                if (
                    "agent" in relative_path.parts
                    or ".codex" in relative_path.parts
                ):
                    continue

                if filename in entry_file_names:
                    entry_points.append(
                        {
                            "name": filename,
                            "path": str(relative_path),
                        }
                    )

        return entry_points