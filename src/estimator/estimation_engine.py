import os
from pathlib import Path
from typing import Dict, Any, List, Optional

class EstimationEngine:
    def __init__(self, repository_path: Path):
        self.repository_path = Path(repository_path).resolve()

    def estimate(
        self,
        scan_result: Dict[str, Any],
        selected_model: str = "gemini-2.5-flash",
        selected_platforms: List[str] = None,
        pre_fetch_metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        if selected_platforms is None:
            selected_platforms = ["codex"]

        files_count = 0
        total_bytes = 0

        languages = [l.get("name") for l in scan_result.get("languages", []) if l.get("name")]
        frameworks = [f.get("name") for f in scan_result.get("frameworks", []) if f.get("name")]
        databases = [d.get("name") for d in scan_result.get("databases", []) if d.get("name")]
        tech_stack = list(set(languages + frameworks + databases))

        modules_count = len(scan_result.get("modules", []))
        apps_count = len(scan_result.get("applications", []))

        for lang_item in scan_result.get("languages", []):
            for ev in lang_item.get("evidence", []):
                files_count += 1
                total_bytes += 1500

        if files_count == 0:
            files_count = max(modules_count * 12 + apps_count * 15, 10)
            total_bytes = files_count * 2500

        size_mb = round(total_bytes / (1024 * 1024), 2)

        mandatory_sections = 5
        domain_sections = max(modules_count + apps_count + 3, 4)
        total_sections = mandatory_sections + domain_sections

        base_prompt_tokens = 3500
        evidence_tokens = int(min(total_bytes, 150000) / 4)
        estimated_input_tokens = base_prompt_tokens + evidence_tokens

        output_tokens_per_section = 750
        platform_overhead_tokens = len(selected_platforms) * 400
        estimated_output_tokens = (total_sections * output_tokens_per_section) + platform_overhead_tokens
        estimated_total_tokens = estimated_input_tokens + estimated_output_tokens

        estimated_time_seconds = max(10, 8 + (len(selected_platforms) * 2))

        large_repo_warning = pre_fetch_metadata.get("large_repo_warning") if pre_fetch_metadata else None

        return {
            "repository_name": self.repository_path.name,
            "files_count": files_count,
            "source_code_size_bytes": total_bytes,
            "source_code_size_mb": f"{size_mb} MB",
            "tech_stack": tech_stack,
            "selected_model": selected_model,
            "selected_platforms": selected_platforms,
            "estimated_mandatory_sections": mandatory_sections,
            "estimated_domain_sections": domain_sections,
            "estimated_total_sections": total_sections,
            "estimated_time_seconds": estimated_time_seconds,
            "estimated_input_tokens": estimated_input_tokens,
            "estimated_output_tokens": estimated_output_tokens,
            "estimated_total_tokens": estimated_total_tokens,
            "large_repo_warning": large_repo_warning
        }
