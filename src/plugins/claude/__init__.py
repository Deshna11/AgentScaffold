from pathlib import Path
from plugins.shared.communication.client import StableCoreClient

class ClaudePluginAdapter:
    """Claude Code Native Plugin wrapper.
    
    Provides CLI command registration hooks for Claude Code console integrations.
    """
    
    def __init__(self, workspace: Path):
        self.client = StableCoreClient(workspace)
        
    def register_commands(self) -> list:
        return ["/agentscaffold", "/agentscaffold-status"]

    def run_analysis(self) -> dict:
        return self.client.analyze_repository()
