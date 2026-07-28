from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from models.knowledge_graph import KnowledgeGraph

class SkillPlanItem(BaseModel):
    name: str
    category: str  # universal, technology, domain
    description: str
    triggers: List[str]
    investigation_steps: List[str]
    relevant_files: List[str]
    safety_guidelines: List[str]

class UniversalKnowledgeModel(BaseModel):
    graph: KnowledgeGraph
    skills: List[SkillPlanItem]
    engineering_guide: str
    business_overview: str
    business_domain_context: str
    soul: str
    contributing: str
    plans: str
