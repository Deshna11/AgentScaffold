import React, { useState } from "react"
import { PLATFORM_SPECS, getPlatformAdapter } from "../platforms/registry"
import type { PlatformDistribution } from "../platforms/types"

// ── LIGHTWEIGHT PKZIP STORE GENERATOR (ZERO DEPENDENCIES) ────────────────────
function createZipBlob(files: Record<string, string>): Blob {
  const encoder = new TextEncoder()
  const localHeaders: Uint8Array[] = []
  const centralHeaders: Uint8Array[] = []
  let offset = 0

  function crc32(str: Uint8Array): number {
    let crc = 0xFFFFFFFF
    for (let i = 0; i < str.length; i++) {
      crc ^= str[i]
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0)
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0
  }

  for (const [filename, contentStr] of Object.entries(files)) {
    const filenameBytes = encoder.encode(filename)
    const contentBytes = encoder.encode(contentStr)
    const crc = crc32(contentBytes)
    const size = contentBytes.length

    // Local Header (30 bytes + filename + data)
    const lh = new Uint8Array(30 + filenameBytes.length + contentBytes.length)
    const dv = new DataView(lh.buffer)
    dv.setUint32(0, 0x04034b50, true)
    dv.setUint16(4, 10, true)
    dv.setUint16(6, 0, true)
    dv.setUint16(8, 0, true)
    dv.setUint16(10, 0, true)
    dv.setUint16(12, 0, true)
    dv.setUint32(14, crc, true)
    dv.setUint32(18, size, true)
    dv.setUint32(22, size, true)
    dv.setUint16(26, filenameBytes.length, true)
    dv.setUint16(28, 0, true)
    lh.set(filenameBytes, 30)
    lh.set(contentBytes, 30 + filenameBytes.length)
    localHeaders.push(lh)

    // Central Directory Header (46 bytes + filename)
    const cd = new Uint8Array(46 + filenameBytes.length)
    const cdv = new DataView(cd.buffer)
    cdv.setUint32(0, 0x02014b50, true)
    cdv.setUint16(4, 10, true)
    cdv.setUint16(6, 10, true)
    cdv.setUint16(8, 0, true)
    cdv.setUint16(10, 0, true)
    cdv.setUint16(12, 0, true)
    cdv.setUint16(14, 0, true)
    cdv.setUint32(16, crc, true)
    cdv.setUint32(20, size, true)
    cdv.setUint32(24, size, true)
    cdv.setUint16(28, filenameBytes.length, true)
    cdv.setUint16(30, 0, true)
    cdv.setUint16(32, 0, true)
    cdv.setUint16(34, 0, true)
    cdv.setUint16(36, 0, true)
    cdv.setUint32(38, 0, true)
    cdv.setUint32(42, offset, true)
    cd.set(filenameBytes, 46)
    centralHeaders.push(cd)

    offset += lh.length
  }

  const centralDirOffset = offset
  let centralDirSize = 0
  for (const cd of centralHeaders) {
    centralDirSize += cd.length
  }

  const eocd = new Uint8Array(22)
  const edv = new DataView(eocd.buffer)
  edv.setUint32(0, 0x06054b50, true)
  edv.setUint16(4, 0, true)
  edv.setUint16(6, 0, true)
  edv.setUint16(8, centralHeaders.length, true)
  edv.setUint16(10, centralHeaders.length, true)
  edv.setUint32(12, centralDirSize, true)
  edv.setUint32(16, centralDirOffset, true)
  edv.setUint16(20, 0, true)

  const allChunks = [...localHeaders, ...centralHeaders, eocd]
  return new Blob(allChunks as BlobPart[], { type: "application/zip" })
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function getPluginFiles(id: string): Record<string, string> {
  if (id === "claude") {
    return {
      ".claude-plugin/plugin.json": JSON.stringify({
        name: "claude-code-agentscaffold-plugin",
        version: "1.0.0",
        description: "Claude Code AgentScaffold Global Plugin for Native Repository Context",
        author: "AgentScaffold",
        entrypoint: "CLAUDE.md"
      }, null, 2),
      "CLAUDE.md": `# CLAUDE.md Guidelines for Claude Code\n\n## Project Overview\nGlobal AgentScaffold plugin context integration for Claude Code CLI.\n`,
      "README.md": `# Claude Code Global Plugin Quickstart\n\n1. Extract into your global plugin directory (~/.claude/plugins/agentscaffold).\n2. Launch Claude Code: claude\n`
    }
  }

  if (id === "cursor") {
    return {
      ".cursorrules": `# Cursor AI Context Rules — AgentScaffold\n`,
      ".cursor/rules/01-architecture.mdc": `---\ndescription: System Architecture\nglobs: **/*\n---\n# Architecture Rules\n`,
      "README.md": `# Cursor Extension Quickstart\n\nInstall the AgentScaffold development extension in Cursor.\n`
    }
  }

  if (id === "continue") {
    return {
      ".continue/config.json": JSON.stringify({
        "$schema": "https://raw.githubusercontent.com/continuedev/continue/main/docs/static/schemas/config.json",
        "customCommands": [
          {
            "name": "agentscaffold-implement",
            "prompt": "Implement requested feature following project conventions.",
            "description": "Convention-compliant implementation"
          }
        ]
      }, null, 2),
      "README.md": `# Continue.dev Configuration Quickstart\n\nPlace .continue folder in your project root or user home directory (~/.continue).\n`
    }
  }

  if (id === "windsurf") {
    return {
      ".windsurfrules": `# Windsurf Cascade Rules — AgentScaffold\n`,
      ".windsurf/rules/architecture.md": `# Cascade Architecture Specs\n`,
      "README.md": `# Windsurf Extension Quickstart\n\nInstall the AgentScaffold development extension in Windsurf.\n`
    }
  }

  // Codex / AGY
  return {
    "AGENTS.md": `# AGENTS.md — Master Agent Specification for Codex / AGY\n`,
    ".agentscaffold/plugin.json": JSON.stringify({
      version: "1.0.0",
      agent_name: "AgentScaffold",
      type: "repository-scaffold"
    }, null, 2),
    "README.md": `# Codex / AGY Repository Scaffold Quickstart\n\nPlace AGENTS.md & .agentscaffold/ at your repository root.\n`
  }
}

export const PluginsPage: React.FC = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformDistribution | null>(null)
  const [activeGuidePlatform, setActiveGuidePlatform] = useState<PlatformDistribution | null>(null)
  const [copiedFile, setCopiedFile] = useState<string | null>(null)
  const [previewFileKey, setPreviewFileKey] = useState<string | null>(null)
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null)

  const showNotification = (msg: string) => {
    setNotificationMsg(msg)
    setTimeout(() => setNotificationMsg(null), 4000)
  }

  const handlePrimaryAction = (platform: PlatformDistribution) => {
    const adapter = getPlatformAdapter(platform.id)
    adapter?.install()

    if (platform.distributionType === "scaffold" || platform.distributionType === "plugin") {
      const files = getPluginFiles(platform.id)
      const blob = createZipBlob(files)
      triggerDownload(blob, `${platform.id}-agentscaffold-package.zip`)
      showNotification(`Downloaded ${platform.name} package (.zip) successfully!`)
    } else {
      setActiveGuidePlatform(platform)
    }
  }

  const handleSecondaryAction = (platform: PlatformDistribution) => {
    setActiveGuidePlatform(platform)
  }

  if (selectedPlatform) {
    const pFiles = getPluginFiles(selectedPlatform.id)
    const fileKeys = Object.keys(pFiles)
    const activeFileKey = previewFileKey && pFiles[previewFileKey] ? previewFileKey : fileKeys[0]

    return (
      <div style={{ width: "100%", maxWidth: 900, margin: "0 auto", textAlign: "left" }}>
        <button
          onClick={() => { setSelectedPlatform(null); setPreviewFileKey(null); }}
          style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, color: "#8a91a0", padding: "8px 16px", cursor: "pointer", marginBottom: 32, fontSize: 13, display: "flex", alignItems: "center", gap: 6 }}
        >
          ← Back to Platform Distribution Matrix
        </button>

        {notificationMsg && (
          <div style={{ background: "rgba(39,201,63,0.15)", border: "1px solid #27c93f", color: "#27c93f", padding: "14px 20px", borderRadius: 12, marginBottom: 24, fontSize: 14, display: "flex", alignItems: "center", gap: 10 }}>
            <span>🎉</span> <strong>{notificationMsg}</strong>
          </div>
        )}

        {/* Hero Header */}
        <div style={{ background: selectedPlatform.accent, border: `1px solid ${selectedPlatform.border}`, borderRadius: 20, padding: "36px 40px", marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 20, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ fontSize: 48, lineHeight: 1, background: `${selectedPlatform.border}30`, borderRadius: 12, padding: 12 }}>{selectedPlatform.icon}</div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <h2 style={{ color: selectedPlatform.color, margin: 0, fontSize: 28 }}>{selectedPlatform.name}</h2>
                  <span style={{ background: `${selectedPlatform.color}25`, color: selectedPlatform.color, border: `1px solid ${selectedPlatform.border}`, borderRadius: 6, padding: "3px 10px", fontSize: 11, fontWeight: 700 }}>
                    {selectedPlatform.status}
                  </span>
                </div>
                <p style={{ color: "#8a91a0", margin: 0, fontSize: 15 }}>{selectedPlatform.tagline}</p>
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button
                onClick={() => handlePrimaryAction(selectedPlatform)}
                style={{
                  background: `linear-gradient(135deg, ${selectedPlatform.color}, #2563eb)`,
                  border: "none",
                  color: "#ffffff",
                  padding: "12px 22px",
                  borderRadius: 10,
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  boxShadow: `0 4px 20px ${selectedPlatform.border}`
                }}
              >
                {selectedPlatform.primaryCTA}
              </button>

              {selectedPlatform.secondaryCTA && (
                <button
                  onClick={() => handleSecondaryAction(selectedPlatform)}
                  style={{
                    background: "rgba(255,255,255,0.06)",
                    border: `1px solid ${selectedPlatform.border}`,
                    color: "#ffffff",
                    padding: "12px 18px",
                    borderRadius: 10,
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6
                  }}
                >
                  {selectedPlatform.secondaryCTA}
                </button>
              )}
            </div>
          </div>
          <p style={{ color: "#cbd5e1", fontSize: 15, lineHeight: 1.8, margin: 0 }}>{selectedPlatform.description}</p>
        </div>

        {/* Files Inspector */}
        <div style={{ background: "#0b0c10", border: `1px solid ${selectedPlatform.border}`, borderRadius: 16, padding: 24, marginBottom: 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: 12 }}>
            <div>
              <strong style={{ color: "#fff", fontSize: 16, display: "block" }}>📦 Package Manifests & Rules</strong>
              <span style={{ color: "#8a91a0", fontSize: 12 }}>Click any file below to preview or copy content.</span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 16, minHeight: 250 }}>
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: 8, display: "flex", flexDirection: "column", gap: 4 }}>
              {fileKeys.map((fKey) => {
                const isSel = activeFileKey === fKey
                return (
                  <button
                    key={fKey}
                    onClick={() => setPreviewFileKey(fKey)}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "8px 12px",
                      background: isSel ? `${selectedPlatform.color}20` : "transparent",
                      border: isSel ? `1px solid ${selectedPlatform.border}` : "1px solid transparent",
                      color: isSel ? selectedPlatform.color : "#cbd5e1",
                      borderRadius: 6,
                      fontSize: 12,
                      fontFamily: "monospace",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6
                    }}
                  >
                    <span>📄</span>
                    <span>{fKey}</span>
                  </button>
                )
              })}
            </div>

            <div style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: 16, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, paddingBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ color: selectedPlatform.color, fontFamily: "monospace", fontSize: 13, fontWeight: 700 }}>{activeFileKey}</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(pFiles[activeFileKey])
                    setCopiedFile(activeFileKey)
                    setTimeout(() => setCopiedFile(null), 3000)
                  }}
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", padding: "4px 10px", borderRadius: 6, fontSize: 11, cursor: "pointer" }}
                >
                  {copiedFile === activeFileKey ? "✓ Copied!" : "📋 Copy"}
                </button>
              </div>
              <pre style={{ margin: 0, flex: 1, overflowX: "auto", fontFamily: "monospace", fontSize: 12, color: "#cbd5e1", lineHeight: 1.6, whiteSpace: "pre-wrap", background: "transparent" }}>
                {pFiles[activeFileKey]}
              </pre>
            </div>
          </div>
        </div>

        {/* Workflow */}
        <div style={{ padding: "24px 28px", background: `${selectedPlatform.accent}`, border: `1px solid ${selectedPlatform.border}`, borderRadius: 14, marginBottom: 40 }}>
          <h3 style={{ color: selectedPlatform.color, margin: "0 0 20px", fontSize: 16 }}>Platform User Flow</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {selectedPlatform.workflow.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: 14 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: i === selectedPlatform.workflow.length - 1 ? "rgba(39,201,63,0.2)" : `${selectedPlatform.color}20`, border: `1px solid ${i === selectedPlatform.workflow.length - 1 ? "#27c93f" : selectedPlatform.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: i === selectedPlatform.workflow.length - 1 ? "#27c93f" : selectedPlatform.color, fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                  {i < selectedPlatform.workflow.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 16, background: `${selectedPlatform.color}20`, margin: "4px 0" }} />}
                </div>
                <p style={{ color: i === selectedPlatform.workflow.length - 1 ? "#fff" : "#8a91a0", fontSize: 14, lineHeight: 1.6, margin: "4px 0 14px" }}>{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ width: "100%", maxWidth: 1000, margin: "0 auto", textAlign: "left" }}>

      {notificationMsg && (
        <div style={{ background: "rgba(39,201,63,0.15)", border: "1px solid #27c93f", color: "#27c93f", padding: "14px 20px", borderRadius: 12, marginBottom: 24, fontSize: 14, display: "flex", alignItems: "center", gap: 10 }}>
          <span>🎉</span> <strong>{notificationMsg}</strong>
        </div>
      )}

      {/* Installation Guide Modal */}
      {activeGuidePlatform && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: "#111319", border: `1px solid ${activeGuidePlatform.border}`, borderRadius: 20, width: "100%", maxWidth: 640, padding: 32, position: "relative", boxShadow: "0 20px 50px rgba(0,0,0,0.8)" }}>
            <button
              onClick={() => setActiveGuidePlatform(null)}
              style={{ position: "absolute", top: 20, right: 20, background: "transparent", border: "none", color: "#8a91a0", fontSize: 20, cursor: "pointer" }}
            >
              ✕
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <span style={{ fontSize: 32 }}>{activeGuidePlatform.icon}</span>
              <div>
                <h3 style={{ color: activeGuidePlatform.color, margin: 0, fontSize: 20 }}>
                  {activeGuidePlatform.installationGuideTitle || `${activeGuidePlatform.name} Installation Guide`}
                </h3>
                <span style={{ color: "#8a91a0", fontSize: 12 }}>
                  Distribution: {activeGuidePlatform.status} ({activeGuidePlatform.scope} scope)
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
              {(activeGuidePlatform.installationGuideSteps || activeGuidePlatform.workflow).map((step, idx) => (
                <div key={idx} style={{ display: "flex", gap: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "12px 16px" }}>
                  <span style={{ color: activeGuidePlatform.color, fontWeight: 700, fontSize: 14 }}>{idx + 1}.</span>
                  <span style={{ color: "#cbd5e1", fontSize: 13, lineHeight: 1.6 }}>{step}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveGuidePlatform(null)}
              style={{ width: "100%", background: `linear-gradient(135deg, ${activeGuidePlatform.color}, #2563eb)`, border: "none", color: "#fff", padding: "12px", borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: "pointer" }}
            >
              Close Guide
            </button>
          </div>
        </div>
      )}

      {/* Header */}
      <section style={{ textAlign: "center", padding: "30px 0 40px" }}>
        <span className="badge" style={{ display: "inline-block", marginBottom: 14 }}>PLATFORM DISTRIBUTION MATRIX</span>
        <h2 style={{ fontSize: "clamp(28px,4vw,48px)", margin: "0 0 16px", letterSpacing: "-0.03em", lineHeight: 1.15 }}>
          Native Platform Integration Strategy
        </h2>
        <p style={{ color: "#a9afbd", fontSize: 16, lineHeight: 1.7, maxWidth: 680, margin: "0 auto" }}>
          AgentScaffold integrates with each AI development platform using its exact native distribution model—from Repository Scaffolds to Global Plugins and Development Extensions.
        </p>
      </section>

      {/* ── PLATFORM CARDS GRID (DATA DRIVEN) ────────────────────────── */}
      <section style={{ marginBottom: 60 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {PLATFORM_SPECS.map(p => (
            <div
              key={p.id}
              style={{ background: p.accent, border: `1px solid ${p.border}`, borderRadius: 18, padding: 26, display: "flex", flexDirection: "column", gap: 16, position: "relative" }}
            >
              {/* Header with Icon, Name & Status Badge */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ fontSize: 32, background: `${p.border}30`, borderRadius: 12, padding: 8, lineHeight: 1 }}>{p.icon}</div>
                  <div>
                    <strong style={{ color: p.color, display: "block", fontSize: 18 }}>{p.name}</strong>
                    <span style={{ color: "#8a91a0", fontSize: 12 }}>{p.tagline}</span>
                  </div>
                </div>

                <span style={{ background: `${p.color}20`, border: `1px solid ${p.border}`, color: p.color, padding: "4px 10px", borderRadius: 8, fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                  {p.status}
                </span>
              </div>

              {/* Specification Meta Grid */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12, padding: 12, fontSize: 12 }}>
                <div>
                  <span style={{ color: "#6b7280", display: "block", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Scope</span>
                  <strong style={{ color: p.scope === "global" ? "#34d399" : "#ff6b35", textTransform: "capitalize" }}>{p.scope}</strong>
                </div>

                <div>
                  <span style={{ color: "#6b7280", display: "block", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Current Distribution</span>
                  <strong style={{ color: "#ffffff", textTransform: "capitalize" }}>{p.currentDistribution.replace("-", " ")}</strong>
                </div>

                {p.futureDistribution && (
                  <div style={{ gridColumn: "span 2", paddingTop: 4, borderTop: "1px dashed rgba(255,255,255,0.08)" }}>
                    <span style={{ color: "#6b7280", display: "inline-block", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", marginRight: 6 }}>Future Goal:</span>
                    <strong style={{ color: "#a78bfa", textTransform: "capitalize" }}>{p.futureDistribution}</strong>
                  </div>
                )}
              </div>

              {/* Workflow Flowchart Preview */}
              <div>
                <span style={{ color: "#8a91a0", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700, display: "block", marginBottom: 8 }}>
                  User Flow
                </span>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 8, padding: 10 }}>
                  {p.workflow.map((w, idx) => (
                    <div key={idx} style={{ color: "#cbd5e1", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ color: p.color, fontSize: 10 }}>↓</span>
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes List */}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {p.notes.map((note, nIdx) => (
                  <div key={nIdx} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#8a91a0" }}>
                    <span style={{ color: p.color }}>•</span>
                    <span>{note}</span>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div style={{ display: "flex", gap: 10, marginTop: "auto", paddingTop: 8 }}>
                <button
                  onClick={() => handlePrimaryAction(p)}
                  style={{
                    flex: 1,
                    background: `linear-gradient(135deg, ${p.color}cc, ${p.color})`,
                    border: "none",
                    color: "#ffffff",
                    padding: "10px 14px",
                    borderRadius: 10,
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6
                  }}
                >
                  {p.primaryCTA}
                </button>

                {p.secondaryCTA ? (
                  <button
                    onClick={() => handleSecondaryAction(p)}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: `1px solid ${p.border}`,
                      color: "#ffffff",
                      padding: "10px 14px",
                      borderRadius: 10,
                      fontWeight: 600,
                      fontSize: 12,
                      cursor: "pointer"
                    }}
                  >
                    {p.secondaryCTA}
                  </button>
                ) : (
                  <button
                    onClick={() => setSelectedPlatform(p)}
                    style={{
                      background: "rgba(255,255,255,0.06)",
                      border: `1px solid ${p.border}`,
                      color: "#ffffff",
                      padding: "10px 14px",
                      borderRadius: 10,
                      fontWeight: 600,
                      fontSize: 12,
                      cursor: "pointer"
                    }}
                  >
                    Details & Manifests
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
