from pathlib import Path
from plugins.shared.communication.client import StableCoreClient

class CursorExtensionAdapter:
    """Cursor Extension settings panel wrapper.
    
    Provides sidebar settings widget and workspace status indicators.
    """
    
    def __init__(self, workspace: Path):
        self.client = StableCoreClient(workspace)
        
    def render_sidebar(self) -> str:
        return "Cursor Sidebar: AgentScaffold Active"

    def run_analysis(self) -> dict:
        return self.client.analyze_repository()
