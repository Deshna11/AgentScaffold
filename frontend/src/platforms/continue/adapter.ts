import type { PlatformAdapter, PlatformDistribution } from "../types"

export const continueSpec: PlatformDistribution = {
  id: "continue",
  name: "Continue.dev",
  icon: "▶",
  color: "#34d399",
  accent: "rgba(52,211,153,0.04)",
  border: "rgba(52,211,153,0.25)",
  tagline: "Configuration package with optional MCP integration for Continue.dev.",
  description: "Continue.dev is an open-source AI assistant for VS Code and JetBrains. AgentScaffold provides a configuration package that registers custom prompt templates and optional MCP server providers.",
  distributionType: "configuration",
  scope: "global",
  currentDistribution: "configuration",
  primaryCTA: "Setup AgentScaffold",
  secondaryCTA: "Configuration Guide",
  workflow: [
    "Download AgentScaffold Continue Package",
    "Configure Continue settings (.continue/config.json)",
    "(Optional) Register AgentScaffold MCP Server",
    "Use AgentScaffold context & prompt templates"
  ],
  notes: [
    "Configuration Package first — MCP server integration is optional.",
    "Works seamlessly in both VS Code and JetBrains IDEs.",
    "Detailed configuration steps live in the Configuration Guide."
  ],
  status: "Configuration Package",
  mainFile: ".continue/config.json",
  installationGuideTitle: "Continue.dev Setup & Configuration Guide",
  installationGuideSteps: [
    "Download the AgentScaffold Continue Configuration Package.",
    "Place the .continue folder into your project root or user home directory (~/.continue/).",
    "Open Continue.dev in your editor and select the custom AgentScaffold prompt templates.",
    "(Optional) Add the AgentScaffold MCP server block to your ~/.continue/config.json under 'mcpServers'."
  ]
}

export class ContinueAdapter implements PlatformAdapter {
  spec = continueSpec

  install(): void {
    console.log("Setting up Continue.dev Configuration Package...")
  }

  showInstallationGuide(): void {
    console.log("Showing Continue.dev Configuration Guide...")
  }

  async generateProjectConfiguration(projectPath: string): Promise<Record<string, string>> {
    return {
      ".continue/config.json": JSON.stringify({ customCommands: [] }, null, 2),
      ".continue/prompts/agentscaffold.prompt": "--- name: AgentScaffold ---"
    }
  }

  async analyzeRepository(projectPath: string): Promise<Record<string, any>> {
    return { status: "success", platform: "continue", scope: "global" }
  }

  async updateConfiguration(projectPath: string): Promise<boolean> {
    return true
  }
}
