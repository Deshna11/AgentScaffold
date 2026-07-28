import json
from pathlib import Path
from typing import Dict, Any, Optional

class ConfigurationManager:
    CONFIG_DIR = Path.home() / ".agentscaffold"
    CONFIG_FILE = CONFIG_DIR / "config.json"
    
    @classmethod
    def load(cls) -> Dict[str, Any]:
        """Loads and returns multi-provider config."""
        if not cls.CONFIG_FILE.exists():
            return {"default_provider": "", "providers": {}}
        try:
            with open(cls.CONFIG_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                if not isinstance(data, dict):
                    return {"default_provider": "", "providers": {}}
                return data
        except Exception:
            return {"default_provider": "", "providers": {}}

    @classmethod
    def save(cls, config: Dict[str, Any]):
        """Saves configuration data to file."""
        cls.CONFIG_DIR.mkdir(parents=True, exist_ok=True)
        try:
            with open(cls.CONFIG_FILE, "w", encoding="utf-8") as f:
                json.dump(config, f, indent=2)
        except Exception:
            pass

    @classmethod
    def set_provider(cls, provider: str, model: str):
        """Adds or updates a provider configuration."""
        config = cls.load()
        config.setdefault("providers", {})
        config["providers"][provider] = {
            "model": model,
            "credential": f"agentscaffold_{provider}"
        }
        if not config.get("default_provider"):
            config["default_provider"] = provider
        cls.save(config)

    @classmethod
    def set_default_provider(cls, provider: str) -> bool:
        """Sets the active default provider."""
        config = cls.load()
        if provider in config.get("providers", {}):
            config["default_provider"] = provider
            cls.save(config)
            return True
        return False

    @classmethod
    def remove_provider(cls, provider: str) -> bool:
        """Removes a provider from configuration."""
        config = cls.load()
        providers = config.get("providers", {})
        if provider in providers:
            del providers[provider]
            if config.get("default_provider") == provider:
                config["default_provider"] = list(providers.keys())[0] if providers else ""
            cls.save(config)
            return True
        return False
