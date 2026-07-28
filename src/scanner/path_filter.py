from pathlib import Path


class PathFilter:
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
        "workspaces",
        ".agentscaffold",
        ".agents",
    }

    IGNORED_PATH_PATTERNS = {
        ("wp-content", "plugins"),
        ("wp-includes",),
    }

    def __init__(self, project_path):
        self.project_path = Path(project_path).resolve()

    def is_ignored(self, path):
        path = Path(path).resolve()

        try:
            relative_path = path.relative_to(
                self.project_path
            )
        except ValueError:
            return True

        parts = tuple(
            part.lower()
            for part in relative_path.parts
        )

        if any(
            part in self.IGNORED_DIRECTORY_NAMES
            for part in parts
        ):
            return True

        for pattern in self.IGNORED_PATH_PATTERNS:
            pattern_length = len(pattern)

            for index in range(
                len(parts) - pattern_length + 1
            ):
                if (
                    parts[index:index + pattern_length]
                    == pattern
                ):
                    return True

        return False