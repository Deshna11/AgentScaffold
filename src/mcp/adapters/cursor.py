import os
import json
import sys
from pathlib import Path

class CursorAdapter:
    @classmethod
    def get_config_path(cls) -> Optional[Path]:
        """Detects and returns globalCursor storage settings location."""
        if sys.platform == "win32":
            path = Path(os.environ.get("APPDATA", "")) / "Cursor" / "User" / "globalStorage" / "storage.json"
        elif sys.platform == "darwin":
            path = Path.home() / "Library" / "Application Support" / "Cursor" / "User" / "globalStorage" / "storage.json"
        else:
            path = Path.home() / ".config" / "Cursor" / "User" / "globalStorage" / "storage.json"
        return path if path.parent.exists() else None

    @classmethod
    def register(cls, python_executable: str, server_script: str) -> bool:
        """Registers the stdio MCP server inside Cursor settings."""
        config_path = cls.get_config_path()
        if not config_path:
            cls._print_fallback(python_executable, server_script, "Cursor configuration folder not found.")
            return False
            
        try:
            data = {}
            if config_path.exists():
                with open(config_path, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    
            mcp_servers = data.setdefault("mcpServers", {})
            mcp_servers["agentscaffold"] = {
                "command": python_executable,
                "args": [server_script],
                "type": "stdio",
                "enabled": True
            }
            
            with open(config_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            return True
        except Exception as e:
            cls._print_fallback(python_executable, server_script, str(e))
            return False

    @classmethod
    def _print_fallback(cls, python_executable: str, server_script: str, reason: str):
        print(f"Warning: Cursor auto-registration skipped: {reason}")
        print("\nPlease add the following MCP config manually in Cursor Settings (Settings -> MCP -> Add New MCP Server):")
        print(json.dumps({
            "agentscaffold": {
                "command": python_executable,
                "args": [server_script],
                "type": "stdio"
            }
        }, indent=2))
