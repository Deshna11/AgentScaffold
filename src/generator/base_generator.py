from abc import ABC, abstractmethod
from typing import Dict
from models.universal_knowledge import UniversalKnowledgeModel

class BasePlatformGenerator(ABC):
    @property
    @abstractmethod
    def platform_id(self) -> str:
        """Unique key identifying the platform (e.g. 'codex', 'claude', 'cursor')."""
        pass

    @property
    @abstractmethod
    def platform_name(self) -> str:
        """Human readable platform name (e.g. 'Claude Code')."""
        pass

    @abstractmethod
    def generate(self, knowledge: UniversalKnowledgeModel) -> Dict[str, str]:
        """
        Transforms the UniversalKnowledgeModel into platform-specific files.
        Returns a dictionary mapping relative file path -> file content.
        """
        pass
