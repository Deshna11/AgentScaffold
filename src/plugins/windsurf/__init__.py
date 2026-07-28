from pathlib import Path
from plugins.shared.communication.client import StableCoreClient

class WindsurfPluginAdapter:
    """Windsurf Cascade configuration plugin integration."""
    
    def __init__(self, workspace: Path):
        self.client = StableCoreClient(workspace)
        
    def get_capabilities(self) -> list:
        return ["rules_monitoring", "diagnostics_audit"]

    def run_analysis(self) -> dict:
        return self.client.analyze_repository()
