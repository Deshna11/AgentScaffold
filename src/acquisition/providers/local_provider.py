from pathlib import Path
from typing import Dict, Any
from acquisition.base_provider import BaseRepositoryProvider
from acquisition.acquisition_manager import RepositoryAcquisitionManager

@RepositoryAcquisitionManager.register
class LocalDirectoryProvider(BaseRepositoryProvider):
    @property
    def provider_id(self) -> str:
        return "local"

    def can_handle(self, input_target: str) -> bool:
        clean = input_target.strip('"\'')
        if clean.startswith("http://") or clean.startswith("https://") or "github.com" in clean:
            return False
        path = Path(clean)
        return path.exists() or len(clean.split("\\")) > 1 or len(clean.split("/")) > 1

    def get_metadata(self, input_target: str) -> Dict[str, Any]:
        clean = input_target.strip('"\'')
        path = Path(clean).resolve()
        return {
            "provider": self.provider_id,
            "repository_name": path.name,
            "local_path": str(path),
            "is_local": True
        }

    def acquire(self, input_target: str, workspace_root: Path) -> Path:
        clean = input_target.strip('"\'')
        path = Path(clean).resolve()
        if not path.exists() or not path.is_dir():
            raise FileNotFoundError(f"Local repository directory not found: '{input_target}'")
        return path
