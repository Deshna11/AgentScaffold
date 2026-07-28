import React, { useState } from "react"

const Callout: React.FC<{ type: "note" | "tip" | "warning"; label: string; children: React.ReactNode }> = ({ type, label, children }) => {
  const c = { note: "#00e5ff", tip: "#27c93f", warning: "#ffbd2e" }[type]
  return (
    <div style={{ borderLeft: `4px solid ${c}`, background: `${c}12`, borderRadius: "0 10px 10px 0", padding: "16px 20px", margin: "24px 0" }}>
      <strong style={{ color: c, fontSize: "11px", textTransform: "uppercase" as const, letterSpacing: "0.08em", display: "block", marginBottom: 6 }}>{label}</strong>
      <div style={{ color: "#cbd5e1", fontSize: "14px", lineHeight: 1.75 }}>{children}</div>
    </div>
  )
}

const SectionTitle: React.FC<{ badge?: string; title: string; sub: string }> = ({ badge, title, sub }) => (
  <div style={{ marginBottom: 40, textAlign: "center" }}>
    {badge && <span className="badge" style={{ marginBottom: 12, display: "inline-block" }}>{badge}</span>}
    <h2 style={{ fontSize: "clamp(26px,4vw,40px)", margin: "0 0 14px", letterSpacing: "-0.03em" }}>{title}</h2>
    <p style={{ color: "#8a91a0", fontSize: 16, lineHeight: 1.7, maxWidth: 640, margin: "0 auto" }}>{sub}</p>
  </div>
)

export const McpPage: React.FC<{ onNavigateToPlugin?: () => void }> = ({ onNavigateToPlugin }) => {
  const [activeStep, setActiveStep] = useState(0)
  const [activePlatform, setActivePlatform] = useState<"cursor" | "claude" | "continue" | "windsurf">("cursor")
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const SETUP_STEPS = [
    {
      n: 0, title: "Prerequisites", icon: "📋", color: "#6b7280",
      desc: "Before starting, make sure you have these tools installed:",
      content: (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            {[
              { item: "Python 3.10+", check: "python --version", note: "Required for AgentScaffold CLI" },
              { item: "Node.js 18+", check: "node --version", note: "Required for web-based generation" },
              { item: "Git", check: "git --version", note: "Required for repository analysis" },
              { item: "An AI IDE", check: "Cursor / Claude Code / Windsurf", note: "One of the supported platforms" },
            ].map((p, i) => (
              <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, padding: 16 }}>
                <strong style={{ color: "#fff", display: "block", marginBottom: 4, fontSize: 13 }}>{p.item}</strong>
                <code style={{ color: "#00e5ff", fontSize: 11, display: "block", marginBottom: 4 }}>{p.check}</code>
                <span style={{ color: "#6b7280", fontSize: 11 }}>{p.note}</span>
              </div>
            ))}
          </div>
          <Callout type="note" label="Don't have these?">
            Download Python from python.org, Node.js from nodejs.org, and Git from git-scm.com. Installation takes under 5 minutes. Each has a simple installer for Windows, macOS, and Linux.
          </Callout>
        </div>
      ),
    },
    {
      n: 1, title: "Install AgentScaffold", icon: "📦", color: "#704cff",
      desc: "Install AgentScaffold using pip (Python's package manager):",
      content: (
        <div>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(112,76,255,0.3)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            <div style={{ color: "#4b5563", marginBottom: 8, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Terminal</div>
            <div style={{ color: "#704cff" }}>$ pip install agentscaffold</div>
            <div style={{ color: "#8a91a0", marginTop: 4 }}>Collecting agentscaffold...</div>
            <div style={{ color: "#8a91a0" }}>Installing collected packages: agentscaffold</div>
            <div style={{ color: "#27c93f", marginTop: 4 }}>Successfully installed agentscaffold-1.0.0</div>
          </div>
          <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 12 }}>Verify the installation worked:</p>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "16px 24px", fontFamily: "monospace", fontSize: 13 }}>
            <div style={{ color: "#704cff" }}>$ agentscaffold --version</div>
            <div style={{ color: "#8a91a0", marginTop: 4 }}>AgentScaffold v1.0.0</div>
          </div>
          <Callout type="tip" label="Using a virtual environment?">
            If you use Python virtual environments (recommended), activate your environment first: <code style={{ color: "#00e5ff" }}>source .venv/bin/activate</code> (macOS/Linux) or <code style={{ color: "#00e5ff" }}>.venv\Scripts\activate</code> (Windows).
          </Callout>
        </div>
      ),
    },
    {
      n: 2, title: "Configure MCP Server", icon: "⚙️", color: "#00e5ff",
      desc: "Start the AgentScaffold MCP server — this is the bridge between your AI IDE and AgentScaffold's analysis engine:",
      content: (
        <div>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(0,229,255,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            <div style={{ color: "#4b5563", marginBottom: 8, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Terminal</div>
            <div style={{ color: "#00e5ff" }}>$ agentscaffold mcp start</div>
            <div style={{ color: "#8a91a0", marginTop: 4 }}>Starting AgentScaffold MCP server...</div>
            <div style={{ color: "#8a91a0" }}>Repository Intelligence Engine: ready</div>
            <div style={{ color: "#27c93f", marginTop: 4 }}>✓ MCP server running on localhost:8765</div>
            <div style={{ color: "#8a91a0" }}>Waiting for IDE connection...</div>
          </div>
          <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>The server starts on port 8765 by default. It runs locally — no internet connection required. You can change the port:</p>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "16px 24px", fontFamily: "monospace", fontSize: 13 }}>
            <div style={{ color: "#00e5ff" }}>$ agentscaffold mcp start --port 9000</div>
          </div>
        </div>
      ),
    },
    {
      n: 3, title: "Connect Your AI Platform", icon: "🔌", color: "#a78bfa",
      desc: "Configure your AI IDE to connect to the AgentScaffold MCP server:",
      content: (
        <div>
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {(["cursor", "claude", "continue", "windsurf"] as const).map(p => (
              <button key={p} onClick={() => setActivePlatform(p)} style={{ padding: "8px 18px", border: `1px solid ${activePlatform === p ? "#a78bfa" : "rgba(255,255,255,0.1)"}`, borderRadius: 8, background: activePlatform === p ? "rgba(167,139,250,0.15)" : "transparent", color: activePlatform === p ? "#a78bfa" : "#6b7280", cursor: "pointer", fontSize: 13, textTransform: "capitalize" as const }}>
                {p === "continue" ? "Continue.dev" : p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          {{
            cursor: (
              <div>
                <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 12 }}>Open Cursor Settings → MCP → Add Server:</p>
                <div style={{ background: "#0b0c10", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 12, lineHeight: 1.8 }}>
                  <div style={{ color: "#4b5563", marginBottom: 8, fontSize: 10, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Cursor Settings → MCP Configuration</div>
                  <div style={{ color: "#a78bfa" }}>{"{"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 16 }}>"mcpServers": {"{"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 32 }}>"agentscaffold": {"{"}</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 48 }}>"url": "http://localhost:8765"</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 32 }}>{"}"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 16 }}>{"}"}</div>
                  <div style={{ color: "#a78bfa" }}>{"}"}</div>
                </div>
              </div>
            ),
            claude: (
              <div>
                <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 12 }}>Add to your Claude Code MCP configuration file (~/.claude/mcp.json):</p>
                <div style={{ background: "#0b0c10", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 12, lineHeight: 1.8 }}>
                  <div style={{ color: "#a78bfa" }}>{"{"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 16 }}>"servers": {"{"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 32 }}>"agentscaffold": {"{"}</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 48 }}>"type": "http",</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 48 }}>"url": "http://localhost:8765"</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 32 }}>{"}"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 16 }}>{"}"}</div>
                  <div style={{ color: "#a78bfa" }}>{"}"}</div>
                </div>
              </div>
            ),
            continue: (
              <div>
                <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 12 }}>Add to your Continue.dev config.json (~/.continue/config.json):</p>
                <div style={{ background: "#0b0c10", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 12, lineHeight: 1.8 }}>
                  <div style={{ color: "#a78bfa" }}>"mcpServers": [{"{"}</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 16 }}>"name": "AgentScaffold",</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 16 }}>"transport": {"{"}</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 32 }}>"type": "http",</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 32 }}>"url": "http://localhost:8765"</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 16 }}>{"}"},</div>
                  <div style={{ color: "#a78bfa" }}>{"}]"}</div>
                </div>
              </div>
            ),
            windsurf: (
              <div>
                <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 12 }}>Add to your Windsurf MCP settings (Settings → Cascade → MCP):</p>
                <div style={{ background: "#0b0c10", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 12, lineHeight: 1.8 }}>
                  <div style={{ color: "#a78bfa" }}>{"{"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 16 }}>"mcp_servers": {"{"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 32 }}>"agentscaffold": {"{"}</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 48 }}>"server_url": "http://localhost:8765",</div>
                  <div style={{ color: "#00e5ff", paddingLeft: 48 }}>"auth_type": "none"</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 32 }}>{"}"}</div>
                  <div style={{ color: "#8a91a0", paddingLeft: 16 }}>{"}"}</div>
                  <div style={{ color: "#a78bfa" }}>{"}"}</div>
                </div>
              </div>
            ),
          }[activePlatform]}
          <Callout type="tip" label="Restart your IDE">
            After saving the MCP configuration, restart your IDE. Look for a green connection indicator — this confirms your AI assistant can now talk to AgentScaffold.
          </Callout>
        </div>
      ),
    },
    {
      n: 4, title: "Analyze Repository", icon: "🔍", color: "#34d399",
      desc: "Point AgentScaffold at your repository to build the Project Knowledge Model:",
      content: (
        <div>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(52,211,153,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            <div style={{ color: "#4b5563", marginBottom: 8, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Terminal</div>
            <div style={{ color: "#34d399" }}>$ agentscaffold analyze ./my-project</div>
            <div style={{ color: "#8a91a0", marginTop: 4 }}>Scanning repository structure...</div>
            <div style={{ color: "#8a91a0" }}>Reading package.json, tsconfig.json, .eslintrc...</div>
            <div style={{ color: "#8a91a0" }}>Detecting tech stack: TypeScript, React, Node.js</div>
            <div style={{ color: "#8a91a0" }}>Building Project Knowledge Model...</div>
            <div style={{ color: "#27c93f", marginTop: 4 }}>✓ Analysis complete. PKM saved to .agentscaffold/</div>
          </div>
          <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>Or analyze a GitHub repository directly:</p>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "16px 24px", fontFamily: "monospace", fontSize: 13 }}>
            <div style={{ color: "#34d399" }}>$ agentscaffold analyze https://github.com/yourorg/your-repo</div>
          </div>
          <Callout type="note" label="What gets created">
            A <code style={{ color: "#00e5ff" }}>.agentscaffold/</code> directory is created in your project root containing the Project Knowledge Model. This directory can be committed to version control so your entire team benefits automatically.
          </Callout>
        </div>
      ),
    },
    {
      n: 5, title: "Generate Package", icon: "⚡", color: "#f59e0b",
      desc: "Generate the knowledge files and skill specifications for your AI platforms:",
      content: (
        <div>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            <div style={{ color: "#4b5563", marginBottom: 8, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Terminal</div>
            <div style={{ color: "#f59e0b" }}>$ agentscaffold generate --platforms cursor,claude,windsurf</div>
            <div style={{ color: "#8a91a0", marginTop: 4 }}>Generating knowledge files...</div>
            <div style={{ color: "#8a91a0" }}>Writing PROJECT.md, ARCHITECTURE.md, DEVELOPMENT.md...</div>
            <div style={{ color: "#8a91a0" }}>Writing AGENTS.md with 6 universal + 4 dynamic skills...</div>
            <div style={{ color: "#8a91a0" }}>Writing WORKFLOWS.md...</div>
            <div style={{ color: "#8a91a0" }}>Generating platform files: .cursorrules, CLAUDE.md, .windsurfrules</div>
            <div style={{ color: "#27c93f", marginTop: 4 }}>✓ Generated 8 files across 3 platforms</div>
          </div>
          <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7 }}>Or trigger generation directly from your AI chat using the MCP tool:</p>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "16px 24px", fontFamily: "monospace", fontSize: 13, marginTop: 12 }}>
            <div style={{ color: "#6b7280", marginBottom: 4 }}># In your AI chat panel:</div>
            <div style={{ color: "#f59e0b" }}>Use the agentscaffold_generate tool to generate packages for this repository</div>
          </div>
        </div>
      ),
    },
    {
      n: 6, title: "Keep It Updated", icon: "🔄", color: "#27c93f",
      desc: "When your codebase changes, refresh the knowledge files without rebuilding everything:",
      content: (
        <div>
          <div style={{ background: "#0b0c10", border: "1px solid rgba(39,201,63,0.2)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 13, lineHeight: 1.8, marginBottom: 20 }}>
            <div style={{ color: "#4b5563", marginBottom: 8, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>Terminal — run after significant code changes</div>
            <div style={{ color: "#27c93f" }}>$ agentscaffold update</div>
            <div style={{ color: "#8a91a0", marginTop: 4 }}>Comparing current state with last PKM snapshot...</div>
            <div style={{ color: "#8a91a0" }}>Detected: new dependency (Prisma ORM), new /src/repositories/ directory</div>
            <div style={{ color: "#8a91a0" }}>Updating ARCHITECTURE.md sections: database, data access layer...</div>
            <div style={{ color: "#8a91a0" }}>Adding dynamic skill: /create-migration</div>
            <div style={{ color: "#8a91a0" }}>Preserving unchanged sections (12 of 15 sections unchanged)</div>
            <div style={{ color: "#27c93f", marginTop: 4 }}>✓ Knowledge files updated in 4.2 seconds</div>
          </div>
          <Callout type="tip" label="Set up automatic updates">
            Add <code style={{ color: "#00e5ff" }}>agentscaffold update</code> to your CI/CD pipeline to automatically refresh knowledge files when PRs are merged to main. Your team always has up-to-date AI context.
          </Callout>
        </div>
      ),
    },
  ]

  const FAQS = [
    { q: "What exactly is MCP?", a: "MCP stands for Model Context Protocol. It is an open standard created by Anthropic that defines how AI applications can receive structured information from external tools. Think of it like a universal plug — instead of every AI IDE inventing its own way to talk to external tools, MCP is the standardized socket that all of them can use." },
    { q: "Do I need to leave the MCP server running all the time?", a: "Only while you're using it. You can start it when you start your work session and stop it when you're done. Your generated knowledge files remain in your repository even when the server isn't running — the AI can always read them." },
    { q: "Is my code sent anywhere?", a: "No. The MCP server runs entirely on your local machine. Your source code never leaves your computer. Only the compiled Project Knowledge Model (structured metadata, not source code) is used during generation — and even that stays local unless you choose External API mode." },
    { q: "Which AI platforms support MCP?", a: "Cursor, Claude Code, Continue.dev, and Windsurf all have native MCP support. More platforms are adding support regularly. Check each platform's documentation for the latest MCP configuration guide." },
    { q: "How is MCP mode different from using the website?", a: "The website is a standalone generation tool — you paste a repository path, it generates files, you download them. MCP mode integrates AgentScaffold directly into your IDE, enabling live analysis, real-time context, and the ability to trigger updates directly from your AI chat." },
    { q: "Can I use MCP mode without an API key?", a: "Yes, in Host AI mode. Your IDE's existing AI subscription performs the generation step. You only need an API key for External API mode (calling Gemini, OpenAI, or Anthropic directly)." },
  ]

  return (
    <div style={{ width: "100%", maxWidth: 860, margin: "0 auto", textAlign: "left" }}>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "40px 0 64px" }}>
        <span className="badge" style={{ display: "inline-block", marginBottom: 16 }}>MCP SERVER</span>
        <h2 style={{ fontSize: "clamp(30px,5vw,52px)", margin: "0 0 20px", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
          AgentScaffold via<br /><span style={{ color: "#a78bfa" }}>MCP Server.</span>
        </h2>
        <p style={{ color: "#a9afbd", fontSize: 17, lineHeight: 1.75, maxWidth: 600, margin: "0 auto 32px" }}>
          Connect AgentScaffold directly into your AI coding assistant. Your IDE gets live access to repository intelligence without leaving the editor.
        </p>
        <div style={{ display: "inline-flex", gap: 8, padding: "8px 16px", background: "rgba(167,139,250,0.08)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 30, color: "#a78bfa", fontSize: 13 }}>
          ✓ Cursor &nbsp;·&nbsp; ✓ Claude Code &nbsp;·&nbsp; ✓ Continue.dev &nbsp;·&nbsp; ✓ Windsurf
        </div>
      </section>

      {/* ── WHAT IS MCP ─────────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="FIRST PRINCIPLES" title="What Is MCP? (Plain Language)" sub="No prior knowledge required. Start here." />

        <div style={{ background: "rgba(167,139,250,0.04)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 16, padding: 28, marginBottom: 32 }}>
          <p style={{ color: "#cbd5e1", fontSize: 15, lineHeight: 1.85, margin: 0 }}>
            <strong style={{ color: "#a78bfa" }}>MCP stands for Model Context Protocol.</strong> It is a standardized way for AI applications to receive information from external tools and services. Think of it like USB — before USB existed, every device needed a different cable and a different port. USB created a universal standard so any device could connect to any computer the same way. MCP is the USB for AI tools.
          </p>
        </div>

        {/* Before/after MCP */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 32 }}>
          <div style={{ background: "rgba(255,95,86,0.06)", border: "1px solid rgba(255,95,86,0.2)", borderRadius: 14, padding: 24 }}>
            <strong style={{ color: "#ff5f56", display: "block", marginBottom: 16, fontSize: 14 }}>❌ Before MCP</strong>
            <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.7, marginBottom: 12 }}>Every AI IDE invented its own way for external tools to communicate with it:</p>
            {["Cursor had its own proprietary plugin API", "Claude Code used custom tool calling format", "VS Code extensions used a different system", "Tools had to be rebuilt for each platform", "No reusability across AI assistants"].map((l, i) => (
              <div key={i} style={{ color: "#8a91a0", fontSize: 12, lineHeight: 1.8 }}>· {l}</div>
            ))}
          </div>
          <div style={{ background: "rgba(167,139,250,0.06)", border: "1px solid rgba(167,139,250,0.2)", borderRadius: 14, padding: 24 }}>
            <strong style={{ color: "#a78bfa", display: "block", marginBottom: 16, fontSize: 14 }}>✓ With MCP</strong>
            <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.7, marginBottom: 12 }}>One standard that all AI platforms understand:</p>
            {["Build a tool once, connect to every platform", "Cursor, Claude, Continue, Windsurf — all use MCP", "Standardized data format that all AI models understand", "Secure, local-first communication protocol", "Open standard — not owned by any single company"].map((l, i) => (
              <div key={i} style={{ color: "#8a91a0", fontSize: 12, lineHeight: 1.8 }}>✓ {l}</div>
            ))}
          </div>
        </div>

        <Callout type="note" label="In Simple Terms">
          When you connect AgentScaffold via MCP, your AI assistant gains the ability to ask AgentScaffold questions directly — "What is the architecture of this project?", "What are the coding conventions?", "Generate the knowledge files" — and receive structured answers without you manually copying and pasting anything.
        </Callout>

        {/* How MCP works visually */}
        <h3 style={{ color: "#fff", marginTop: 40, marginBottom: 20, fontSize: 18 }}>How MCP Works — Visual Explanation</h3>
        <div style={{ background: "#0b0c10", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 28, textAlign: "center", fontFamily: "monospace", fontSize: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
            {["👩‍💻 You (Developer)", "🤖 AI Assistant (Cursor / Claude)", "🔌 MCP Protocol", "⚙️ AgentScaffold Server", "📁 Your Repository"].map((node, i) => (
              <div key={i} style={{ padding: "10px 16px", background: i === 3 ? "rgba(167,139,250,0.12)" : "rgba(255,255,255,0.03)", border: `1px solid ${i === 3 ? "rgba(167,139,250,0.4)" : "rgba(255,255,255,0.07)"}`, borderRadius: 8, color: i === 3 ? "#a78bfa" : "#8a91a0", fontSize: 11 }}>
                {node}
              </div>
            ))}
          </div>
          <div style={{ color: "#4b5563", fontSize: 11, lineHeight: 2 }}>
            <div>You type: "Analyze this repository and generate knowledge files"</div>
            <div style={{ color: "#374151" }}>↓</div>
            <div>AI Assistant receives your request and invokes MCP tool: agentscaffold_analyze</div>
            <div style={{ color: "#374151" }}>↓</div>
            <div>MCP Protocol sends structured request to AgentScaffold Server</div>
            <div style={{ color: "#374151" }}>↓</div>
            <div>AgentScaffold scans repository locally — no upload, no cloud</div>
            <div style={{ color: "#374151" }}>↓</div>
            <div style={{ color: "#a78bfa" }}>AgentScaffold returns structured PKM data via MCP</div>
            <div style={{ color: "#374151" }}>↓</div>
            <div style={{ color: "#27c93f" }}>AI Assistant uses data to generate accurate, project-aware responses</div>
          </div>
        </div>
      </section>

      {/* ── WHO IS MCP FOR ──────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="WHO IS IT FOR" title="Is MCP Mode Right for You?" sub="MCP is not for everyone. Here's an honest comparison." />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
          {[
            { title: "MCP Mode is ideal if...", color: "#27c93f", items: ["You already use Cursor, Claude Code, or Windsurf daily", "You want AgentScaffold integrated into your IDE workflow", "You want real-time context that updates as you work", "You are comfortable with a small amount of configuration", "You want to trigger analysis from your AI chat panel"] },
            { title: "Consider the website instead if...", color: "#ff6b35", items: ["You are evaluating AgentScaffold for the first time", "You just want to generate files without any setup", "You don't use an AI IDE regularly", "You need a one-time analysis for a specific project", "You want the simplest possible experience"] },
          ].map((group, i) => (
            <div key={i} style={{ background: `${group.color}06`, border: `1px solid ${group.color}25`, borderRadius: 14, padding: 24 }}>
              <strong style={{ color: group.color, display: "block", marginBottom: 16, fontSize: 14 }}>{group.title}</strong>
              {group.items.map((item, j) => (
                <div key={j} style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.9 }}>✦ {item}</div>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ── SETUP GUIDE ─────────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="SETUP GUIDE" title="Complete Beginner Setup" sub="Follow these steps in order. Each step builds on the previous one." />

        {/* Step selector */}
        <div style={{ display: "flex", gap: 6, marginBottom: 28, overflowX: "auto", paddingBottom: 4 }}>
          {SETUP_STEPS.map((step, i) => (
            <button key={i} onClick={() => setActiveStep(i)} style={{ padding: "8px 16px", border: `1px solid ${activeStep === i ? step.color : "rgba(255,255,255,0.08)"}`, borderRadius: 8, background: activeStep === i ? `${step.color}15` : "transparent", color: activeStep === i ? step.color : "#6b7280", cursor: "pointer", fontSize: 12, whiteSpace: "nowrap" as const, fontWeight: activeStep === i ? 700 : 400, flexShrink: 0, transition: "all 0.15s" }}>
              {`Step ${step.n}${step.n === 0 ? " — Prerequisites" : ` — ${step.title.split(" ").slice(0, 2).join(" ")}`}`}
            </button>
          ))}
        </div>

        {/* Active step content */}
        {(() => {
          const step = SETUP_STEPS[activeStep]
          return (
            <div style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${step.color}40`, borderRadius: 16, overflow: "hidden" }}>
              <div style={{ background: `${step.color}10`, padding: "24px 28px", borderBottom: `1px solid ${step.color}30`, display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: `${step.color}20`, border: `2px solid ${step.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{step.icon}</div>
                <div>
                  <p style={{ color: step.color, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.08em", margin: 0 }}>Step {step.n}</p>
                  <h3 style={{ color: "#fff", margin: "4px 0 0", fontSize: 18 }}>{step.title}</h3>
                </div>
              </div>
              <div style={{ padding: "24px 28px" }}>
                <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>{step.desc}</p>
                {step.content}
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <button onClick={() => setActiveStep(Math.max(0, activeStep - 1))} disabled={activeStep === 0} style={{ padding: "10px 20px", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, background: "transparent", color: activeStep === 0 ? "#374151" : "#cbd5e1", cursor: activeStep === 0 ? "not-allowed" : "pointer", fontSize: 13 }}>← Previous</button>
                  <span style={{ color: "#6b7280", fontSize: 12, alignSelf: "center" }}>{activeStep + 1} / {SETUP_STEPS.length}</span>
                  <button onClick={() => setActiveStep(Math.min(SETUP_STEPS.length - 1, activeStep + 1))} disabled={activeStep === SETUP_STEPS.length - 1} style={{ padding: "10px 20px", border: `1px solid ${step.color}`, borderRadius: 8, background: `${step.color}15`, color: step.color, cursor: activeStep === SETUP_STEPS.length - 1 ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600 }}>Next Step →</button>
                </div>
              </div>
            </div>
          )
        })()}
      </section>

      {/* ── FAQ ──────────────────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 60 }}>
        <SectionTitle badge="FAQ" title="Common Questions" sub="Everything you need to know before getting started." />
        {FAQS.map((faq, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12, overflow: "hidden", marginBottom: 10 }}>
            <button onClick={() => setOpenFaq(openFaq === i ? null : i)} style={{ width: "100%", background: "transparent", border: "none", cursor: "pointer", padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
              <strong style={{ color: "#fff", fontSize: 14, textAlign: "left" as const }}>{faq.q}</strong>
              <span style={{ color: "#a78bfa", fontSize: 18, flexShrink: 0 }}>{openFaq === i ? "−" : "+"}</span>
            </button>
            {openFaq === i && <div style={{ padding: "4px 20px 20px", color: "#8a91a0", fontSize: 14, lineHeight: 1.8, borderTop: "1px solid rgba(255,255,255,0.04)" }}>{faq.a}</div>}
          </div>
        ))}
      </section>

    </div>
  )
}
