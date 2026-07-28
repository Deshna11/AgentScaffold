import sys
import unittest
from pathlib import Path

# Add src root to path
SRC_ROOT = Path(__file__).resolve().parents[1] / "src"
if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

# Register platforms
import builders.platforms

from mcp.tools import list_tools, call_tool

class TestMcpMethods(unittest.TestCase):
    def test_list_tools_schema(self):
        tools = list_tools()
        self.assertTrue(len(tools) > 0)
        tool_names = [t["name"] for t in tools]
        self.assertIn("generate_agentscaffold", tool_names)
        self.assertIn("update_agentscaffold", tool_names)
        self.assertIn("analyze_project", tool_names)
        self.assertIn("validate_scaffold", tool_names)

        # Validate structure formats
        for t in tools:
            self.assertIn("description", t)
            self.assertIn("inputSchema", t)
            self.assertEqual(t["inputSchema"]["type"], "object")

    def test_generate_agentscaffold_call(self):
        res = call_tool("generate_agentscaffold", {"project_path": str(SRC_ROOT)})
        self.assertEqual(res["status"], "success")
        self.assertIn("project_knowledge_model", res)
        pkm = res["project_knowledge_model"]
        self.assertIn("repository", pkm)
        self.assertIn("technology", pkm)

if __name__ == "__main__":
    unittest.main()
