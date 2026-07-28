import type { PlatformAdapter, PlatformDistribution } from "../types"

export const windsurfSpec: PlatformDistribution = {
  id: "windsurf",
  name: "Windsurf",
  icon: "🌊",
  color: "#a78bfa",
  accent: "rgba(167,139,250,0.04)",
  border: "rgba(167,139,250,0.25)",
  tagline: "Native IDE extension for Codeium's Windsurf Cascade editor.",
  description: "Windsurf is an AI editor built around Cascade agentic workflows. AgentScaffold is installed as a development extension, empowering Cascade across all your development workspaces.",
  distributionType: "extension",
  scope: "global",
  currentDistribution: "development-extension",
  futureDistribution: "marketplace",
  primaryCTA: "Install Development Extension",
  secondaryCTA: "Marketplace Coming Soon",
  workflow: [
    "Install AgentScaffold Development Extension",
    "Restart Windsurf Editor",
    "Available in every workspace",
    "Use AgentScaffold with Windsurf Cascade"
  ],
  notes: [
    "Development Extension currently — Marketplace publication planned for future.",
    "Installed once globally across all Windsurf projects.",
    "Provides real-time rules & context monitoring for Windsurf Cascade."
  ],
  status: "Development Extension",
  mainFile: ".windsurfrules",
  installationGuideTitle: "Windsurf Extension Installation Guide",
  installationGuideSteps: [
    "Download the AgentScaffold Windsurf Extension package (.vsix or source zip).",
    "Open Windsurf and press Cmd+Shift+P (or Ctrl+Shift+P) -> Select 'Extensions: Install from VSIX...'",
    "Select the downloaded AgentScaffold extension file.",
    "Restart Windsurf. Cascade will now automatically utilize AgentScaffold rules across all projects!"
  ]
}

export class WindsurfAdapter implements PlatformAdapter {
  spec = windsurfSpec

  install(): void {
    console.log("Installing Windsurf Development Extension...")
  }

  showInstallationGuide(): void {
    console.log("Showing Windsurf Extension Installation Guide...")
  }

  async generateProjectConfiguration(projectPath: string): Promise<Record<string, string>> {
    return {
      ".windsurfrules": "# Windsurf Cascade Rules\n",
      ".windsurf/rules/architecture.md": "# Cascade Architecture Specs"
    }
  }

  async analyzeRepository(projectPath: string): Promise<Record<string, any>> {
    return { status: "success", platform: "windsurf", scope: "global" }
  }

  async updateConfiguration(projectPath: string): Promise<boolean> {
    return true
  }
}
