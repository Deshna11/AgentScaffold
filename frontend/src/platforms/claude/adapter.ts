import type { PlatformAdapter, PlatformDistribution } from "../types"

export const claudeSpec: PlatformDistribution = {
  id: "claude",
  name: "Claude Code",
  icon: "🤖",
  color: "#f59e0b",
  accent: "rgba(245,158,11,0.04)",
  border: "rgba(245,158,11,0.25)",
  tagline: "Global AI Agent plugin for Anthropic's terminal-native Claude Code CLI.",
  description: "Claude Code supports globally registered plugins. Once installed into your Claude Code environment, AgentScaffold becomes available across all local workspaces.",
  distributionType: "plugin",
  scope: "global",
  currentDistribution: "download",
  primaryCTA: "📦 Download Plugin",
  secondaryCTA: "📖 Installation Guide",
  workflow: [
    "Download AgentScaffold Plugin Package",
    "Install into Claude Code environment",
    "Plugin becomes globally available",
    "Open any repository in terminal",
    "Run AgentScaffold commands natively"
  ],
  notes: [
    "Globally installed plugin — available across all workspaces.",
    "Native command-line integration for Claude Code CLI.",
    "Detailed setup instructions live inside the Installation Guide."
  ],
  status: "Global Plugin",
  mainFile: "CLAUDE.md",
  installationGuideTitle: "Claude Code Global Plugin Installation Guide",
  installationGuideSteps: [
    "Download the AgentScaffold Plugin ZIP package.",
    "Extract the zip package into your user home plugins directory (~/.claude/plugins/agentscaffold or your configured Claude plugins path).",
    "Open any terminal window and launch Claude Code by running: claude",
    "Verify global availability by typing: /agentscaffold or @agentscaffold in your Claude session."
  ]
}

export class ClaudeAdapter implements PlatformAdapter {
  spec = claudeSpec

  install(): void {
    console.log("Downloading Claude Code Global Plugin Package...")
  }

  showInstallationGuide(): void {
    console.log("Showing Claude Code Global Installation Guide Modal...")
  }

  async generateProjectConfiguration(projectPath: string): Promise<Record<string, string>> {
    return {
      "CLAUDE.md": "# CLAUDE.md — Claude Code Guidelines\n",
      ".claude-plugin/plugin.json": JSON.stringify({ name: "claude-plugin", version: "1.0.0" }, null, 2)
    }
  }

  async analyzeRepository(projectPath: string): Promise<Record<string, any>> {
    return { status: "success", platform: "claude", scope: "global" }
  }

  async updateConfiguration(projectPath: string): Promise<boolean> {
    return true
  }
}
