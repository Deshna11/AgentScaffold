from abc import ABC, abstractmethod
from pathlib import Path
from typing import Dict, Any, Optional

class BaseRepositoryProvider(ABC):
    @property
    @abstractmethod
    def provider_id(self) -> str:
        """Unique key identifying provider (e.g. 'github', 'local', 'gitlab', 'bitbucket', 'azure')."""
        pass

    @abstractmethod
    def can_handle(self, input_target: str) -> bool:
        """Returns True if this provider can handle the given input target (URL or file path)."""
        pass

    @abstractmethod
    def get_metadata(self, input_target: str) -> Dict[str, Any]:
        """
        Retrieves pre-acquisition metadata (e.g., repository name, size estimate, warnings).
        Must be lightweight and fast (< 1s).
        """
        pass

    @abstractmethod
    def acquire(self, input_target: str, workspace_root: Path) -> Path:
        """
        Acquires the repository into a local workspace directory and returns the absolute Path.
        For remote providers, performs a temporary shallow clone (--depth 1).
        For local providers, validates and returns the local directory path.
        """
        pass
