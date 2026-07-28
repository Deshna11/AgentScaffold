import os
import shutil
import subprocess
import uuid
import json
import urllib.request
from pathlib import Path
from urllib.parse import urlparse
from typing import Dict, Any, Optional
from acquisition.base_provider import BaseRepositoryProvider
from acquisition.acquisition_manager import RepositoryAcquisitionManager

@RepositoryAcquisitionManager.register
class GitHubRepositoryProvider(BaseRepositoryProvider):
    @property
    def provider_id(self) -> str:
        return "github"

    def can_handle(self, input_target: str) -> bool:
        clean = input_target.strip('"\'')
        return clean.startswith("http://") or clean.startswith("https://") or "github.com" in clean

    def _parse_repo_name(self, repository_url: str) -> str:
        parsed_url = urlparse(repository_url)
        repo_name = Path(parsed_url.path).name
        if repo_name.endswith(".git"):
            repo_name = repo_name[:-4]
        return repo_name or "repository"

    def _parse_owner_repo(self, repository_url: str) -> Optional[tuple[str, str]]:
        parsed = urlparse(repository_url)
        parts = [p for p in parsed.path.strip("/").split("/") if p]
        if len(parts) >= 2:
            owner = parts[0]
            repo = parts[1][:-4] if parts[1].endswith(".git") else parts[1]
            return owner, repo
        return None

    def get_metadata(self, input_target: str) -> Dict[str, Any]:
        clean_url = input_target.strip('"\'')
        repo_name = self._parse_repo_name(clean_url)
        metadata = {
            "provider": self.provider_id,
            "repository_name": repo_name,
            "repository_url": clean_url,
            "is_local": False,
            "large_repo_warning": None,
            "size_kb": 0,
            "size_mb": 0.0,
        }

        owner_repo = self._parse_owner_repo(clean_url)
        if owner_repo:
            owner, repo = owner_repo
            api_url = f"https://api.github.com/repos/{owner}/{repo}"
            try:
                req = urllib.request.Request(api_url, headers={"User-Agent": "AgentScaffold-Acquisition/1.0"})
                with urllib.request.urlopen(req, timeout=3) as resp:
                    if resp.status == 200:
                        data = json.loads(resp.read().decode("utf-8"))
                        size_kb = data.get("size", 0)
                        size_mb = round(size_kb / 1024, 2)
                        metadata["size_kb"] = size_kb
                        metadata["size_mb"] = size_mb
                        metadata["default_branch"] = data.get("default_branch", "main")

                        if size_kb > 102400:  # Repo > 100 MB
                            metadata["large_repo_warning"] = (
                                f"Large repository detected ({size_mb} MB). "
                                f"Temporary shallow clone (--depth 1) will be used to optimize acquisition time."
                            )
            except Exception:
                pass

        return metadata

    def acquire(self, input_target: str, workspace_root: Path) -> Path:
        clean_url = input_target.strip('"\'')
        repo_name = self._parse_repo_name(clean_url)

        workspace_id = str(uuid.uuid4())
        workspace = workspace_root / workspace_id
        destination = workspace / repo_name

        env = os.environ.copy()
        env["GIT_LFS_SKIP_SMUDGE"] = "1"  # Skip downloading large binary LFS blobs for code scanning

        cmd = [
            "git", "clone",
            "--depth", "1",
            "--recurse-submodules",
            "--shallow-submodules",
            clean_url,
            str(destination)
        ]

        try:
            subprocess.run(
                cmd,
                check=True,
                capture_output=True,
                text=True,
                env=env
            )
        except subprocess.CalledProcessError as error:
            # Fallback retry without submodule flags if submodule shallow clone fails
            try:
                fallback_cmd = ["git", "clone", "--depth", "1", clean_url, str(destination)]
                subprocess.run(fallback_cmd, check=True, capture_output=True, text=True, env=env)
            except subprocess.CalledProcessError as fb_error:
                if workspace.exists():
                    shutil.rmtree(workspace, ignore_errors=True)
                raise RuntimeError(
                    fb_error.stderr.strip() or error.stderr.strip() or "Repository clone failed."
                ) from fb_error

        return destination
