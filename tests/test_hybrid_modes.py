import sys
import unittest
from unittest.mock import patch, MagicMock
from pathlib import Path

# Add src root to path
SRC_ROOT = Path(__file__).resolve().parents[1] / "src"
if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

from shared_core.analysis.intelligence_engine import RepositoryIntelligenceEngine
from mcp.tools import call_tool, list_tools
from cli.onboarding import detect_editor_environment

class TestHybridModes(unittest.TestCase):
    def test_repository_intelligence_engine(self):
        """Verifies that RIE runs and outputs the Project Knowledge Model structure correctly."""
        # Use active src folder as dummy project path
        rie = RepositoryIntelligenceEngine(SRC_ROOT)
        pkm = rie.analyze()
        
        self.assertIsNotNone(pkm.repository)
        self.assertIsNotNone(pkm.technology)
        self.assertIsNotNone(pkm.architecture)
        self.assertIsNotNone(pkm.skills)
        
        # Check PKM properties
        self.assertEqual(pkm.repository.project_name, "src")
        self.assertIn("Python", pkm.technology.languages)
        self.assertGreater(len(pkm.skills.universal_skills), 0)

    def test_mcp_tools_goals(self):
        """Validates that MCP tools list and call functions output correct PKM schema objects."""
        tools = list_tools()
        names = [t["name"] for t in tools]
        self.assertIn("generate_agentscaffold", names)
        self.assertIn("update_agentscaffold", names)
        
        # Test generate_agentscaffold execution
        res = call_tool("generate_agentscaffold", {"project_path": str(SRC_ROOT)})
        self.assertEqual(res["status"], "success")
        self.assertIn("project_knowledge_model", res)
        pkm_dict = res["project_knowledge_model"]
        self.assertEqual(pkm_dict["repository"]["project_name"], "src")

    def test_environment_auto_detection(self):
        """Validates auto-detection logic under mocked directories."""
        with patch("pathlib.Path.exists", return_value=True):
            env = detect_editor_environment()
            self.assertTrue(env["cursor"])
            self.assertTrue(env["claude_code"])
            self.assertTrue(env["host_ai_capable"])

if __name__ == "__main__":
    unittest.main()
