import json
from pathlib import Path
from scanner.path_filter import PathFilter
import os
from scanner.repository_walker import RepositoryWalker

class CommandScanner:
    def __init__(self, project_path):
        self.project_path = Path(project_path).resolve()
        self.path_filter = PathFilter(self.project_path)
        self.walker = RepositoryWalker(
            self.project_path
        )

    def scan(self):
        return {
            "build_commands": self.detect_build_commands(),
            "run_commands": self.detect_run_commands(),
            "test_commands": self.detect_test_commands(),
        }

    def detect_build_commands(self):
        commands = []

        for package_file in self.iter_files("package.json"):
            try:
                data = json.loads(
                    package_file.read_text(encoding="utf-8")
                )
                if self.path_filter.is_ignored(package_file):
                    continue
                scripts = data.get("scripts", {})
                
                if "build" in scripts:
                    commands.append(
                        f"npm run build  # {self.relative_parent(package_file)}"
                    )

            except (OSError, json.JSONDecodeError):
                continue

        if any(
            file.name == "pom.xml"
            for file in self.walker.iter_files()
        ):
            commands.append("mvn package")

        if any(
            file.name == "build.gradle"
            for file in self.walker.iter_files()
        ):
            commands.append("gradle build")

        return commands

    def detect_run_commands(self):
        commands = []

        for package_file in self.iter_files("package.json"):
            try:
                data = json.loads(
                    package_file.read_text(encoding="utf-8")
                )

                scripts = data.get("scripts", {})

                for script in ("start", "dev"):
                    if script in scripts:
                        commands.append(
                            f"npm run {script}  # {self.relative_parent(package_file)}"
                        )

            except (OSError, json.JSONDecodeError):
                continue

        return commands

    def detect_test_commands(self):
        commands = []

        for package_file in self.iter_files("package.json"):
            try:
                data = json.loads(
                    package_file.read_text(encoding="utf-8")
                )

                scripts = data.get("scripts", {})

                if "test" in scripts:
                    commands.append(
                        f"npm test  # {self.relative_parent(package_file)}"
                    )

            except (OSError, json.JSONDecodeError):
                continue

        for requirements_file in self.iter_files("requirements.txt"):
            try:
                content = requirements_file.read_text(
                    encoding="utf-8",
                    errors="ignore",
                ).lower()

                if "pytest" in content:
                    commands.append(
                        f"pytest  # {self.relative_parent(requirements_file)}"
                    )

            except OSError:
                continue

        return commands

    def relative_parent(self, file_path):
        return str(
            file_path.parent.relative_to(self.project_path)
        )
    def iter_files(self, filename):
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
                }
            ]
    
            for file in files:
                if file == filename:
                    yield Path(root) / file