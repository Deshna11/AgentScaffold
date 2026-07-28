import os
import json
import sys
from pathlib import Path
from typing import Optional

class ContinueAdapter:
    @classmethod
    def get_config_path(cls) -> Path:
        """Returns target config location for Continue."""
        return Path.home() / ".continue" / "config.json"

    @classmethod
    def register(cls, python_executable: str, server_script: str) -> bool:
        """Registers stdio MCP config block inside Continue config.json."""
        config_path = cls.get_config_path()
        try:
            config_path.parent.mkdir(parents=True, exist_ok=True)
            data = {}
            if config_path.exists():
                with open(config_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    
            mcp_list = data.setdefault("contextProviders", [])
            
            # Check if already present to prevent duplicate
            exists = False
            for provider in mcp_list:
                if provider.get("name") == "mcp" and provider.get("args", {}).get("url", "") == "agentscaffold":
                    exists = True
                    break
                    
            if not exists:
                mcp_list.append({
                    "name": "mcp",
                    "args": {
                        "url": "agentscaffold",
                        "command": python_executable,
                        "args": [server_script]
                    }
                })
                
            with open(config_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            return True
        except Exception as e:
            print(f"Warning: Continue auto-registration skipped: {e}")
            print("\nPlease add the following context provider block inside ~/.continue/config.json manually:")
            print(json.dumps({
                "name": "mcp",
                "args": {
                    "url": "agentscaffold",
                    "command": python_executable,
                    "args": [server_script]
                }
            }, indent=2))
            return False
