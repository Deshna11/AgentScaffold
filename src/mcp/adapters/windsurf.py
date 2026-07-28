import os
import json
import sys
from pathlib import Path
from typing import Optional

class WindsurfAdapter:
    @classmethod
    def get_config_path(cls) -> Path:
        """Returns standard configuration file paths for Windsurf."""
        # Try ~/.windsurf/mcp.json
        p1 = Path.home() / ".windsurf" / "mcp.json"
        if p1.parent.exists():
            return p1
        # Fallback to ~/.codeium/windsurf/mcp.json
        p2 = Path.home() / ".codeium" / "windsurf" / "mcp.json"
        return p2

    @classmethod
    def register(cls, python_executable: str, server_script: str) -> bool:
        """Registers the stdio process inside Windsurf settings."""
        config_path = cls.get_config_path()
        try:
            config_path.parent.mkdir(parents=True, exist_ok=True)
            data = {}
            if config_path.exists():
                with open(config_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    
            mcp_servers = data.setdefault("mcpServers", {})
            mcp_servers["agentscaffold"] = {
                "command": python_executable,
                "args": [server_script],
                "type": "stdio"
            }
            
            with open(config_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            return True
        except Exception as e:
            print(f"Warning: Windsurf auto-registration skipped: {e}")
            print("\nPlease add the following snippet to ~/.windsurf/mcp.json manually:")
            print(json.dumps({
                "mcpServers": {
                  "agentscaffold": {
                    "command": python_executable,
                    "args": [server_script],
                    "type": "stdio"
                  }
                }
            }, indent=2))
            return False
