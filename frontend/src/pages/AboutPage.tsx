import React from "react"

// ─── Shared micro-components ────────────────────────────────────────────────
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

export const AboutPage: React.FC = () => {
  return (
    <div style={{ width: "100%", maxWidth: 860, margin: "0 auto", textAlign: "left" }}>

      {/* Hero */}
      <section style={{ textAlign: "center", padding: "40px 0 64px" }}>
        <span className="badge" style={{ display: "inline-block", marginBottom: 16 }}>THE STORY</span>
        <h2 style={{ fontSize: "clamp(30px,5vw,52px)", margin: "0 0 20px", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
          Why AgentScaffold<br /><span style={{ color: "#a797ff" }}>exists.</span>
        </h2>
        <p style={{ color: "#a9afbd", fontSize: 17, lineHeight: 1.75, maxWidth: 640, margin: "0 auto" }}>
          Not a product pitch. A honest explanation of the problem that every developer using AI coding assistants faces — and how AgentScaffold was designed to solve it permanently.
        </p>
      </section>

      {/* ── Chapter 1: The Promise vs. The Reality ─────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="CHAPTER 1" title="The Promise vs. The Reality" sub="AI coding assistants promised to understand your code. They don't — not really." />

        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 20, fontSize: 15 }}>
          When Cursor, Claude Code, GitHub Copilot, and similar tools launched, the promise was clear: AI will understand your codebase and help you write better code, faster. Millions of developers adopted them eagerly.
        </p>
        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 20, fontSize: 15 }}>
          The experience in practice is different. Ask your AI assistant to add a new API endpoint "following your existing pattern" and it writes generic boilerplate. Ask it to fix a bug in a service layer and it rewrites imports incorrectly. Ask it to add a test and it ignores your testing conventions entirely.
        </p>
        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 24, fontSize: 15 }}>
          This is not a flaw in the AI models themselves. Claude, GPT-4, and Gemini are extraordinarily capable. The problem is that <strong style={{ color: "#fff" }}>they are working without context</strong>. They do not know your project. They know software in general — but not <em>your</em> software specifically.
        </p>

        <Callout type="warning" label="The Core Problem">
          Every AI coding assistant starts each session knowing nothing about your specific project. It has no memory of your architecture decisions, your naming conventions, your team's coding standards, or your project's history. It must infer everything from whatever it can see in the current editor tab.
        </Callout>
      </section>

      {/* ── Chapter 2: The Context Window ──────────────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="CHAPTER 2" title="The Context Window Problem" sub="Why AI assistants can't simply read your entire codebase." />

        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 20, fontSize: 15 }}>
          AI language models process text through a "context window" — a fixed amount of text they can hold in active memory during a conversation. Modern models have large context windows (128K–2M tokens), but loading an entire codebase would still be computationally expensive and practically counterproductive.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, margin: "28px 0" }}>
          {[
            { label: "Small project (10K lines)", tokens: "~150,000 tokens", cost: "~$0.15 per session", note: "Feasible but wasteful" },
            { label: "Medium project (50K lines)", tokens: "~750,000 tokens", cost: "~$0.75 per session", note: "Expensive, slow" },
            { label: "Large project (200K lines)", tokens: "~3,000,000 tokens", cost: "~$3.00 per session", note: "Often exceeds limits" },
            { label: "Enterprise (1M+ lines)", tokens: "~15,000,000 tokens", cost: "~$15+ per session", note: "Completely infeasible" },
          ].map((item, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12, padding: 20 }}>
              <strong style={{ color: "#fff", display: "block", marginBottom: 8, fontSize: 13 }}>{item.label}</strong>
              <div style={{ color: "#a797ff", fontFamily: "monospace", fontSize: 12, marginBottom: 4 }}>{item.tokens}</div>
              <div style={{ color: "#ff5f56", fontSize: 12, marginBottom: 8 }}>{item.cost}</div>
              <div style={{ color: "#6b7280", fontSize: 11 }}>{item.note}</div>
            </div>
          ))}
        </div>

        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 20, fontSize: 15 }}>
          So instead of reading everything, AI IDEs use a different strategy: they read only the files currently open, plus whatever code snippets their semantic search engine retrieves in response to each query. This is significantly cheaper — but it means the AI only ever sees a narrow, incomplete slice of your codebase.
        </p>

        <Callout type="note" label="What The AI Actually Sees">
          When you ask your AI assistant to "add a feature following the existing pattern", it searches for relevant code snippets using vector embeddings. It might find 3–5 relevant files. The rest of your codebase — where your actual architecture decisions, base classes, error handling patterns, and conventions live — is invisible to it.
        </Callout>
      </section>

      {/* ── Chapter 3: Why Prompts Aren't Enough ───────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="CHAPTER 3" title="Why Prompt Engineering Is Not Enough" sub="Developers have tried to solve the context problem with better prompts. It doesn't scale." />

        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 20, fontSize: 15 }}>
          The natural response when AI quality degrades is to write better, more detailed prompts. Teams have spent enormous effort crafting:
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, margin: "20px 0 28px" }}>
          {["System prompts describing the project", "Memory files with coding conventions", "README summaries for the AI", "Custom instructions files", ".cursorrules entries", "CLAUDE.md knowledge files"].map((item, i) => (
            <div key={i} style={{ background: "rgba(255,107,53,0.06)", border: "1px solid rgba(255,107,53,0.15)", borderRadius: 8, padding: "12px 14px", color: "#ff6b35", fontSize: 12 }}>
              {item}
            </div>
          ))}
        </div>

        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 20, fontSize: 15 }}>
          These approaches all fail for the same structural reasons:
        </p>

        {[
          { title: "Staleness", icon: "⏰", desc: "Manual context files are written once and forgotten. The codebase evolves daily. A month after writing your system prompt, it describes a project that no longer exists. The AI follows outdated conventions." },
          { title: "Token Degradation", icon: "📉", desc: "Even perfect context loses effectiveness when placed far from the current generation point. Research shows LLMs pay less attention to text at the beginning of long contexts. Your carefully written instructions become background noise." },
          { title: "IDE Fragmentation", icon: "🔀", desc: "Cursor reads .cursorrules. Claude Code reads CLAUDE.md. Continue.dev reads config.json. Windsurf reads .windsurfrules. A team using multiple tools must maintain four separate context files manually, in different formats, forever." },
          { title: "Incomplete Coverage", icon: "🕳️", desc: "Humans are bad at predicting what the AI will need to know. Manual context files cover obvious things but miss the implicit patterns — the subtle conventions that exist in code but are never documented." },
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", gap: 16, marginBottom: 20, padding: "20px 24px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 12 }}>
            <div style={{ fontSize: 24, flexShrink: 0 }}>{item.icon}</div>
            <div>
              <strong style={{ color: "#fff", display: "block", marginBottom: 6, fontSize: 15 }}>{item.title}</strong>
              <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.7, margin: 0 }}>{item.desc}</p>
            </div>
          </div>
        ))}

        <Callout type="tip" label="The Key Insight">
          The problem is not that developers write bad prompts. The problem is that <strong>human-maintained context does not scale</strong>. It requires constant manual effort, degrades over time, and can never fully capture the implicit patterns that live in code.
        </Callout>
      </section>

      {/* ── Chapter 4: What Repository Intelligence Means ──────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="CHAPTER 4" title="What Repository Intelligence Means" sub="Understanding a codebase the same way an experienced engineer would." />

        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 20, fontSize: 15 }}>
          "Repository Intelligence" is the ability to understand a codebase at the architectural level — not just read its files, but understand how it is structured, what patterns it follows, what conventions it enforces, and how its components relate to each other.
        </p>
        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 28, fontSize: 15 }}>
          An experienced engineer joining a team spends their first weeks reading code, asking questions, and building a mental model of the project. They learn: where things live, how things connect, what the unwritten rules are. This mental model is what makes them effective — not just their programming knowledge.
        </p>

        <div style={{ background: "rgba(0,229,255,0.04)", border: "1px solid rgba(0,229,255,0.15)", borderRadius: 14, padding: 28, marginBottom: 28 }}>
          <h3 style={{ color: "#00e5ff", margin: "0 0 16px", fontSize: 16 }}>What a Repository Intelligence Engine reads:</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              ["📦 Package manifests", "Tech stack, versions, dependency graph"],
              ["⚙️ Configuration files", "ESLint, TypeScript, linter, build config"],
              ["📁 Directory structure", "Module layout, feature organization"],
              ["🗄️ Migration files", "Database schema, entities, relationships"],
              ["🧪 Test suites", "Testing patterns, coverage conventions"],
              ["🔁 CI/CD pipelines", "Deployment stages, environment config"],
              ["📝 Existing docs", "README, ADRs, architecture notes"],
              ["🔒 Security configs", "Auth patterns, permission structures"],
            ].map(([icon_label, desc], i) => (
              <div key={i} style={{ display: "flex", gap: 10, padding: "10px 14px", background: "rgba(255,255,255,0.02)", borderRadius: 8 }}>
                <span style={{ color: "#00e5ff", fontSize: 13, minWidth: 140 }}>{icon_label}</span>
                <span style={{ color: "#6b7280", fontSize: 12 }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ color: "#8a91a0", lineHeight: 1.85, fontSize: 15 }}>
          From these structural signals — which are far more compact than raw source code — a Repository Intelligence Engine can build a comprehensive, accurate understanding of your project without reading every line.
        </p>
      </section>

      {/* ── Chapter 5: How AgentScaffold Solves It ─────────────────────────── */}
      <section style={{ marginBottom: 80 }}>
        <SectionTitle badge="CHAPTER 5" title="How AgentScaffold Solves It" sub="Automating repository intelligence, permanently." />

        <p style={{ color: "#8a91a0", lineHeight: 1.85, marginBottom: 28, fontSize: 15 }}>
          AgentScaffold is a Repository Intelligence Engine. It sits between your codebase and every AI assistant you use. Instead of asking you to write and maintain context files manually, it reads your repository, understands it, and compiles that understanding into the exact format each AI platform needs.
        </p>

        {/* Pipeline diagram */}
        <div style={{ background: "#0b0c10", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 32, marginBottom: 28, textAlign: "center" }}>
          <p style={{ color: "#4b5563", margin: "0 0 20px", textTransform: "uppercase" as const, letterSpacing: "0.08em", fontSize: 11 }}>THE AGENTSCAFFOLD PIPELINE</p>
          {[
            { label: "Your Repository", color: "#6b7280", bg: "rgba(255,255,255,0.03)", icon: "📁" },
            { label: "Repository Intelligence Engine (RIE)", color: "#704cff", bg: "rgba(112,76,255,0.1)", icon: "⚙️" },
            { label: "Project Knowledge Model (PKM)", color: "#a78bfa", bg: "rgba(167,139,250,0.1)", icon: "🧠" },
            { label: "Universal Knowledge Files + Dynamic Skills", color: "#00e5ff", bg: "rgba(0,229,255,0.08)", icon: "📄" },
            { label: "Every AI Platform You Use", color: "#27c93f", bg: "rgba(39,201,63,0.08)", icon: "🤖" },
          ].map((node, i) => (
            <div key={i}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "12px 24px", background: node.bg, border: `1px solid ${node.color}40`, borderRadius: 10, color: node.color, fontFamily: "monospace", fontSize: 13 }}>
                <span>{node.icon}</span> {node.label}
              </div>
              {i < 4 && <div style={{ color: "#374151", fontSize: 20, margin: "8px 0" }}>↓</div>}
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 28 }}>
          {[
            { before: "Written manually by developers", after: "Generated automatically from source code" },
            { before: "Becomes stale within days", after: "Regenerated whenever architecture changes" },
            { before: "One IDE format at a time", after: "All IDE formats from a single run" },
            { before: "Misses implicit patterns", after: "Detects patterns from actual code structure" },
          ].map((item, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 10, overflow: "hidden" }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", gap: 8 }}>
                <span style={{ color: "#ff5f56" }}>✗</span>
                <span style={{ color: "#6b7280", fontSize: 12 }}>{item.before}</span>
              </div>
              <div style={{ padding: "12px 16px", display: "flex", gap: 8 }}>
                <span style={{ color: "#27c93f" }}>✓</span>
                <span style={{ color: "#cbd5e1", fontSize: 12 }}>{item.after}</span>
              </div>
            </div>
          ))}
        </div>

        <Callout type="tip" label="The Result">
          After running AgentScaffold against your repository, every AI assistant you use — whether Cursor, Claude Code, Continue.dev, or Windsurf — has a complete, accurate, up-to-date understanding of your project. The AI knows your architecture, your conventions, your patterns, and your rules. It stops guessing. It starts knowing.
        </Callout>
      </section>

      {/* ── Chapter 6: Design Principles ───────────────────────────────────── */}
      <section style={{ marginBottom: 60 }}>
        <SectionTitle badge="DESIGN PRINCIPLES" title="How AgentScaffold Was Designed" sub="The philosophy behind every decision." />
        {[
          { icon: "🔒", title: "Privacy first — always local", desc: "Repository analysis runs entirely on your machine. No source code is ever uploaded. Only the compiled Project Knowledge Model (structured metadata) is optionally sent to an LLM during generation — equivalent to a well-written README." },
          { icon: "⚡", title: "Zero-maintenance context", desc: "Context files generated by AgentScaffold are meant to be regenerated, not maintained. When your codebase changes, run AgentScaffold again. The output is always fresh, always accurate." },
          { icon: "🌐", title: "Platform-agnostic output", desc: "AgentScaffold is not tied to any single AI platform. One analysis run generates files for every AI assistant your team uses. No vendor lock-in." },
          { icon: "📚", title: "Education over configuration", desc: "Generated files are human-readable markdown and JSON — not opaque binary formats. Every developer on your team can read, review, and understand what AgentScaffold generated and why." },
          { icon: "🔄", title: "Designed for change", desc: "Software evolves constantly. AgentScaffold is built for regeneration, not one-time setup. The /update skill exists specifically to keep context synchronized with a living codebase." },
        ].map((p, i) => (
          <div key={i} style={{ display: "flex", gap: 20, padding: "24px 28px", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 14, marginBottom: 14 }}>
            <div style={{ fontSize: 28, flexShrink: 0 }}>{p.icon}</div>
            <div>
              <strong style={{ color: "#fff", display: "block", marginBottom: 8, fontSize: 15 }}>{p.title}</strong>
              <p style={{ color: "#8a91a0", fontSize: 14, lineHeight: 1.75, margin: 0 }}>{p.desc}</p>
            </div>
          </div>
        ))}
      </section>

    </div>
  )
}
