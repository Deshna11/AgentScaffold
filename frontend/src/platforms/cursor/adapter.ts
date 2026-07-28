import type { PlatformAdapter, PlatformDistribution } from "../types"

export const cursorSpec: PlatformDistribution = {
  id: "cursor",
  name: "Cursor",
  icon: "✏️",
  color: "#00e5ff",
  accent: "rgba(0,229,255,0.04)",
  border: "rgba(0,229,255,0.25)",
  tagline: "Native IDE extension for Cursor's AI-first code editor.",
  description: "Cursor is an AI-native editor built on VS Code. AgentScaffold is installed as a development extension, providing workspace-wide context across all projects.",
  distributionType: "extension",
  scope: "global",
  currentDistribution: "development-extension",
  futureDistribution: "marketplace",
  primaryCTA: "Install Development Extension",
  secondaryCTA: "Marketplace Coming Soon",
  workflow: [
    "Install AgentScaffold Development Extension (VSIX / Local)",
    "Restart Cursor Editor",
    "Extension available in every workspace",
    "Use AgentScaffold commands & context automatically"
  ],
  notes: [
    "Development Extension currently — Marketplace publication planned for future.",
    "Installed once globally across all Cursor projects.",
    "Native integration with Cursor Chat (Cmd+L) and Composer."
  ],
  status: "Development Extension",
  mainFile: ".cursorrules",
  installationGuideTitle: "Cursor Extension Installation Guide",
  installationGuideSteps: [
    "Download the AgentScaffold Cursor Extension package (.vsix or source zip).",
    "Open Cursor and press Cmd+Shift+P (or Ctrl+Shift+P) -> Select 'Extensions: Install from VSIX...'",
    "Select the downloaded AgentScaffold extension file.",
    "Restart Cursor. AgentScaffold is now active globally across all your workspaces!"
  ]
}

export class CursorAdapter implements PlatformAdapter {
  spec = cursorSpec

  install(): void {
    console.log("Installing Cursor Development Extension...")
  }

  showInstallationGuide(): void {
    console.log("Showing Cursor Extension Installation Guide...")
  }

  async generateProjectConfiguration(projectPath: string): Promise<Record<string, string>> {
    return {
      ".cursorrules": "# Cursor Context Rules\n",
      ".cursor/rules/architecture.mdc": "--- description: System Architecture ---"
    }
  }

  async analyzeRepository(projectPath: string): Promise<Record<string, any>> {
    return { status: "success", platform: "cursor", scope: "global" }
  }

  async updateConfiguration(projectPath: string): Promise<boolean> {
    return true
  }
}
