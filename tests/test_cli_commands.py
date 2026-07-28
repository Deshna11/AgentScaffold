import sys
import unittest
from unittest.mock import patch, MagicMock
from pathlib import Path

# Add src root to path
SRC_ROOT = Path(__file__).resolve().parents[1] / "src"
if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

from cli.config_manager import ConfigurationManager
from cli.credential_mgr import CredentialManager

class TestCliCommands(unittest.TestCase):
    def setUp(self):
        # Override storage locations to avoid touching user home
        ConfigurationManager.CONFIG_FILE = Path("./test_config.json")
        CredentialManager.FALLBACK_STORE = Path("./test_store.json")
        CredentialManager.KEY_FILE = Path("./test_key_salt")

    def tearDown(self):
        # Clean test files
        for p in [ConfigurationManager.CONFIG_FILE, CredentialManager.FALLBACK_STORE, CredentialManager.KEY_FILE]:
            if p.exists():
                p.unlink()

    def test_config_manager_multi_provider(self):
        ConfigurationManager.set_provider("gemini", "gemini-2.5-pro")
        config = ConfigurationManager.load()
        self.assertEqual(config["default_provider"], "gemini")
        self.assertIn("gemini", config["providers"])
        self.assertEqual(config["providers"]["gemini"]["model"], "gemini-2.5-pro")

        ConfigurationManager.set_provider("openai", "gpt-4o")
        config = ConfigurationManager.load()
        # default should remain gemini
        self.assertEqual(config["default_provider"], "gemini")
        self.assertIn("openai", config["providers"])

        ConfigurationManager.set_default_provider("openai")
        config = ConfigurationManager.load()
        self.assertEqual(config["default_provider"], "openai")

    def test_credential_manager_fallbacks(self):
        # Mocks OS keyring to throw errors and trigger local Fernet fallback
        with patch("keyring.set_password", side_effect=Exception("Keyring locked")):
            CredentialManager.set_api_key("gemini", "test_gemini_key_123")
            
        with patch("keyring.get_password", side_effect=Exception("Keyring locked")):
            retrieved = CredentialManager.get_api_key("gemini")
            self.assertEqual(retrieved, "test_gemini_key_123")
            
        CredentialManager.delete_api_key("gemini")
        with patch("keyring.get_password", side_effect=Exception("Keyring locked")):
            retrieved_deleted = CredentialManager.get_api_key("gemini")
            self.assertEqual(retrieved_deleted, "")

if __name__ == "__main__":
    unittest.main()
