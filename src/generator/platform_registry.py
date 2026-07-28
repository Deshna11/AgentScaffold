from typing import Dict, List, Type
from generator.base_generator import BasePlatformGenerator

class PlatformRegistry:
    _registry: Dict[str, Type[BasePlatformGenerator]] = {}

    @classmethod
    def register(cls, generator_cls: Type[BasePlatformGenerator]):
        # Instantiate temporarily to read platform_id
        instance = generator_cls()
        cls._registry[instance.platform_id.lower()] = generator_cls
        return generator_cls

    @classmethod
    def get_generator(cls, platform_id: str) -> BasePlatformGenerator:
        key = platform_id.lower()
        if key not in cls._registry:
            raise ValueError(f"Unsupported platform generator: '{platform_id}'. Supported: {list(cls._registry.keys())}")
        return cls._registry[key]()

    @classmethod
    def list_supported_platforms(cls) -> List[Dict[str, str]]:
        platforms = []
        for key, gen_cls in cls._registry.items():
            inst = gen_cls()
            platforms.append({
                "id": inst.platform_id,
                "name": inst.platform_name,
            })
        return platforms
