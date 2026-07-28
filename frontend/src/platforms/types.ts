export type DistributionType =
  | "scaffold"
  | "plugin"
  | "extension"
  | "configuration"

export type Scope =
  | "repository"
  | "global"

export type CurrentDistribution =
  | "download"
  | "development-extension"
  | "configuration"

export type FutureDistribution =
  | "marketplace"

export type StatusBadge =
  | "Repository Scaffold"
  | "Global Plugin"
  | "Development Extension"
  | "Configuration Package"

export interface PlatformDistribution {
  id: string
  name: string
  icon: string
  color: string
  accent: string
  border: string
  tagline: string
  description: string
  distributionType: DistributionType
  scope: Scope
  currentDistribution: CurrentDistribution
  futureDistribution?: FutureDistribution
  primaryCTA: string
  secondaryCTA?: string
  workflow: string[]
  notes: string[]
  status: StatusBadge
  mainFile: string
  installationGuideTitle?: string
  installationGuideSteps?: string[]
}

export interface PlatformAdapter {
  spec: PlatformDistribution
  install(): void
  showInstallationGuide?(): void
  generateProjectConfiguration(projectPath: string): Promise<Record<string, string>>
  analyzeRepository(projectPath: string): Promise<Record<string, any>>
  updateConfiguration(projectPath: string): Promise<boolean>
}
