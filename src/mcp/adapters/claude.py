import os
import json
import sys
from pathlib import Path
from typing import Optional

class ClaudeAdapter:
    @classmethod
    def get_config_path(cls) -> Path:
        """Returns target config location for Claude CLI."""
        return Path.home() / ".claude" / "mcp.json"

    @classmethod
    def register(cls, python_executable: str, server_script: str) -> bool:
        """Registers mcp tool config in Claude settings."""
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
                "args": [server_script]
            }
            
            with open(config_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            return True
        except Exception as e:
            print(f"Warning: Claude Code auto-registration skipped: {e}")
            print("\nPlease add the following snippet to ~/.claude/mcp.json manually:")
            print(json.dumps({
                "mcpServers": {
                  "agentscaffold": {
                    "command": python_executable,
                    "args": [server_script]
                  }
                }
            }, indent=2))
            return False
