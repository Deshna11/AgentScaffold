from pathlib import Path
from typing import Dict, Any
from acquisition.acquisition_manager import RepositoryAcquisitionManager

class RepositoryService:
    def __init__(self):
        self.workspace_root = (
            Path(__file__).resolve().parents[3]
            / "workspaces"
        )
        self.workspace_root.mkdir(
            parents=True,
            exist_ok=True,
        )

    def get_repository_metadata(self, input_target: str) -> Dict[str, Any]:
        return RepositoryAcquisitionManager.get_metadata(input_target)

    def clone_repository(self, repository_url: str) -> Path:
        return RepositoryAcquisitionManager.acquire(repository_url, self.workspace_root)