import os
import sys
import base64
import json
from pathlib import Path
import keyring
from cryptography.fernet import Fernet

class CredentialManager:
    SERVICE_NAME = "AgentScaffold"
    CONFIG_DIR = Path.home() / ".agentscaffold"
    FALLBACK_STORE = CONFIG_DIR / ".credential_store"
    KEY_FILE = CONFIG_DIR / ".key_salt"
    
    @classmethod
    def _get_fallback_key(cls) -> bytes:
        """Retrieves or generates a machine-local encryption key."""
        cls.CONFIG_DIR.mkdir(parents=True, exist_ok=True)
        if cls.KEY_FILE.exists():
            try:
                key = cls.KEY_FILE.read_bytes()
                # Validate key length for Fernet
                base64.urlsafe_b64decode(key)
                return key
            except Exception:
                pass
                
        # Generate new key
        new_key = Fernet.generate_key()
        try:
            cls.KEY_FILE.write_bytes(new_key)
            # Restrict permissions on Unix systems
            if sys.platform != "win32":
                os.chmod(cls.KEY_FILE, 0o600)
        except Exception:
            pass
        return new_key

    @classmethod
    def _fallback_encrypt(cls, val: str) -> str:
        """Encrypts data using local key."""
        try:
            key = cls._get_fallback_key()
            f = Fernet(key)
            return f.encrypt(val.encode("utf-8")).decode("utf-8")
        except Exception:
            return ""

    @classmethod
    def _fallback_decrypt(cls, val_enc: str) -> str:
        """Decrypts data using local key."""
        try:
            key = cls._get_fallback_key()
            f = Fernet(key)
            return f.decrypt(val_enc.encode("utf-8")).decode("utf-8")
        except Exception:
            return ""

    @classmethod
    def _read_fallback_store(cls) -> dict:
        """Reads encrypted credential fallback database."""
        if not cls.FALLBACK_STORE.exists():
            return {}
        try:
            with open(cls.FALLBACK_STORE, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {}

    @classmethod
    def _write_fallback_store(cls, data: dict):
        """Writes encrypted credentials map locally."""
        cls.CONFIG_DIR.mkdir(parents=True, exist_ok=True)
        try:
            with open(cls.FALLBACK_STORE, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2)
            if sys.platform != "win32":
                os.chmod(cls.FALLBACK_STORE, 0o600)
        except Exception:
            pass

    @classmethod
    def set_api_key(cls, provider: str, api_key: str):
        """Stores API key securely using OS Keyring with symmetric fallback."""
        cred_name = f"agentscaffold_{provider}"
        try:
            keyring.set_password(cls.SERVICE_NAME, cred_name, api_key)
        except Exception:
            # Fallback to local encrypted storage
            enc_key = cls._fallback_encrypt(api_key)
            if enc_key:
                data = cls._read_fallback_store()
                data[cred_name] = enc_key
                cls._write_fallback_store(data)

    @classmethod
    def get_api_key(cls, provider: str) -> str:
        """Retrieves API key from OS keyring, fallback file, or environment."""
        cred_name = f"agentscaffold_{provider}"
        key_val = ""
        
        # 1. Try OS Keyring
        try:
            key_val = keyring.get_password(cls.SERVICE_NAME, cred_name)
        except Exception:
            pass
            
        # 2. Try encrypted fallback
        if not key_val:
            data = cls._read_fallback_store()
            enc_val = data.get(cred_name, "")
            if enc_val:
                key_val = cls._fallback_decrypt(enc_val)
                
        # 3. Try System Environment Variable
        if not key_val:
            env_var_map = {
                "gemini": "GEMINI_API_KEY",
                "openai": "OPENAI_API_KEY",
                "anthropic": "ANTHROPIC_API_KEY"
            }
            key_val = os.environ.get(env_var_map.get(provider.lower(), ""))
            
        return key_val or ""

    @classmethod
    def delete_api_key(cls, provider: str):
        """Deletes API key from keyring and fallback database."""
        cred_name = f"agentscaffold_{provider}"
        try:
            keyring.delete_password(cls.SERVICE_NAME, cred_name)
        except Exception:
            pass
            
        try:
            data = cls._read_fallback_store()
            if cred_name in data:
                del data[cred_name]
                cls._write_fallback_store(data)
        except Exception:
            pass
