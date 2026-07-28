import os
import sys
from pathlib import Path
from cli.config_manager import ConfigurationManager
from cli.credential_mgr import CredentialManager

def detect_editor_environment() -> dict:
    """Detects active IDE configurations and capabilities."""
    env = {
        "cursor": False,
        "claude_code": False,
        "continue": False,
        "windsurf": False,
        "host_ai_capable": False
    }
    
    # 1. Check for Cursor paths
    cursor_storage = Path.home() / "AppData" / "Roaming" / "Cursor" / "User" / "globalStorage"
    if not cursor_storage.exists() and sys.platform == "darwin":
        cursor_storage = Path.home() / "Library" / "Application Support" / "Cursor" / "User" / "globalStorage"
    if cursor_storage.exists():
        env["cursor"] = True
        env["host_ai_capable"] = True  # Cursor supports Stdio MCP tool execution!
        
    # 2. Check for Claude Code
    claude_mcp = Path.home() / ".claude"
    if claude_mcp.exists():
        env["claude_code"] = True
        env["host_ai_capable"] = True  # Claude Code supports rich Stdio MCP!

    # 3. Check for Windsurf
    windsurf_dir = Path.home() / ".windsurf"
    if windsurf_dir.exists():
        env["windsurf"] = True
        env["host_ai_capable"] = True  # Windsurf supports Cascade MCP!

    # 4. Check for Continue
    continue_dir = Path.home() / ".continue"
    if continue_dir.exists():
        env["continue"] = True
        # Continue lacks native agent tool loop execution capabilities, so we don't enable Host AI by default.
        
    return env

def run_onboarding_wizard() -> bool:
    """Runs interactive setup recommending the best generation mode based on environment detection."""
    print("=========================================")
    print("Welcome to AgentScaffold Onboarding Setup")
    print("=========================================\n")
    
    print("Running system auto-detection...")
    env = detect_editor_environment()
    
    detected_platforms = []
    if env["cursor"]: detected_platforms.append("✓ Cursor Editor")
    if env["claude_code"]: detected_platforms.append("✓ Claude Code CLI")
    if env["windsurf"]: detected_platforms.append("✓ Windsurf Cascade")
    if env["continue"]: detected_platforms.append("✓ Continue.dev Extension")
    
    if detected_platforms:
        print("Detected environments:")
        for platform in detected_platforms:
            print(f"  {platform}")
    else:
        print("  No AI editor directories detected. Running in standard CLI mode.")
        
    use_host_ai = False
    if env["host_ai_capable"]:
        print("\nRecommendation:")
        print("  Use your existing subscription model (Host AI Mode).")
        print("  This connects AgentScaffold to your editor's built-in AI.")
        print("  No API key or external credentials required!")
        
        choice = input("\nWould you like to enable Host AI Mode? [Y/N, Default: Y]: ").strip().lower() or "y"
        if choice == "y":
            use_host_ai = True
    else:
        print("\nRecommendation:")
        print("  Host AI generation is unavailable or not detected.")
        print("  Use External API Mode (requires direct model API credentials).")
        
    config = ConfigurationManager.load()
    
    if use_host_ai:
        config["generation_mode"] = "host_ai"
        ConfigurationManager.save(config)
        print("\n=========================================")
        print("Setup complete! Enabled Host AI generation.")
        print("=========================================\n")
        return True
        
    # Configure External API Mode
    config["generation_mode"] = "external_api"
    ConfigurationManager.save(config)
    
    print("\nSelect API Provider:")
    print("1. Gemini")
    print("2. OpenAI")
    print("3. Anthropic")
    
    choice = input("\nEnter choice [1-3, Default: 1]: ").strip() or "1"
    
    provider_map = {
        "1": ("gemini", "gemini-2.5-pro"),
        "2": ("openai", "gpt-4o"),
        "3": ("anthropic", "claude-3-5-sonnet")
    }
    
    provider, default_model = provider_map.get(choice, ("gemini", "gemini-2.5-pro"))
    print(f"\nAPI Provider selected: {provider.capitalize()}")
    
    model = input(f"Enter model name [Default: {default_model}]: ").strip() or default_model
    api_key = input("Enter API Key (will be stored securely): ").strip()
    
    if not api_key:
        print("Warning: API Key was left blank. You will need to configure it via system env variables.")
    elif " " in api_key:
        print("Error: API Key contains spaces. Configuration failed.")
        return False
        
    if api_key:
        CredentialManager.set_api_key(provider, api_key)
        
    ConfigurationManager.set_provider(provider, model)
    
    print("\n=========================================")
    print("Setup complete! Saved settings securely.")
    print("=========================================\n")
    return True
