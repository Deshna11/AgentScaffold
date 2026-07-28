from pathlib import Path
from scanner.path_filter import PathFilter
from scanner.repository_walker import RepositoryWalker

class ApplicationScanner:
    def __init__(self, project_path):
        self.project_path = Path(project_path).resolve()
        self.path_filter = PathFilter(self.project_path)
        self.walker = RepositoryWalker(self.project_path)

    def scan(self):
        applications = []

        marker_files = {
            "package.json": "Node.js",
            "pyproject.toml": "Python",
            "requirements.txt": "Python",
            "pom.xml": "Java",
            "build.gradle": "Java / Gradle",
            "build.gradle.kts": "Kotlin / Gradle",
            ".csproj": "C# / .NET",
        }

        for file_path in self.walker.iter_files():
            if not file_path.is_file():
                continue
            if self.path_filter.is_ignored(file_path):
                continue

            detected_type = None

            if file_path.name in marker_files:
                detected_type = marker_files[file_path.name]

            elif file_path.suffix == ".csproj":
                detected_type = marker_files[".csproj"]

            if detected_type:
                application_path = file_path.parent

                applications.append(
                    {
                        "name": application_path.name,
                        "path": str(
                            application_path.relative_to(
                                self.project_path
                            )
                        ),
                        "type": detected_type,
                        "detected_from": str(
                            file_path.relative_to(
                                self.project_path
                            )
                        ),
                    }
                )

        return applications