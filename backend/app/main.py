import sys
import json
from pathlib import Path
from dataclasses import asdict
from typing import Optional, List, Dict, Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
from src.integration.github_repository_writer import GitHubRepositoryWriter
import inspect
import traceback

PROJECT_ROOT = Path(__file__).resolve().parents[2]
SRC_ROOT = PROJECT_ROOT / "src"

if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

from scanner.project_scanner import ProjectScanner
from backend.app.services.repository_service import RepositoryService
from estimator.estimation_engine import EstimationEngine
from models.universal_knowledge import UniversalKnowledgeModel, SkillPlanItem
from builders.plugin_registry import PluginBuilderRegistry
import builders.platforms  # Ensures all plugin builders register themselves!

app = FastAPI(title="AgentScaffold API - Universal AI Agent Plugin Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

repository_service = RepositoryService()

class EstimateRequest(BaseModel):
    repository_url: Optional[str] = None
    repository_path: Optional[str] = None
    llm_provider: Optional[str] = "gemini"
    selected_platforms: Optional[List[str]] = Field(default_factory=lambda: ["codex", "claude", "cursor", "continue", "windsurf"])
    model: Optional[str] = None

class GenerateAgentRequest(BaseModel):
    repository_url: Optional[str] = None
    repository_path: Optional[str] = None
    llm_provider: Optional[str] = "gemini"
    llm_api_key: Optional[str] = None
    llm_api_base: Optional[str] = None
    target_platforms: Optional[List[str]] = Field(default_factory=lambda: ["codex", "claude", "cursor", "continue", "windsurf"])
    model: Optional[str] = None

class WriteAgentRequest(BaseModel):
    workspace_id: Optional[str] = None
    repository_name: Optional[str] = None
    repository_path: Optional[str] = None

@app.get("/health")
def health():
    return {
        "status": "ok",
        "supported_plugins": PluginBuilderRegistry.list_supported_plugins()
    }

def _resolve_repo_path(repository_path_str: Optional[str], repository_url_str: Optional[str]) -> tuple[Path, Dict[str, Any]]:
    target = repository_path_str or repository_url_str
    if not target:
        raise HTTPException(status_code=400, detail="Provide either repository_url or repository_path.")
    from acquisition.acquisition_manager import RepositoryAcquisitionManager
    metadata = RepositoryAcquisitionManager.get_metadata(target)
    path = RepositoryAcquisitionManager.acquire(target, repository_service.workspace_root)
    return path, metadata

def _get_or_create_scan_result(repository_path: Path) -> tuple[Dict[str, Any], str]:
    scan_snapshot_path = repository_path / ".agentscaffold" / "scan_snapshot.json"
    if scan_snapshot_path.exists():
        with open(scan_snapshot_path, "r", encoding="utf-8") as f:
            scan_result = json.load(f)
        project_name = scan_result.get("project_name", repository_path.name)
    else:
        scanner = ProjectScanner(repository_path)
        project_profile = scanner.scan()
        scan_result = asdict(project_profile)
        project_name = project_profile.project_name
        try:
            (repository_path / ".agentscaffold").mkdir(parents=True, exist_ok=True)
            with open(scan_snapshot_path, "w", encoding="utf-8") as f:
                json.dump(scan_result, f, indent=2)
        except Exception:
            pass
    return scan_result, project_name

@app.post("/estimate")
def estimate_agent(request: EstimateRequest):
    try:
        repository_path, metadata = _resolve_repo_path(request.repository_path, request.repository_url)
        scan_result, _ = _get_or_create_scan_result(repository_path)

        estimator = EstimationEngine(repository_path)
        selected_platforms = request.selected_platforms or ["codex", "claude", "cursor", "continue", "windsurf"]
        model = request.model or request.llm_provider or "gemini-2.5-flash"

        estimate_data = estimator.estimate(
            scan_result=scan_result,
            selected_model=model,
            selected_platforms=selected_platforms,
            pre_fetch_metadata=metadata
        )
        return {
            "status": "ok",
            "estimate": estimate_data
        }
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Estimation failed: {error}")

@app.post("/generate")
def generate_agent(request: GenerateAgentRequest):
    try:
        repository_path, _ = _resolve_repo_path(request.repository_path, request.repository_url)
        scan_result, project_name = _get_or_create_scan_result(repository_path)

        provider = request.llm_provider or "gemini"
        api_key = request.llm_api_key
        api_base = request.llm_api_base

        if not api_key:
            import os
            if provider.lower() == "gemini":
                api_key = os.environ.get("GEMINI_API_KEY")
            elif provider.lower() == "openai":
                api_key = os.environ.get("OPENAI_API_KEY")
            elif provider.lower() == "anthropic":
                api_key = os.environ.get("ANTHROPIC_API_KEY")

        # 1. UNDERSTAND REPOSITORY ONCE
        if not api_key and provider.lower() not in ["ollama", "local"]:
            from models.knowledge_graph import KnowledgeGraph, BusinessDomain, TechnicalArchitecture, DeveloperWorkflows
            graph = KnowledgeGraph(
                project_name=project_name or "Project",
                business_domain=BusinessDomain(
                    business_context="Default business context (run with API key to generate full understanding).",
                    key_concepts=[]
                ),
                architecture=TechnicalArchitecture(patterns=[], components=[], tech_stack={}),
                critical_workflows=[],
                developer_workflows=DeveloperWorkflows(local_setup="Default setup", building=[], running=[], testing=[]),
                conventions_and_practices=[]
            )
        else:
            from llm.repository_understanding_engine import RepositoryUnderstandingEngine
            from decision.repository_validator import RepositoryValidator
            engine = RepositoryUnderstandingEngine(provider, api_key, api_base, model=request.model)
            graph = engine.understand(scan_result)
            validator = RepositoryValidator(scan_result)
            graph = validator.validate(graph)

        # 2. HYBRID KNOWLEDGE PLANNING
        from planner.skill_planner import SkillPlanner
        skill_planner = SkillPlanner()
        raw_skill_plans = skill_planner.plan(scan_result, graph)

        mapped_skills = []
        for sp in raw_skill_plans:
            desc = getattr(sp, "purpose", getattr(sp, "description", "Skill purpose"))
            trig_raw = getattr(sp, "trigger", getattr(sp, "triggers", []))
            trig_list = [trig_raw] if isinstance(trig_raw, str) else list(trig_raw)
            inv_steps = getattr(sp, "investigation_boundary", getattr(sp, "investigation_steps", []))
            rel_files = getattr(sp, "relevant_paths", getattr(sp, "relevant_files", []))
            safety = getattr(sp, "safety_guidelines", ["Inspect repository evidence before making modifications."])

            mapped_skills.append(SkillPlanItem(
                name=sp.name,
                category=sp.category,
                description=desc,
                triggers=trig_list,
                investigation_steps=inv_steps,
                relevant_files=rel_files,
                safety_guidelines=safety
            ))

        dev_wf = getattr(graph, "developer_workflows", None)
        cmds_sec = ""
        if dev_wf and not isinstance(dev_wf, list):
            if getattr(dev_wf, "local_setup", None):
                cmds_sec += f"- **Setup**: `{dev_wf.local_setup}`\n"
            if getattr(dev_wf, "building", None):
                for c in dev_wf.building:
                    cmds_sec += f"- **Build**: `{c.command}` ({c.description})\n"
            if getattr(dev_wf, "running", None):
                for c in dev_wf.running:
                    cmds_sec += f"- **Run**: `{c.command}` ({c.description})\n"
            if getattr(dev_wf, "testing", None):
                for c in dev_wf.testing:
                    cmds_sec += f"- **Test**: `{c.command}` ({c.description})\n"
        engineering_guide = cmds_sec or "Default build and test instructions."

        business_overview = getattr(graph, "business_overview", None) or "Default business overview explaining project objectives."
        business_domain_context = getattr(graph, "business_domain_context", None) or "Default business glossary of key terms and context."
        soul = getattr(graph, "soul", None) or "Default agent rules of engagement and coding aesthetics."
        contributing = getattr(graph, "contributing", None) or "Default engineering standards and review policies."
        plans = getattr(graph, "plans", None) or "Default plans and future roadmap items."

        universal_model = UniversalKnowledgeModel(
            graph=graph,
            skills=mapped_skills,
            engineering_guide=engineering_guide,
            business_overview=business_overview,
            business_domain_context=business_domain_context,
            soul=soul,
            contributing=contributing,
            plans=plans
        )

        # 3. PLUGIN BUILDER PHASE (NATIVE AGENT PACKAGES)
        target_platforms = request.target_platforms or ["codex", "claude", "cursor", "continue", "windsurf"]
        packages = {}
        all_generated_files = []

        for platform_id in target_platforms:
            try:
                builder = PluginBuilderRegistry.get_builder(platform_id)
                plugin_package = builder.build(universal_model)

                written_files = []
                for rel_path, content in plugin_package.files.items():
                    full_file_path = repository_path / rel_path
                    full_file_path.parent.mkdir(parents=True, exist_ok=True)
                    full_file_path.write_text(content, encoding="utf-8")
                    written_files.append(rel_path)
                    if rel_path not in all_generated_files:
                        all_generated_files.append(rel_path)

                packages[platform_id] = {
                    "platform_name": plugin_package.plugin_name,
                    "manifest": plugin_package.manifest_filename,
                    "file_count": len(written_files),
                    "files": written_files,
                    "file_contents": plugin_package.files
                }
            except Exception as pe:
                print(f"Error building plugin for platform '{platform_id}': {pe}")
                traceback.print_exc()

        return {
            "status": "completed",
            "project_name": project_name,
            "workspace_path": str(repository_path),
            "scan_result": scan_result,
            "target_platforms": target_platforms,
            "packages": packages,
            "generation_result": {
                "generated_files": all_generated_files
            }
        }

    except HTTPException:
        raise
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Agent generation failed: {error}")

@app.get("/preview/{workspace_id}/{repository_name}")
def preview_agent_package(workspace_id: str, repository_name: str):
    try:
        repository_path = repository_service.workspace_root / workspace_id / repository_name
        writer = GitHubRepositoryWriter(repository_path, dry_run=True)
        files = writer.preview()
        return {
            "status": "ready",
            "repository_name": repository_name,
            "file_count": len(files),
            "files": files,
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"Preview failed: {error}")

@app.post("/write")
def write_agent_package(request: WriteAgentRequest):
    try:
        if request.repository_path:
            repository_path = Path(request.repository_path.strip('"\'')).resolve()
            repository_name = repository_path.name
        else:
            repository_path = repository_service.workspace_root / request.workspace_id / request.repository_name
            repository_name = request.repository_name

        writer = GitHubRepositoryWriter(repository_path, dry_run=False)
        preview_files = writer.preview()
        branch = writer.create_branch()
        writer.stage_generated_files()
        commit_output = writer.commit()

        return {
            "status": "completed",
            "repository_name": repository_name,
            "branch": branch["branch"],
            "files_written": len(preview_files),
            "files": preview_files,
            "commit": commit_output,
        }
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Write failed: {error}")

import zipfile
from fastapi.responses import FileResponse

class DownloadAgentRequest(BaseModel):
    repository_path: str

@app.post("/download")
def download_agent_package(request: DownloadAgentRequest):
    try:
        repository_path = Path(request.repository_path.strip('"\'')).resolve()
        if not repository_path.exists():
            raise HTTPException(status_code=404, detail="Workspace path not found.")

        repo_name = repository_path.name
        temp_dir = repository_service.workspace_root / "downloads"
        temp_dir.mkdir(parents=True, exist_ok=True)
        zip_path = temp_dir / f"{repo_name}-agent-packages.zip"

        writer = GitHubRepositoryWriter(repository_path, dry_run=True)
        relative_files = writer.preview()

        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            for rel_file in relative_files:
                full_path = repository_path / rel_file
                if full_path.exists() and full_path.is_file():
                    zf.write(full_path, arcname=rel_file)

        return FileResponse(
            path=str(zip_path),
            filename=f"{repo_name}-agent-packages.zip",
            media_type="application/zip"
        )
    except Exception as error:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Download failed: {error}")