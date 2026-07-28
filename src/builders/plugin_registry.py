from typing import Dict, List, Type
from builders.base_builder import BasePluginBuilder

class PluginBuilderRegistry:
    _registry: Dict[str, Type[BasePluginBuilder]] = {}

    @classmethod
    def register(cls, builder_cls: Type[BasePluginBuilder]):
        instance = builder_cls()
        cls._registry[instance.plugin_id.lower()] = builder_cls
        return builder_cls

    @classmethod
    def get_builder(cls, plugin_id: str) -> BasePluginBuilder:
        key = plugin_id.lower()
        if key not in cls._registry:
            raise ValueError(f"Unsupported plugin builder: '{plugin_id}'. Supported: {list(cls._registry.keys())}")
        return cls._registry[key]()

    @classmethod
    def list_supported_plugins(cls) -> List[Dict[str, str]]:
        plugins = []
        for key, builder_cls in cls._registry.items():
            inst = builder_cls()
            plugins.append({
                "id": inst.plugin_id,
                "name": inst.plugin_name,
                "manifest": inst.manifest_filename,
            })
        return plugins
