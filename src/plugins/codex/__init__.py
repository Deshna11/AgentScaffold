from pathlib import Path
from plugins.shared.communication.client import StableCoreClient

class CodexPluginAdapter:
    """Codex / AGY local plugin adapter integration."""
    
    def __init__(self, workspace: Path):
        self.client = StableCoreClient(workspace)
        
    def get_adapter_config(self) -> dict:
        return {
            "id": "agentscaffold-codex",
            "version": "1.0.0",
            "type": "agy-plugin"
        }

    def run_analysis(self) -> dict:
        return self.client.analyze_repository()
