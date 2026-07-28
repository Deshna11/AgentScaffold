import json
from pathlib import Path
from typing import Dict, Any
from plugins.shared.models.schemas import PluginState

class PluginStateManager:
    """Manages active plugin instance variables and saved preferences."""
    
    def __init__(self, settings_path: Path):
        self.settings_path = Path(settings_path).resolve()
        
    def load_state(self) -> PluginState:
        if not self.settings_path.exists():
            return PluginState()
        try:
            content = self.settings_path.read_text(encoding="utf-8")
            data = json.loads(content)
            return PluginState(**data)
        except Exception:
            return PluginState()

    def save_state(self, state: PluginState) -> bool:
        try:
            self.settings_path.parent.mkdir(parents=True, exist_ok=True)
            import dataclasses
            content = json.dumps(dataclasses.asdict(state), indent=2)
            self.settings_path.write_text(content, encoding="utf-8")
            return True
        except Exception:
            return False
