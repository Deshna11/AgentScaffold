import os
from pathlib import Path


class RepositoryWalker:

    IGNORED_DIRECTORIES = {
        ".git",
        ".venv",
        "__pycache__",
        "node_modules",
        "build",
        "dist",
        ".gradle",
        "target",
        "obj",
        "bin",
        ".idea",
        ".vscode",
        "workspaces",
        ".agentscaffold",
        ".agents",
    }

    def __init__(self, project_path):
        self.project_path = Path(project_path).resolve()

    def iter_files(self):
        print(">>> RepositoryWalker.iter_files() is running")
        for root, dirs, files in os.walk(
            self.project_path,
            topdown=True,
            onerror=lambda e: None,
        ):
            dirs[:] = [
                d for d in dirs
                if d.lower() not in self.IGNORED_DIRECTORIES
            ]
    
            for filename in files:
                try:
                    yield Path(root) / filename
                except (OSError, FileNotFoundError):
                    continue

    def iter_directories(self):
        for root, dirs, _ in os.walk(
            self.project_path,
            topdown=True,
            onerror=lambda e: None,
        ):

            dirs[:] = [
                d
                for d in dirs
                if d.lower()
                not in self.IGNORED_DIRECTORIES
            ]

            for directory in dirs:
                yield Path(root) / directory