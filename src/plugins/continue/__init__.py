from pathlib import Path
from plugins.shared.communication.client import StableCoreClient

class ContinuePluginAdapter:
    """Continue.dev contextProvider and command wrapper."""
    
    def __init__(self, workspace: Path):
        self.client = StableCoreClient(workspace)
        
    def get_provider_spec(self) -> dict:
        return {
            "name": "agentscaffold",
            "type": "contextProvider",
            "description": "Injects PKM rules models context"
        }

    def run_analysis(self) -> dict:
        return self.client.analyze_repository()
