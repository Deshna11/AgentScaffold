import type { PlatformAdapter, PlatformDistribution } from "../types"

export const codexSpec: PlatformDistribution = {
  id: "codex",
  name: "Codex / AGY",
  icon: "⚡",
  color: "#ff6b35",
  accent: "rgba(255,107,53,0.04)",
  border: "rgba(255,107,53,0.25)",
  tagline: "Repository-scoped AI agent instructions for Codex and Antigravity.",
  description: "Codex / AGY uses repository-scoped AGENTS.md and .agentscaffold/ directories. It is downloaded as a scaffold package and extracted into individual project repositories.",
  distributionType: "scaffold",
  scope: "repository",
  currentDistribution: "download",
  primaryCTA: "📦 Download Scaffold Package",
  workflow: [
    "Download AgentScaffold Scaffold Package",
    "Extract into repository root directory",
    "Open repository in Codex / Antigravity",
    "Run 'Generate project-specific AgentScaffold configuration' once",
    "Use generated instructions for that repository"
  ],
  notes: [
    "Repository Scoped — Not a globally installed plugin.",
    "No marketplace installation required.",
    "Applies exclusively to the local repository instance."
  ],
  status: "Repository Scaffold",
  mainFile: "AGENTS.md"
}

export class CodexAdapter implements PlatformAdapter {
  spec = codexSpec

  install(): void {
    console.log("Downloading Codex / AGY Repository Scaffold Package...")
  }

  async generateProjectConfiguration(projectPath: string): Promise<Record<string, string>> {
    return {
      "AGENTS.md": "# AGENTS.md — Codex / AGY Master Instructions\n",
      ".agentscaffold/plugin.json": JSON.stringify({ name: "codex-scaffold", version: "1.0.0" }, null, 2)
    }
  }

  async analyzeRepository(projectPath: string): Promise<Record<string, any>> {
    return { status: "success", platform: "codex", scope: "repository" }
  }

  async updateConfiguration(projectPath: string): Promise<boolean> {
    return true
  }
}
