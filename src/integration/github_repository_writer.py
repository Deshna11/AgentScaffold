import subprocess
from pathlib import Path
import uuid

class GitHubRepositoryWriter:
    GENERATED_PATHS = [
        "AGENTS.md",
        ".agentscaffold",
        "CLAUDE.md",
        ".claude",
        ".cursorrules",
        ".cursor",
        ".continue",
        ".windsurfrules",
        ".windsurf",
    ]

    def __init__(self, repository_path, dry_run=True):
        self.repository_path = Path(repository_path).resolve()
        self.dry_run = dry_run

    def preview(self):
        files = []
        for generated_path in self.GENERATED_PATHS:
            path = self.repository_path / generated_path
            if not path.exists():
                continue
            if path.is_file():
                files.append(generated_path)
                continue
            for file in path.rglob("*"):
                if not file.is_file():
                    continue
                try:
                    files.append(str(file.relative_to(self.repository_path)))
                except ValueError:
                    pass
        print(files)
        return sorted(files)

    def create_branch(self):
        if self.dry_run:
            return {"branch": "agentscaffold/preview", "output": "[DRY RUN] git checkout -b"}

        # Ensure git repo is initialized if needed
        git_dir = self.repository_path / ".git"
        if not git_dir.exists():
            try:
                self._run("git", "init")
            except Exception:
                pass

        branch_name = "agentscaffold/" + str(uuid.uuid4())[:8]
        try:
            branch_output = self._run("git", "checkout", "-b", branch_name)
        except Exception:
            try:
                branch_output = self._run("git", "checkout", "-B", branch_name)
            except Exception as e:
                branch_name = "main (local workspace)"
                branch_output = f"Applied directly to local directory ({e})"

        return {
            "branch": branch_name,
            "output": branch_output,
        }

    def stage_generated_files(self):
        if self.dry_run:
            return
        for generated_path in self.GENERATED_PATHS:
            path = self.repository_path / generated_path
            if path.exists():
                try:
                    self._run("git", "add", generated_path)
                except Exception:
                    pass

    def commit(self):
        if self.dry_run:
            return "[DRY RUN] git commit"
        try:
            # Check/set local git user identity if unconfigured
            try:
                self._run("git", "config", "user.name")
            except Exception:
                try:
                    self._run("git", "config", "user.name", "AgentScaffold")
                    self._run("git", "config", "user.email", "agent@scaffold.local")
                except Exception:
                    pass

            return self._run("git", "commit", "-m", "Add repository agent package")
        except Exception as e:
            return f"Files saved locally ({e})"

    def _run(self, *command):
        if self.dry_run:
            return "[DRY RUN] " + " ".join(command)

        result = subprocess.run(
            command,
            cwd=self.repository_path,
            capture_output=True,
            text=True,
        )

        if result.returncode != 0:
            raise RuntimeError(
                result.stderr.strip() or result.stdout.strip()
            )

        return result.stdout.strip()