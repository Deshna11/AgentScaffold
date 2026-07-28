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

const CodeBlock: React.FC<{ lines: { color?: string; text: string }[] }> = ({ lines }) => (
  <div style={{ background: "#0b0c10", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "20px 24px", fontFamily: "monospace", fontSize: 12, lineHeight: 1.8, margin: "20px 0" }}>
    {lines.map((l, i) => <div key={i} style={{ color: l.color || "#8a91a0" }}>{l.text}</div>)}
  </div>
)

// ─── Knowledge File Card ─────────────────────────────────────────────────────
interface KnowledgeFile {
  file: string; icon: string; color: string; accent: string; border: string
  tagline: string; purpose: string; content: string; whenUsed: string; example: string[]
}

const KnowledgeFileCard: React.FC<{ kf: KnowledgeFile }> = ({ kf }) => {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ background: kf.accent, border: `1px solid ${kf.border}`, borderRadius: 16, overflow: "hidden", marginBottom: 20, transition: "box-shadow 0.2s", boxShadow: open ? `0 0 30px ${kf.accent}` : "none" }}>
      <button onClick={() => setOpen(v => !v)} style={{ width: "100%", background: "transparent", border: "none", cursor: "pointer", padding: "24px 28px", display: "flex", alignItems: "center", gap: 16, textAlign: "left" }}>
        <div style={{ fontSize: 36, lineHeight: 1, background: `${kf.border}30`, borderRadius: 10, padding: 10, flexShrink: 0 }}>{kf.icon}</div>
        <div style={{ flex: 1 }}>
          <code style={{ color: kf.color, fontSize: 16, fontWeight: 700 }}>{kf.file}</code>
          <p style={{ color: "#cbd5e1", fontSize: 13, margin: "4px 0 0" }}>{kf.tagline}</p>
        </div>
        <span style={{ color: kf.color, fontSize: 20, flexShrink: 0 }}>{open ? "−" : "+"}</span>
      </button>

      {open && (
        <div style={{ padding: "0 28px 28px", borderTop: `1px solid ${kf.border}30` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
            <div>
              <strong style={{ color: kf.color, fontSize: 12, textTransform: "uppercase" as const, letterSpacing: "0.06em", display: "block", marginBottom: 8 }}>Purpose</strong>
              <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.75, margin: 0 }}>{kf.purpose}</p>
            </div>
            <div>
              <strong style={{ color: kf.color, fontSize: 12, textTransform: "uppercase" as const, letterSpacing: "0.06em", display: "block", marginBottom: 8 }}>When the AI uses it</strong>
              <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.75, margin: 0 }}>{kf.whenUsed}</p>
            </div>
          </div>
          <div style={{ marginTop: 20 }}>
            <strong style={{ color: kf.color, fontSize: 12, textTransform: "uppercase" as const, letterSpacing: "0.06em", display: "block", marginBottom: 8 }}>What it contains</strong>
            <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.75, margin: "0 0 16px" }}>{kf.content}</p>
            <strong style={{ color: kf.color, fontSize: 12, textTransform: "uppercase" as const, letterSpacing: "0.06em", display: "block", marginBottom: 8 }}>Example lines</strong>
            <div style={{ background: "#0b0c10", border: `1px solid ${kf.border}40`, borderRadius: 10, padding: "16px 20px", fontFamily: "monospace", fontSize: 11, lineHeight: 1.9 }}>
              {kf.example.map((line, i) => (
                <div key={i} style={{ color: line.startsWith("#") ? kf.color : line.startsWith("-") ? "#8a91a0" : "#cbd5e1" }}>{line}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Skill Card ──────────────────────────────────────────────────────────────
interface Skill {
  cmd: string; color: string; accent: string; border: string
  title: string; purpose: string; example: string; inputs: string; outputs: string; steps: string[]
}

const SkillCard: React.FC<{ skill: Skill }> = ({ skill }) => {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ background: skill.accent, border: `1px solid ${skill.border}`, borderRadius: 16, overflow: "hidden", marginBottom: 16 }}>
      <button onClick={() => setOpen(v => !v)} style={{ width: "100%", background: "transparent", border: "none", cursor: "pointer", padding: "20px 24px", display: "flex", alignItems: "center", gap: 16, textAlign: "left" }}>
        <code style={{ color: skill.color, fontSize: 18, fontWeight: 700, background: `${skill.border}30`, padding: "4px 14px", borderRadius: 8, flexShrink: 0 }}>{skill.cmd}</code>
        <div style={{ flex: 1 }}>
          <strong style={{ color: "#fff", fontSize: 14 }}>{skill.title}</strong>
          <p style={{ color: "#8a91a0", fontSize: 12, margin: "2px 0 0" }}>{skill.purpose}</p>
        </div>
        <span style={{ color: skill.color, fontSize: 20, flexShrink: 0 }}>{open ? "−" : "+"}</span>
      </button>
      {open && (
        <div style={{ padding: "0 24px 24px", borderTop: `1px solid ${skill.border}30` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 20 }}>
            <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: 16 }}>
              <strong style={{ color: skill.color, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Inputs</strong>
              <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.7, margin: 0 }}>{skill.inputs}</p>
            </div>
            <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: 10, padding: 16 }}>
              <strong style={{ color: skill.color, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Outputs</strong>
              <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.7, margin: 0 }}>{skill.outputs}</p>
            </div>
          </div>
          <div style={{ marginTop: 16, background: `${skill.color}08`, border: `1px solid ${skill.border}`, borderRadius: 10, padding: 16 }}>
            <strong style={{ color: skill.color, fontSize: 11, textTransform: "uppercase" as const, letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Real-world example</strong>
            <p style={{ color: "#cbd5e1", fontSize: 13, lineHeight: 1.7, margin: 0 }}>{skill.example}</p>
          </div>
          <div style={{ marginTop: 16 }}>
            <strong style={{ color: "#fff", fontSize: 12, display: "block", marginBottom: 10 }}>Execution steps:</strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              {skill.steps.map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: `${skill.color}20`, border: `1px solid ${skill.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: skill.color, flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ color: "#8a91a0", fontSize: 12 }}>{s}</span>
                  {i < skill.steps.length - 1 && <span style={{ color: "#374151" }}>·</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────
export const HowItWorksPage: React.FC = () => {
  const [activeFlow, setActiveFlow] = useState<"website" | "mcp" | "plugin">("website")
  const [highlightedStage, setHighlightedStage] = useState<number | null>(null)

  const KNOWLEDGE_FILES: KnowledgeFile[] = [
    {
      file: "AGENTS.md", icon: "🤖", color: "#34d399", accent: "rgba(52,211,153,0.04)", border: "rgba(52,211,153,0.25)",
      tagline: "The primary AI routing entrypoint and master skill registry.",
      purpose: "Tells agentic AI assistants (Claude Code, Cursor, AGY/Codex) which skills are available, how to invoke them, and how to route tasks in this repository.",
      content: "Skill definitions (universal + project-specific), task protocols, working mode guidelines, and routing instructions.",
      whenUsed: "Read automatically by AI assistants at the start of every session to establish agent capabilities.",
      example: ["# AGENTS.md — Instructions for TaskFlow", "", "## Core Reference Guides", "1. Read [BUSINESS_OVERVIEW.md](file:///BUSINESS_OVERVIEW.md) for business context", "2. Read [ARCHITECTURE.md](file:///ARCHITECTURE.md) for system components", "3. Read [ENGINEERING.md](file:///ENGINEERING.md) for build & run rules", "", "## Available Skills", "- /implement — Convention-compliant code edits", "- /investigate — Deep bug root-cause analysis", "- /update — Refresh knowledge files on changes"],
    },
    {
      file: "PROJECT.md", icon: "📋", color: "#00e5ff", accent: "rgba(0,229,255,0.04)", border: "rgba(0,229,255,0.25)",
      tagline: "The master reference file — project overview, purpose, and context.",
      purpose: "Gives the AI a high-level understanding of what the project is, why it exists, who uses it, and what it is designed to accomplish.",
      content: "Project name, description, primary use case, technology overview, key stakeholders, and current development phase.",
      whenUsed: "Loaded at session startup to establish project context before answering code-specific questions.",
      example: ["# PROJECT.md", "", "## Project Name", "TaskFlow API — B2B task management platform", "", "## Purpose", "Multi-tenant SaaS API serving 200+ enterprise clients", "", "## Tech Stack", "- Runtime: Node.js 20 (TypeScript)", "- Framework: Fastify v4", "- Database: PostgreSQL 15 (Prisma ORM)"],
    },
    {
      file: "BUSINESS_OVERVIEW.md", icon: "🏢", color: "#60a5fa", accent: "rgba(96,165,250,0.04)", border: "rgba(96,165,250,0.25)",
      tagline: "High-level business context, product goals, and user personas.",
      purpose: "Helps the AI understand the business goals, user personas, and commercial value of features it works on.",
      content: "Business model, customer target group, feature priority principles, and business domain goals.",
      whenUsed: "Consulted when designing new user-facing features or evaluating product requirements.",
      example: ["# Business Overview", "", "## Target Audience", "Enterprise operations teams managing multi-step workflows.", "", "## Core Value Proposition", "Zero-latency real-time task sync with end-to-end encryption."],
    },
    {
      file: "BUSINESS_DOMAIN_CONTEXT.md", icon: "📖", color: "#818cf8", accent: "rgba(129,140,248,0.04)", border: "rgba(129,140,248,0.25)",
      tagline: "Project-specific domain terminology glossary and dictionary.",
      purpose: "Prevents naming confusion by defining internal jargon, domain entities, and acronyms used in the codebase.",
      content: "Terminology dictionary, domain model definitions, entity relationships, and domain concepts.",
      whenUsed: "Used when naming variables, classes, database columns, and writing domain logic.",
      example: ["# Business Domain Context", "", "## Terminology Glossary", "- Workspace: Top-level multi-tenant container for an organization.", "- Scaffold: Compiled set of knowledge files and agent skills.", "- RIE: Repository Intelligence Engine."],
    },
    {
      file: "ARCHITECTURE.md", icon: "🏗️", color: "#704cff", accent: "rgba(112,76,255,0.04)", border: "rgba(112,76,255,0.25)",
      tagline: "System design, module boundaries, and component relationships.",
      purpose: "Prevents the AI from violating architectural boundaries. Maps layer dependencies and module structures.",
      content: "Service layer layout, module dependency graph, data flow, API surface map, and architectural constraints.",
      whenUsed: "When implementing features, refactoring code, or deciding file placement.",
      example: ["# ARCHITECTURE.md", "", "## Layer Structure", "Routes → Controllers → Services → Repositories", "", "## Module Boundaries", "- /src/routes: HTTP layer ONLY — no business logic", "- /src/services: Business logic ONLY — no DB calls"],
    },
    {
      file: "ENGINEERING.md", icon: "🛠️", color: "#38bdf8", accent: "rgba(56,189,248,0.04)", border: "rgba(56,189,248,0.25)",
      tagline: "Specific build, run, test, and environment setup guidelines.",
      purpose: "Provides explicit instructions for compiling, running, containerizing, and testing the project.",
      content: "Local environment setup commands, environment variables, build flags, test commands, and docker commands.",
      whenUsed: "Used during task execution when running tests, verification commands, or local dev servers.",
      example: ["# Engineering Guide", "", "## Build Commands", "- Development: npm run dev", "- Production: npm run build", "", "## Test Suite", "- Unit tests: npm run test:unit", "- E2E tests: npm run test:e2e"],
    },
    {
      file: "DEVELOPMENT.md", icon: "⚙️", color: "#a78bfa", accent: "rgba(167,139,250,0.04)", border: "rgba(167,139,250,0.25)",
      tagline: "Coding standards, conventions, and style review rules.",
      purpose: "Ensures AI-generated code matches team conventions — naming, error handling style, and test organization.",
      content: "Naming conventions, import ordering, error handling rules, test patterns, and code review checklists.",
      whenUsed: "Every time the AI writes new code or edits existing files. Acts as code style guide.",
      example: ["# DEVELOPMENT.md", "", "## Error Handling", "- All errors MUST extend AppError base class", "- Use error codes from /src/constants/errors.ts", "", "## Style Guidelines", "- Strict TypeScript typing (no `any`)"],
    },
    {
      file: "PLANS.md", icon: "🗺️", color: "#f472b6", accent: "rgba(244,114,182,0.04)", border: "rgba(244,114,182,0.25)",
      tagline: "Target roadmaps, active task milestones, and execution goals.",
      purpose: "Keeps the AI focused on the active development roadmap and current task priorities.",
      content: "Active feature backlog, refactoring roadmap, milestone goals, and completed task log.",
      whenUsed: "Consulted when planning multi-step feature developments or tracking progress.",
      example: ["# Plans & Milestones", "", "## Active Milestone: v2.0 Architecture Migration", "- [x] Migrate scanner to AST engine", "- [ ] Add multi-tenant RBAC support", "- [ ] Benchmark PKM compiler performance"],
    },
    {
      file: "SOUL.md", icon: "✨", color: "#fb7185", accent: "rgba(251,113,133,0.04)", border: "rgba(251,113,133,0.25)",
      tagline: "System soul, agent philosophy, and core rules of engagement.",
      purpose: "Defines agent behavioral constraints: safety boundaries, refactoring limits, and code editing philosophy.",
      content: "Core agent philosophy, safety rules, refactoring guardrails, and non-negotiable coding principles.",
      whenUsed: "Enforced continuously during task execution to prevent destructive edits or scope creep.",
      example: ["# System Soul", "", "## Rules of Engagement", "1. Never delete failing tests to make builds pass.", "2. Always verify code changes with compiler checks.", "3. Do not mutate un-related files without explicit user consent."],
    },
    {
      file: "WORKFLOWS.md", icon: "🔄", color: "#f59e0b", accent: "rgba(245,158,11,0.04)", border: "rgba(245,158,11,0.25)",
      tagline: "Development workflows, CI/CD processes, and deployment procedures.",
      purpose: "Helps the AI understand deployment pipelines, branching strategies, and incident procedures.",
      content: "Git branching strategy, CI/CD pipeline stages, deployment environments, and release procedures.",
      whenUsed: "When asking about deployment, releases, CI/CD pipelines, or git workflows.",
      example: ["# WORKFLOWS.md", "", "## CI/CD Pipeline", "1. Lint & Type Check → 2. Unit Tests → 3. Integration Tests → 4. Build → 5. Deploy to Staging"],
    },
  ]

  const UNIVERSAL_SKILLS: Skill[] = [
    {
      cmd: "/donna", color: "#ec4899", accent: "rgba(236,72,153,0.04)", border: "rgba(236,72,153,0.3)",
      title: "Reasoning Controller & Task Router",
      purpose: "Acts as the central reasoning controller to coordinate workflows and load context.",
      inputs: "Any developer request or high-level prompt.",
      outputs: "Workflow plan, target file context selection, and skill invocation route.",
      example: "When you give a complex feature request, /donna parses the request, determines which architecture layers are affected, selects relevant knowledge files, and routes execution to /implement.",
      steps: ["Parse user prompt", "Select relevant knowledge files", "Build workflow plan", "Route to execution skills"],
    },
    {
      cmd: "/implement", color: "#a78bfa", accent: "rgba(167,139,250,0.04)", border: "rgba(167,139,250,0.3)",
      title: "Convention-Compliant Code Implementation",
      purpose: "Generate new code or edit existing files while strictly obeying project conventions.",
      inputs: "Feature description or technical specification.",
      outputs: "New files and edits matching exact directory layouts, interfaces, and patterns.",
      example: "Add a user authentication endpoint. The AI creates routes in /src/routes/, services in /src/services/, applies error handling from AppError, and writes unit tests.",
      steps: ["Parse requirements", "Locate target module directory", "Apply architecture patterns", "Write code & tests"],
    },
    {
      cmd: "/intent", color: "#6366f1", accent: "rgba(99,102,241,0.04)", border: "rgba(99,102,241,0.3)",
      title: "Developer Intent & Ambiguity Resolution",
      purpose: "Analyze developer requests, clarify vague prompts, and validate constraints before coding.",
      inputs: "Ambiguous or short developer instructions.",
      outputs: "Clarifying analysis, trade-off choices, and validated specification.",
      example: "You type 'Fix the auth issue'. /intent checks error logs, identifies recent auth PRs, and presents specific diagnostic options instead of blindly guessing.",
      steps: ["Parse developer request", "Cross-check repository evidence", "Identify ambiguities", "Formulate clarified spec"],
    },
    {
      cmd: "/investigate", color: "#ff6b35", accent: "rgba(255,107,53,0.04)", border: "rgba(255,107,53,0.3)",
      title: "Deep Error & Stack Trace Investigation",
      purpose: "Structured root-cause analysis for bugs, compiler errors, and failing tests.",
      inputs: "Error stack traces, compiler output, or failing test logs.",
      outputs: "Root cause breakdown, file location, and evidence-backed fix plan.",
      example: "TypeScript fails with 'Property X does not exist on type Y'. /investigate traces interface imports, finds the missing property in the DB model, and proposes the fix.",
      steps: ["Parse error log", "Trace import & type chain", "Locate root mismatch", "Formulate minimal fix"],
    },
    {
      cmd: "/project-analysis", color: "#0ea5e9", accent: "rgba(14,165,233,0.04)", border: "rgba(14,165,233,0.3)",
      title: "Repository Scan & Knowledge Builder",
      purpose: "Reviews repository manifests, code structure, and scan snapshots to establish context.",
      inputs: "Repository root directory or scan snapshot.",
      outputs: "Fresh Project Knowledge Model (PKM) graph.",
      example: "Run before starting a major refactor to scan package manifests, config entries, and directory trees, ensuring the AI works with an updated mental model.",
      steps: ["Traverse directory manifest", "Parse configuration files", "Build dependency graph", "Update PKM snapshot"],
    },
    {
      cmd: "/validate", color: "#27c93f", accent: "rgba(39,201,63,0.04)", border: "rgba(39,201,63,0.3)",
      title: "Build, Test & QA Validation Runner",
      purpose: "Runs project build scripts, linters, and unit tests to verify code changes.",
      inputs: "Modified codebase or feature branch.",
      outputs: "Verification report detailing compiler status, test pass rates, and lint health.",
      example: "After modifying service layer code, /validate automatically executes Vitest / Jest scripts and verifies that no existing unit tests broke.",
      steps: ["Run linter check", "Execute build compiler", "Run unit test suite", "Report validation health"],
    },
    {
      cmd: "/review", color: "#14b8a6", accent: "rgba(20,184,166,0.04)", border: "rgba(20,184,166,0.3)",
      title: "Diff & Pull Request Inspector",
      purpose: "Inspects code diffs for correctness, regressions, style violations, and edge cases.",
      inputs: "Git diff or pull request branch.",
      outputs: "Code review report with suggestions, performance notes, and security checks.",
      example: "Before submitting a PR, /review scans all modified files against DEVELOPMENT.md and flags unhandled null checks or missing error boundaries.",
      steps: ["Parse git diff", "Compare against DEVELOPMENT.md", "Check edge cases & types", "Generate PR review notes"],
    },
    {
      cmd: "/skill-design", color: "#8b5cf6", accent: "rgba(139,92,246,0.04)", border: "rgba(139,92,246,0.3)",
      title: "Skill & Rule Tailoring Controller",
      purpose: "Tailors, configures, or creates new custom agent skills for specific project workflows.",
      inputs: "Workflow description or custom rule requirement.",
      outputs: "New SKILL.md file registered in .agentscaffold/skills/.",
      example: "Your project needs a specific GraphQL migration workflow. /skill-design generates a dedicated /graphql-migrate skill with custom triggers and steps.",
      steps: ["Define skill trigger & purpose", "Map relevant file boundaries", "Generate SKILL.md specification", "Register in AGENTS.md"],
    },
    {
      cmd: "/update", color: "#00e5ff", accent: "rgba(0,229,255,0.04)", border: "rgba(0,229,255,0.3)",
      title: "Refresh Knowledge Files",
      purpose: "Re-synchronizes AgentScaffold knowledge files when repository code changes.",
      inputs: "Current knowledge files + modified codebase.",
      outputs: "Updated knowledge files reflecting new architecture or conventions.",
      example: "You added a new microservice layer. /update compares the new code against the last PKM snapshot and updates ARCHITECTURE.md in seconds.",
      steps: ["Detect repository changes", "Diff against PKM snapshot", "Regenerate stale sections", "Preserve manual edits"],
    },
    {
      cmd: "/diagnose", color: "#f59e0b", accent: "rgba(245,158,11,0.04)", border: "rgba(245,158,11,0.3)",
      title: "Repository Configuration & Health Diagnostic",
      purpose: "Checks repository setup consistency, dependencies, environment templates, and aliases.",
      inputs: "Repository root path.",
      outputs: "Health report with exact discrepancies and remediation instructions.",
      example: "A team member gets a build error after pulling main. /diagnose compares package.json vs lockfile, .env vs .env.example, and finds an uninstalled dependency.",
      steps: ["Check package.json vs lockfile", "Cross-check env templates", "Validate import aliases", "Generate diagnostic fix plan"],
    },
  ]

  const PIPELINE_STAGES = [
    { n: 1, title: "Your Repository", icon: "📁", color: "#6b7280", desc: "AgentScaffold starts with your repository — a local directory or GitHub URL. It performs a recursive directory traversal to build a file manifest. No code is executed. Only paths, file types, and sizes are collected at this stage.", detail: "Safety: Nothing is run. No side effects. Safe for any repository." },
    { n: 2, title: "Structural Signal Extraction", icon: "🔍", color: "#704cff", desc: "The Repository Intelligence Engine (RIE) reads high-signal files — package manifests, config files, migration files, CI/CD definitions, and existing documentation. It does not read every file. It reads the files that reveal your project's structure.", detail: "Examples: package.json, tsconfig.json, .eslintrc, prisma/schema.prisma, .github/workflows/*.yml" },
    { n: 3, title: "Project Knowledge Model", icon: "🧠", color: "#a78bfa", desc: "All extracted signals are assembled into a Project Knowledge Model (PKM) — a structured representation of your tech stack, directory layout, coding conventions, architectural layers, database patterns, and team standards.", detail: "The PKM is the core asset. All generated files derive from it." },
    { n: 4, title: "Knowledge Generation Engine", icon: "⚡", color: "#00e5ff", desc: "The PKM is processed by the Knowledge Generation Engine, which compiles it into human-readable knowledge files and structured skill specifications. This step uses an LLM (via Host AI or External API mode) to produce high-quality prose.", detail: "The LLM only receives the structured PKM — not your raw source code." },
    { n: 5, title: "Universal Knowledge Files", icon: "📄", color: "#34d399", desc: "The output files are generated: PROJECT.md, ARCHITECTURE.md, DEVELOPMENT.md, AGENTS.md, WORKFLOWS.md. These are human-readable markdown files that any AI platform can ingest as context.", detail: "These files are also reviewed and edited by your team." },
    { n: 6, title: "Dynamic Skills", icon: "🎯", color: "#f59e0b", desc: "In addition to universal skills, the engine generates project-specific skills. A React project gets /add-react-page and /create-component. A FastAPI project gets /add-endpoint and /write-schema. These are unique to your stack.", detail: "Dynamic skills are the most powerful output — tailored to your exact project." },
    { n: 7, title: "AI Platform Integration", icon: "🤖", color: "#27c93f", desc: "All generated files are packaged in the native format for each AI platform you use. One analysis run generates .cursorrules, CLAUDE.md, .windsurfrules, AGENTS.md, and config.json entries — all from the same PKM.", detail: "Supports: Cursor, Claude Code, Continue.dev, Windsurf, Codex/AGY" },
  ]

  const FLOWS: Record<string, { label: string; steps: { text: string; highlight?: boolean }[] }> = {
    website: {
      label: "Website Flow",
      steps: [
        { text: "Open agentscaffold.com" },
        { text: "Paste repository path or GitHub URL" },
        { text: "Select target AI platforms" },
        { text: "Choose LLM provider (or use Host AI)" },
        { text: "Click Generate Packages" },
        { text: "Review generated files" },
        { text: "Download ZIP or apply to repo", highlight: true },
      ],
    },
    mcp: {
      label: "MCP Server Flow",
      steps: [
        { text: "Install AgentScaffold CLI" },
        { text: "Configure MCP server" },
        { text: "Connect AI platform (Cursor / Claude)" },
        { text: "Open repository in IDE" },
        { text: "AgentScaffold auto-detects project" },
        { text: "Trigger /generate command" },
        { text: "AI receives live context", highlight: true },
        { text: "Run /update when code changes", highlight: true },
      ],
    },
    plugin: {
      label: "Native Plugin Flow",
      steps: [
        { text: "Install plugin from marketplace" },
        { text: "Open IDE and load project" },
        { text: "Plugin detects repository automatically" },
        { text: "Background analysis begins" },
        { text: "Sidebar panel appears with results" },
        { text: "Click Generate in sidebar" },
        { text: "Rules files written to repository", highlight: true },
        { text: "AI assistant immediately updates", highlight: true },
      ],
    },
  }

  return (
    <div style={{ width: "100%", maxWidth: 900, margin: "0 auto", textAlign: "left" }}>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "40px 0 64px" }}>
        <span className="badge" style={{ display: "inline-block", marginBottom: 16 }}>HOW IT WORKS</span>
        <h2 style={{ fontSize: "clamp(30px,5vw,52px)", margin: "0 0 20px", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
          The Complete<br /><span style={{ color: "#00e5ff" }}>Lifecycle.</span>
        </h2>
        <p style={{ color: "#a9afbd", fontSize: 17, lineHeight: 1.75, maxWidth: 600, margin: "0 auto" }}>
          From raw repository to AI-powered development — every step explained visually.
        </p>
      </section>

      {/* ── PIPELINE ──────────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="PIPELINE" title="The AgentScaffold Operation Lifecycle" sub="A deterministic, reproducible pipeline that turns your repository into AI-ready context." />

        <div style={{ position: "relative" }}>
          {PIPELINE_STAGES.map((stage, i) => (
            <div
              key={i}
              onClick={() => setHighlightedStage(highlightedStage === i ? null : i)}
              style={{ display: "flex", gap: 20, marginBottom: 16, cursor: "pointer" }}
            >
              {/* Left: number + line */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0, width: 52 }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: highlightedStage === i ? stage.color : `${stage.color}20`, border: `2px solid ${stage.color}`, display: "flex", alignItems: "center", justifyContent: "center", color: highlightedStage === i ? "#0b0c10" : stage.color, fontWeight: 700, fontSize: 16, transition: "all 0.2s", flexShrink: 0 }}>
                  {stage.n}
                </div>
                {i < PIPELINE_STAGES.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 20, background: `${stage.color}30`, margin: "4px 0" }} />}
              </div>

              {/* Right: content */}
              <div style={{ flex: 1, background: highlightedStage === i ? `${stage.color}08` : "rgba(255,255,255,0.02)", border: `1px solid ${highlightedStage === i ? stage.color + "50" : "rgba(255,255,255,0.05)"}`, borderRadius: 14, padding: "20px 24px", marginBottom: i < PIPELINE_STAGES.length - 1 ? 0 : 0, transition: "all 0.2s" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 20 }}>{stage.icon}</span>
                  <strong style={{ color: stage.color, fontSize: 15 }}>{stage.title}</strong>
                </div>
                <p style={{ color: "#8a91a0", fontSize: 13, lineHeight: 1.7, margin: "0 0 8px" }}>{stage.desc}</p>
                {highlightedStage === i && (
                  <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 8, padding: "10px 14px", color: "#6b7280", fontSize: 12 }}>
                    📌 {stage.detail}
                  </div>
                )}
                {highlightedStage !== i && <p style={{ color: "#374151", fontSize: 11, margin: 0 }}>Click to expand</p>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── KNOWLEDGE FILES ──────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="KNOWLEDGE FILES" title="Universal Knowledge Files" sub="Every AgentScaffold run generates these files — regardless of your project type or technology stack." />

        <div style={{ background: "rgba(0,229,255,0.04)", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 14, padding: 24, marginBottom: 32 }}>
          <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
            Universal knowledge files are generated for <strong style={{ color: "#00e5ff" }}>every project</strong>, regardless of technology stack. They provide the baseline context every AI assistant needs: what the project is, how it is structured, how it is developed, and what workflows it follows. Click any file to read its full explanation.
          </p>
        </div>

        {KNOWLEDGE_FILES.map((kf, i) => <KnowledgeFileCard key={i} kf={kf} />)}
      </section>

      {/* ── UNIVERSAL SKILLS ─────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="UNIVERSAL SKILLS" title="Always-Generated Agent Skills" sub="These skills are compiled into every AgentScaffold output — they work for any project type." />

        <div style={{ background: "rgba(112,76,255,0.04)", border: "1px solid rgba(112,76,255,0.2)", borderRadius: 14, padding: 24, marginBottom: 32 }}>
          <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
            Universal skills are <strong style={{ color: "#a78bfa" }}>named, structured instruction blocks</strong> written into your knowledge files. When you trigger a skill name in your AI assistant (e.g. type "/implement" in the chat), the AI follows the exact workflow defined for your project — not a generic approximation. Click any skill to see its full specification.
          </p>
        </div>

        {UNIVERSAL_SKILLS.map((skill, i) => <SkillCard key={i} skill={skill} />)}
      </section>

      {/* ── DYNAMIC SKILLS ───────────────────────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="DYNAMIC SKILLS — MOST IMPORTANT" title="Project-Specific Dynamic Skills" sub="The skills shown above are only the beginning. AgentScaffold also generates skills unique to your exact project." />

        <div style={{ background: "rgba(245,158,11,0.06)", border: "2px solid rgba(245,158,11,0.3)", borderRadius: 14, padding: 28, marginBottom: 32 }}>
          <h3 style={{ color: "#f59e0b", margin: "0 0 12px", fontSize: 16 }}>⚠️ This Is AgentScaffold's Most Powerful Capability</h3>
          <p style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.8, margin: 0 }}>
            During repository analysis, AgentScaffold detects the specific patterns, frameworks, and structures in <em>your</em> codebase. It then generates skill specifications that are unique to your project. A React project gets different skills than a FastAPI project. A machine learning pipeline gets different skills than a mobile application. These dynamic skills are what make AgentScaffold's AI output truly project-aware — not just generically helpful.
          </p>
        </div>

        {/* Side-by-side comparison */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 32 }}>
          {[
            {
              stack: "React + Next.js Frontend",
              color: "#00e5ff",
              accent: "rgba(0,229,255,0.06)",
              border: "rgba(0,229,255,0.2)",
              skills: ["/add-page", "/create-component", "/add-api-route", "/update-types", "/add-hook", "/write-story"],
            },
            {
              stack: "FastAPI + SQLAlchemy Backend",
              color: "#34d399",
              accent: "rgba(52,211,153,0.06)",
              border: "rgba(52,211,153,0.2)",
              skills: ["/add-endpoint", "/create-model", "/write-schema", "/add-migration", "/create-service", "/write-test"],
            },
            {
              stack: "Machine Learning Pipeline",
              color: "#f59e0b",
              accent: "rgba(245,158,11,0.06)",
              border: "rgba(245,158,11,0.2)",
              skills: ["/add-experiment", "/create-dataset", "/update-pipeline", "/add-metric", "/write-notebook", "/evaluate-model"],
            },
          ].map((item, i) => (
            <div key={i} style={{ background: item.accent, border: `1px solid ${item.border}`, borderRadius: 14, padding: 20 }}>
              <strong style={{ color: item.color, display: "block", marginBottom: 14, fontSize: 13 }}>{item.stack}</strong>
              {item.skills.map(s => (
                <div key={s} style={{ background: "rgba(255,255,255,0.04)", borderRadius: 6, padding: "6px 10px", marginBottom: 6, fontFamily: "monospace", fontSize: 12, color: "#cbd5e1" }}>{s}</div>
              ))}
              <p style={{ color: "#6b7280", fontSize: 11, margin: "12px 0 0" }}>↑ Auto-generated from your actual code</p>
            </div>
          ))}
        </div>

        <Callout type="tip" label="How Dynamic Skills Are Detected">
          AgentScaffold reads your actual source files to find repeating patterns: service class signatures, route handler structures, model definitions, test file conventions, and migration patterns. Every pattern it finds becomes a skill specification, compiled into AGENTS.md with references to your real file paths and real conventions.
        </Callout>
      </section>



      {/* ── USER JOURNEY FLOWS ───────────────────────────────────────────────── */}
      <section style={{ marginBottom: 60 }}>
        <SectionTitle badge="USER JOURNEYS" title="Three Ways to Use AgentScaffold" sub="The same powerful analysis engine — three different integration paths." />

        <div style={{ display: "flex", gap: 8, marginBottom: 32, justifyContent: "center", flexWrap: "wrap" }}>
          {(["website", "mcp", "plugin"] as const).map(key => (
            <button key={key} onClick={() => setActiveFlow(key)} style={{ padding: "10px 24px", border: `1px solid ${activeFlow === key ? "#00e5ff" : "rgba(255,255,255,0.1)"}`, borderRadius: 30, background: activeFlow === key ? "rgba(0,229,255,0.1)" : "transparent", color: activeFlow === key ? "#00e5ff" : "#8a91a0", cursor: "pointer", fontSize: 14, fontWeight: activeFlow === key ? 700 : 400, transition: "all 0.2s" }}>
              {FLOWS[key].label}
            </button>
          ))}
        </div>

        <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {FLOWS[activeFlow].steps.map((step, i) => (
              <div key={i} style={{ display: "flex", gap: 16 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: step.highlight ? "rgba(39,201,63,0.15)" : "rgba(0,229,255,0.1)", border: `2px solid ${step.highlight ? "#27c93f" : "rgba(0,229,255,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", color: step.highlight ? "#27c93f" : "#00e5ff", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                    {i + 1}
                  </div>
                  {i < FLOWS[activeFlow].steps.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 20, background: step.highlight ? "rgba(39,201,63,0.2)" : "rgba(0,229,255,0.15)", margin: "4px 0" }} />}
                </div>
                <div style={{ paddingBottom: i < FLOWS[activeFlow].steps.length - 1 ? 16 : 0 }}>
                  <p style={{ color: step.highlight ? "#fff" : "#cbd5e1", margin: "6px 0", fontSize: 14, fontWeight: step.highlight ? 700 : 400 }}>
                    {step.highlight && "✦ "}{step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  )
}
