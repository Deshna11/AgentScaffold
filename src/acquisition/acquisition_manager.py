from pathlib import Path
from typing import Dict, Any, List, Type
from acquisition.base_provider import BaseRepositoryProvider

class RepositoryAcquisitionManager:
    _providers: List[Type[BaseRepositoryProvider]] = []

    @classmethod
    def register(cls, provider_cls: Type[BaseRepositoryProvider]):
        if provider_cls not in cls._providers:
            cls._providers.append(provider_cls)
        return provider_cls

    @classmethod
    def resolve_provider(cls, input_target: str) -> BaseRepositoryProvider:
        clean_target = input_target.strip('"\'')
        for provider_cls in cls._providers:
            instance = provider_cls()
            if instance.can_handle(clean_target):
                return instance
        raise ValueError(f"No repository acquisition provider available to handle input target: '{input_target}'")

    @classmethod
    def get_metadata(cls, input_target: str) -> Dict[str, Any]:
        provider = cls.resolve_provider(input_target)
        return provider.get_metadata(input_target)

    @classmethod
    def acquire(cls, input_target: str, workspace_root: Path) -> Path:
        provider = cls.resolve_provider(input_target)
        return provider.acquire(input_target, workspace_root)
