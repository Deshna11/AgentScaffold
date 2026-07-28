import sys
import subprocess
from pathlib import Path
from typing import Dict, Any, Optional

class StableCoreClient:
    """Stable transport-independent communication client that platform plugins invoke."""
    
    def __init__(self, workspace_path: Path):
        self.workspace_path = Path(workspace_path).resolve()
        
    def analyze_repository(self) -> Dict[str, Any]:
        """Triggers local Repository Intelligence Engine scan."""
        try:
            from shared_core.analysis.intelligence_engine import RepositoryIntelligenceEngine
            rie = RepositoryIntelligenceEngine(self.workspace_path)
            pkm = rie.analyze()
            import dataclasses
            return {"status": "success", "pkm": dataclasses.asdict(pkm)}
        except Exception as e:
            return {"status": "error", "message": f"RIE execution failed: {e}"}

    def execute_command(self, cmd: str) -> Dict[str, Any]:
        """Fallbacks to executing CLI wrapper subprocess commands if required."""
        try:
            cli_path = Path(__file__).resolve().parents[3] / "src" / "cli" / "main.py"
            res = subprocess.run(
                [sys.executable, str(cli_path), cmd],
                cwd=str(self.workspace_path),
                capture_output=True,
                text=True
            )
            return {
                "status": "success" if res.returncode == 0 else "error",
                "stdout": res.stdout,
                "stderr": res.stderr
            }
        except Exception as e:
            return {"status": "error", "message": f"CLI command failed: {e}"}
