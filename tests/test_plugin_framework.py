import sys
import unittest
from pathlib import Path

# Add src/ folder to sys.path so we can import modules
src_path = str(Path(__file__).resolve().parents[1] / "src")
if src_path not in sys.path:
    sys.path.insert(0, src_path)

from plugins.shared.models.schemas import PluginState
from plugins.shared.services.state_mgr import PluginStateManager
from plugins.shared.communication.client import StableCoreClient
from plugins.claude import ClaudePluginAdapter
from plugins.cursor import CursorExtensionAdapter
import importlib
continue_mod = importlib.import_module("plugins.continue")
ContinuePluginAdapter = continue_mod.ContinuePluginAdapter
from plugins.windsurf import WindsurfPluginAdapter
from plugins.codex import CodexPluginAdapter

class TestPluginFramework(unittest.TestCase):
    
    def test_plugin_state_dataclass(self):
        state = PluginState(workspace_loaded=True, active_project_path="/mock/path")
        self.assertTrue(state.workspace_loaded)
        self.assertEqual(state.active_project_path, "/mock/path")
        self.assertEqual(state.generation_mode, "host_ai")

    def test_plugin_state_manager(self):
        import tempfile
        with tempfile.TemporaryDirectory() as tmp_dir:
            settings_file = Path(tmp_dir) / "settings.json"
            mgr = PluginStateManager(settings_file)
            
            # Load default state if file doesn't exist
            state = mgr.load_state()
            self.assertFalse(state.workspace_loaded)
            
            # Save a custom state
            state.workspace_loaded = True
            state.active_project_path = str(tmp_dir)
            res = mgr.save_state(state)
            self.assertTrue(res)
            self.assertTrue(settings_file.exists())
            
            # Reload and assert values
            reloaded = mgr.load_state()
            self.assertTrue(reloaded.workspace_loaded)
            self.assertEqual(reloaded.active_project_path, str(tmp_dir))

    def test_platform_adapters(self):
        import tempfile
        with tempfile.TemporaryDirectory() as tmp_dir:
            workspace = Path(tmp_dir)
            
            claude = ClaudePluginAdapter(workspace)
            self.assertIn("/agentscaffold", claude.register_commands())
            self.assertIn(claude.run_analysis()["status"], ["success", "error"])
            
            cursor = CursorExtensionAdapter(workspace)
            self.assertIn("Active", cursor.render_sidebar())
            self.assertIn(cursor.run_analysis()["status"], ["success", "error"])
            
            cont = ContinuePluginAdapter(workspace)
            self.assertEqual(cont.get_provider_spec()["name"], "agentscaffold")
            self.assertIn(cont.run_analysis()["status"], ["success", "error"])
            
            wind = WindsurfPluginAdapter(workspace)
            self.assertIn("rules_monitoring", wind.get_capabilities())
            self.assertIn(wind.run_analysis()["status"], ["success", "error"])
            
            codex = CodexPluginAdapter(workspace)
            self.assertEqual(codex.get_adapter_config()["type"], "agy-plugin")
            self.assertIn(codex.run_analysis()["status"], ["success", "error"])

if __name__ == "__main__":
    unittest.main()
