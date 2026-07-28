from dataclasses import dataclass
from typing import Dict, Any, Optional

@dataclass
class PluginState:
    workspace_loaded: bool = False
    active_project_path: Optional[str] = None
    generation_mode: str = "host_ai"
    default_provider: str = "gemini"
    diagnostics_ok: bool = True
