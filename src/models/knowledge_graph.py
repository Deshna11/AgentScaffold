from pydantic import BaseModel, Field, AliasChoices
from typing import List, Dict, Union, Any, Optional

class DomainConcept(BaseModel):
    term: str = Field(..., validation_alias=AliasChoices("term", "name"))
    description: str

class BusinessDomain(BaseModel):
    business_context: str
    key_concepts: List[DomainConcept]

class ModuleOverview(BaseModel):
    name: str
    purpose: str
    responsibilities: Union[List[str], str]

class WorkflowStep(BaseModel):
    component: str
    role: str = Field(..., validation_alias=AliasChoices("role", "responsibility", "description"))

class SystemWorkflow(BaseModel):
    name: str
    trigger: str
    steps: List[WorkflowStep]
    diagram: Optional[str] = None

class DevCommand(BaseModel):
    command: str
    description: str
    applies_to: List[str]

class DeveloperWorkflows(BaseModel):
    local_setup: Optional[Union[str, List[str]]] = None
    building: Optional[List[DevCommand]] = None
    running: Optional[List[DevCommand]] = None
    testing: Optional[List[DevCommand]] = None

class DeveloperWorkflow(BaseModel):
    name: str
    steps: List[str] = Field(..., validation_alias=AliasChoices("steps", "commands"))

class ConventionDetail(BaseModel):
    name: str
    description: str

class TechStackItem(BaseModel):
    category: str
    name: str
    description: str

class TechnicalArchitecture(BaseModel):
    patterns: List[str]
    components: List[ModuleOverview]
    tech_stack: Union[Dict[str, List[str]], List[TechStackItem]]
    mermaid_architecture: Optional[str] = None

class KnowledgeGraph(BaseModel):
    project_name: str
    business_domain: BusinessDomain
    architecture: TechnicalArchitecture
    critical_workflows: List[SystemWorkflow]
    developer_workflows: Union[DeveloperWorkflows, List[DeveloperWorkflow]]
    conventions_and_practices: List[Union[str, ConventionDetail]]
    business_overview: Optional[str] = None
    business_domain_context: Optional[str] = None
    soul: Optional[str] = None
    contributing: Optional[str] = None
    plans: Optional[str] = None
