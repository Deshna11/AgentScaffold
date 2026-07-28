import type { PlatformAdapter, PlatformDistribution } from "./types"
import { CodexAdapter, codexSpec } from "./codex/adapter"
import { ClaudeAdapter, claudeSpec } from "./claude/adapter"
import { CursorAdapter, cursorSpec } from "./cursor/adapter"
import { ContinueAdapter, continueSpec } from "./continue/adapter"
import { WindsurfAdapter, windsurfSpec } from "./windsurf/adapter"

export const PLATFORM_SPECS: PlatformDistribution[] = [
  codexSpec,
  claudeSpec,
  cursorSpec,
  continueSpec,
  windsurfSpec
]

export const PLATFORM_ADAPTERS: Record<string, PlatformAdapter> = {
  codex: new CodexAdapter(),
  claude: new ClaudeAdapter(),
  cursor: new CursorAdapter(),
  continue: new ContinueAdapter(),
  windsurf: new WindsurfAdapter()
}

export function getPlatformAdapter(id: string): PlatformAdapter | undefined {
  return PLATFORM_ADAPTERS[id]
}

export function getPlatformSpec(id: string): PlatformDistribution | undefined {
  return PLATFORM_SPECS.find(p => p.id === id)
}
