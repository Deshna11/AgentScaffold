from typing import Dict, Any, List
from models.knowledge_graph import KnowledgeGraph

class RepositoryValidator:
    def __init__(self, scan_result: Dict[str, Any]):
        self.scan_result = scan_result
        
        self.languages = {c.get("name", "").lower() for c in scan_result.get("languages", []) if c.get("name")}
        self.frameworks = {c.get("name", "").lower() for c in scan_result.get("frameworks", []) if c.get("name")}
        self.databases = {c.get("name", "").lower() for c in scan_result.get("databases", []) if c.get("name")}

    def validate(self, graph: KnowledgeGraph) -> KnowledgeGraph:
        if isinstance(graph.architecture.tech_stack, dict):
            validated_stack = {}
            for category, items in graph.architecture.tech_stack.items():
                validated_items = []
                for item in items:
                    name = item.split(":")[0].strip().lower()
                    is_valid = True
                    
                    cat_lower = category.lower()
                    if "language" in cat_lower:
                        if name not in self.languages:
                            is_valid = False
                    elif "framework" in cat_lower:
                        if name not in self.frameworks:
                            is_valid = False
                    elif "database" in cat_lower:
                        if name not in self.databases:
                            is_valid = False
                    
                    if is_valid:
                        validated_items.append(item)
                    else:
                        validated_items.append(f"[UNVERIFIED BY SCAN] {item}")
                validated_stack[category] = validated_items
            graph.architecture.tech_stack = validated_stack
        else:
            validated_stack = []
            for item in graph.architecture.tech_stack:
                name = item.name.lower()
                is_valid = True
                cat_lower = item.category.lower()
                if "language" in cat_lower:
                    if name not in self.languages:
                        is_valid = False
                elif "framework" in cat_lower:
                    if name not in self.frameworks:
                        is_valid = False
                elif "database" in cat_lower:
                    if name not in self.databases:
                        is_valid = False
                
                if not is_valid:
                    item.description = f"[UNVERIFIED BY SCAN] {item.description}"
                validated_stack.append(item)
            graph.architecture.tech_stack = validated_stack
            
        return graph
