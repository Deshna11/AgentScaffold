from abc import ABC, abstractmethod
from typing import Dict, List
from pydantic import BaseModel
from models.universal_knowledge import UniversalKnowledgeModel

class PluginPackage(BaseModel):
    plugin_id: str
    plugin_name: str
    manifest_filename: str
    files: Dict[str, str]  # relative file path -> file content

class BasePluginBuilder(ABC):
    @property
    @abstractmethod
    def plugin_id(self) -> str:
        """Unique key identifying the plugin target platform (e.g. 'codex', 'claude', 'cursor')."""
        pass

    @property
    @abstractmethod
    def plugin_name(self) -> str:
        """Human readable plugin name (e.g. 'Claude Code Plugin')."""
        pass

    @property
    @abstractmethod
    def manifest_filename(self) -> str:
        """Manifest or key entrypoint filename (e.g. '.claude-plugin/plugin.json')."""
        pass

    @abstractmethod
    def build(self, knowledge: UniversalKnowledgeModel) -> PluginPackage:
        """
        Transforms the UniversalKnowledgeModel into a complete platform-specific AI Plugin Package.
        Returns a PluginPackage instance containing all generated plugin files.
        """
        pass
