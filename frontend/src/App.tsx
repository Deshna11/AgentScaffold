import { useState } from "react"
import "./App.css"
import { AboutPage } from "./pages/AboutPage"
import { HowItWorksPage } from "./pages/HowItWorksPage"
import { McpPage } from "./pages/McpPage"
import { PluginsPage } from "./pages/PluginsPage"

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"

interface EstimateData {
  repository_name: string
  files_count: number
  source_code_size_mb: string
  tech_stack: string[]
  selected_model: string
  selected_platforms: string[]
  estimated_mandatory_sections: number
  estimated_domain_sections: number
  estimated_total_sections: number
  estimated_time_seconds: number
  estimated_input_tokens: number
  estimated_output_tokens: number
  estimated_total_tokens: number
  large_repo_warning?: string
}

interface PlatformPackage {
  platform_name: string
  file_count: number
  files: string[]
  file_contents?: Record<string, string>
}

const DEFAULT_MODELS: Record<string, string> = {
  gemini: "gemini-2.5-flash",
  openai: "gpt-4o-mini",
  anthropic: "claude-3-5-sonnet-20241022",
  local: "llama3",
}

const AVAILABLE_PLATFORMS = [
  { id: "codex", name: "Codex / AGY", desc: "AGENTS.md & .agentscaffold/" },
  { id: "claude", name: "Claude Code", desc: "CLAUDE.md & .claude/skills/" },
  { id: "cursor", name: "Cursor", desc: ".cursorrules & .cursor/rules/*.mdc" },
  { id: "continue", name: "Continue.dev", desc: ".continue/config.json & prompts" },
  { id: "windsurf", name: "Windsurf", desc: ".windsurfrules & .windsurf/rules/" },
]

function App() {
  const [repositoryUrl, setRepositoryUrl] = useState("")
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false)
  const [estimating, setEstimating] = useState(false)

  const [llmProvider, setLlmProvider] = useState("gemini")
  const [llmApiKey, setLlmApiKey] = useState("")
  const [llmApiBase, setLlmApiBase] = useState("")
  const [modelName, setModelName] = useState("gemini-2.5-flash")

  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([
    "codex", "claude", "cursor", "continue", "windsurf"
  ])

  const [estimate, setEstimate] = useState<EstimateData | null>(null)
  const [packages, setPackages] = useState<Record<string, PlatformPackage>>({})
  const [allGeneratedFiles, setAllGeneratedFiles] = useState<string[]>([])
  const [workspacePath, setWorkspacePath] = useState("")
  const [activePlatformTab, setActivePlatformTab] = useState<string>("codex")
  const [isApplied, setIsApplied] = useState(false)
  const [showGuideModal, setShowGuideModal] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)
  const [currentView, setCurrentView] = useState<"home" | "mcp" | "plugins" | "about" | "how-it-works">("home")

  const navigateToView = (view: "home" | "mcp" | "plugins" | "about" | "how-it-works") => {
    setCurrentView(view)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleGenerateClick = () => {
    setCurrentView("home")
    setTimeout(() => {
      scrollToSection("generator-section")
    }, 100)
  }

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  const togglePlatform = (id: string) => {
    if (selectedPlatforms.includes(id)) {
      if (selectedPlatforms.length === 1) return
      setSelectedPlatforms(selectedPlatforms.filter((p) => p !== id))
    } else {
      setSelectedPlatforms([...selectedPlatforms, id])
    }
  }

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index)
  }

  const handleProviderChange = (provider: string) => {
    setLlmProvider(provider)
    setModelName(DEFAULT_MODELS[provider] || "")
  }

  const getEstimate = async () => {
    if (!repositoryUrl) return
    setEstimating(true)
    setStatus("Calculating pre-generation estimate...")
    try {
      const isGitHub = repositoryUrl.startsWith("http://") || repositoryUrl.startsWith("https://")
      const requestBody = isGitHub
        ? { repository_url: repositoryUrl, llm_provider: llmProvider, selected_platforms: selectedPlatforms, model: modelName || undefined }
        : { repository_path: repositoryUrl, llm_provider: llmProvider, selected_platforms: selectedPlatforms, model: modelName || undefined }

      const response = await fetch(`${API_BASE_URL}/estimate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || "Estimation failed")

      setEstimate(data.estimate)
      setStatus("Estimate ready. Review specifications below.")
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Estimation failed")
    } finally {
      setEstimating(false)
    }
  }

  const generateAgent = async () => {
    setLoading(true)
    setStatus("Analyzing repository once & generating universal agent packages...")
    setPackages({})
    setAllGeneratedFiles([])
    setIsApplied(false)
    try {
      const isGitHub = repositoryUrl.startsWith("http://") || repositoryUrl.startsWith("https://")
      const requestBody = isGitHub
        ? {
            repository_url: repositoryUrl,
            llm_provider: llmProvider,
            llm_api_key: llmApiKey || undefined,
            llm_api_base: llmApiBase || undefined,
            target_platforms: selectedPlatforms,
            model: modelName || undefined
          }
        : {
            repository_path: repositoryUrl,
            llm_provider: llmProvider,
            llm_api_key: llmApiKey || undefined,
            llm_api_base: llmApiBase || undefined,
            target_platforms: selectedPlatforms,
            model: modelName || undefined
          }

      const response = await fetch(`${API_BASE_URL}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || "Generation failed")

      setStatus(`Packages generated successfully for ${data.project_name}!`)
      setPackages(data.packages || {})
      setAllGeneratedFiles(data.generation_result?.generated_files || [])
      setWorkspacePath(data.workspace_path)
      if (selectedPlatforms.length > 0) {
        setActivePlatformTab(selectedPlatforms[0])
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Generation failed")
    } finally {
      setLoading(false)
    }
  }

  const applyToRepository = async () => {
    setLoading(true)
    setStatus("Applying generated agent packages to repository...")
    try {
      const response = await fetch(`${API_BASE_URL}/write`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repository_path: workspacePath }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || "Failed to apply package")

      setIsApplied(true)
      setStatus(`Successfully applied packages! Committed to branch: ${data.branch}`)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to apply package")
    } finally {
      setLoading(false)
    }
  }

  const downloadPackage = async () => {
    setLoading(true)
    setStatus("Preparing package ZIP for download...")
    try {
      const response = await fetch(`${API_BASE_URL}/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repository_path: workspacePath }),
      })
      if (!response.ok) throw new Error("Download failed")

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `agent-packages.zip`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      setStatus("Agent packages downloaded successfully!")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Download failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <header className="sticky-nav">
        <div className="nav-container">
          <div className="nav-logo" onClick={() => navigateToView("home")}>
            🏗️ <span>AgentScaffold</span>
          </div>
          <nav className="nav-links">
            <button className={currentView === "home" ? "active-link" : ""} onClick={() => navigateToView("home")}>Home</button>
            <button className={currentView === "mcp" ? "active-link" : ""} onClick={() => navigateToView("mcp")}>MCP Server</button>
            <button className={currentView === "plugins" ? "active-link" : ""} onClick={() => navigateToView("plugins")}>Plugins</button>
            <button className={currentView === "about" ? "active-link" : ""} onClick={() => navigateToView("about")}>About AgentScaffold</button>
            <button className={currentView === "how-it-works" ? "active-link" : ""} onClick={() => navigateToView("how-it-works")}>How It Works</button>
          </nav>
          <button className="nav-cta" onClick={handleGenerateClick}>
            Generate Package
          </button>
        </div>
      </header>

      {/* Main Home Page */}
      {currentView === "home" && (
        <>
          {/* Hero Section */}
          <section className="hero">
            <p className="eyebrow">THE REPOSITORY INTELLIGENCE LAYER FOR AI DEVELOPMENT</p>
            <h1>
              The native AI repository intelligence platform
              <span> that works wherever you build software.</span>
            </h1>
            <p className="description">
              AgentScaffold integrates directly into Claude Code, Cursor, Windsurf, Continue, and Codex through native platform-specific plugins, parsing codebases locally to supply unified context packages.
            </p>

            <div className="hero-ctas" style={{ flexDirection: 'column', alignItems: 'center', gap: 24, marginTop: 48 }}>
              <p style={{ color: '#8a91a0', fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.12em', margin: 0 }}>Choose how you want to use AgentScaffold</p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 860, width: '100%' }}>
                {[
                  {
                    icon: '🌐',
                    title: 'Use via Website',
                    color: '#00e5ff',
                    accent: 'rgba(0,229,255,0.05)',
                    border: 'rgba(0,229,255,0.2)',
                    desc: 'Use AgentScaffold directly from your browser. No installation required. Perfect for getting started immediately.',
                    cta: 'Start Here',
                    action: () => scrollToSection('generator-section'),
                  },
                  {
                    icon: '🔌',
                    title: 'Use via MCP Server',
                    color: '#a78bfa',
                    accent: 'rgba(167,139,250,0.05)',
                    border: 'rgba(167,139,250,0.2)',
                    desc: 'Connect AgentScaffold to your AI coding assistant using MCP. Ideal for developers who want live repository intelligence inside their IDE.',
                    cta: 'Learn More',
                    action: () => navigateToView('mcp'),
                  },
                  {
                    icon: '🧩',
                    title: 'Use via Native Plugins',
                    color: '#34d399',
                    accent: 'rgba(52,211,153,0.05)',
                    border: 'rgba(52,211,153,0.2)',
                    desc: 'Install AgentScaffold directly into Cursor, Claude Code, Windsurf, Continue.dev, or Codex for a seamless native IDE experience.',
                    cta: 'View Plugins',
                    action: () => navigateToView('plugins'),
                  },
                ].map((opt, i) => (
                  <div
                    key={i}
                    onClick={opt.action}
                    style={{ background: opt.accent, border: `1px solid ${opt.border}`, borderRadius: 16, padding: '24px 22px', cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', gap: 10 }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-3px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 12px 32px ${opt.border}`; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none'; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'; }}
                  >
                    <div style={{ fontSize: 32 }}>{opt.icon}</div>
                    <strong style={{ color: opt.color, fontSize: 15, display: 'block' }}>{opt.title}</strong>
                    <p style={{ color: '#8a91a0', fontSize: 13, lineHeight: 1.65, margin: 0, flex: 1 }}>{opt.desc}</p>
                    <div style={{ color: opt.color, fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                      {opt.cta} <span>→</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Flow Diagram */}
            <div className="flow-diagram-container">
              <div className="flow-node repository">
                <span className="node-icon">📁</span>
                <span className="node-title">Your Repository</span>
              </div>
              <div className="flow-arrow">➔</div>
              <div className="flow-node engine">
                <span className="node-icon">⚙️</span>
                <span className="node-title">Repository Intelligence Engine</span>
              </div>
              <div className="flow-arrow">➔</div>
              <div className="flow-node knowledge">
                <span className="node-icon">🧠</span>
                <span className="node-title">Project Knowledge Model</span>
              </div>
              <div className="flow-arrow">➔</div>
              <div className="flow-destinations">
                <div className="dest-pill">Cursor</div>
                <div className="dest-pill">Claude</div>
                <div className="dest-pill">Codex</div>
                <div className="dest-pill">Continue</div>
                <div className="dest-pill">Windsurf</div>
              </div>
            </div>
          </section>

          {/* What Does AgentScaffold Generate? */}
          <section className="section-block alt-bg">
            <div className="section-header">
              <span className="badge">WHAT IT GENERATES</span>
              <h2>Universal Knowledge Files</h2>
              <p className="section-sub">Every time AgentScaffold runs, it produces these files — regardless of your tech stack. Click any file to learn what it does.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, maxWidth: 960, margin: '0 auto 40px', textAlign: 'left' }}>
              {[
                { file: 'AGENTS.md', icon: '🤖', color: '#34d399', bg: 'rgba(52,211,153,0.05)', border: 'rgba(52,211,153,0.2)', desc: 'Primary AI routing entrypoint and master skill registry.' },
                { file: 'PROJECT.md', icon: '📋', color: '#00e5ff', bg: 'rgba(0,229,255,0.05)', border: 'rgba(0,229,255,0.2)', desc: 'Master reference — project purpose, stack overview, and key context.' },
                { file: 'BUSINESS_OVERVIEW.md', icon: '🏢', color: '#60a5fa', bg: 'rgba(96,165,250,0.05)', border: 'rgba(96,165,250,0.2)', desc: 'High-level business goals, product context, and target personas.' },
                { file: 'BUSINESS_DOMAIN_CONTEXT.md', icon: '📖', color: '#818cf8', bg: 'rgba(129,140,248,0.05)', border: 'rgba(129,140,248,0.2)', desc: 'Terminology dictionary, domain model definitions, and acronyms.' },
                { file: 'ARCHITECTURE.md', icon: '🏗️', color: '#704cff', bg: 'rgba(112,76,255,0.05)', border: 'rgba(112,76,255,0.2)', desc: 'System design, module boundaries, and component relationships.' },
                { file: 'ENGINEERING.md', icon: '🛠️', color: '#38bdf8', bg: 'rgba(56,189,248,0.05)', border: 'rgba(56,189,248,0.2)', desc: 'Build, run, test, and environment setup guidelines.' },
                { file: 'DEVELOPMENT.md', icon: '⚙️', color: '#a78bfa', bg: 'rgba(167,139,250,0.05)', border: 'rgba(167,139,250,0.2)', desc: 'Coding standards, naming conventions, and style rules.' },
                { file: 'PLANS.md', icon: '🗺️', color: '#f472b6', bg: 'rgba(244,114,182,0.05)', border: 'rgba(244,114,182,0.2)', desc: 'Roadmap milestones, feature backlog, and active tasks.' },
                { file: 'SOUL.md', icon: '✨', color: '#fb7185', bg: 'rgba(251,113,133,0.05)', border: 'rgba(251,113,133,0.2)', desc: 'Agent soul, core rules of engagement, and safety limits.' },
                { file: 'WORKFLOWS.md', icon: '🔄', color: '#f59e0b', bg: 'rgba(245,158,11,0.05)', border: 'rgba(245,158,11,0.2)', desc: 'Development workflows, CI/CD pipelines, and data flows.' },
              ].map((kf, i) => (
                <div key={i} onClick={() => navigateToView('how-it-works')} style={{ background: kf.bg, border: `1px solid ${kf.border}`, borderRadius: 14, padding: '16px 18px', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)' }} onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 20 }}>{kf.icon}</span>
                    <code style={{ color: kf.color, fontSize: 12, fontWeight: 700 }}>{kf.file}</code>
                  </div>
                  <p style={{ color: '#8a91a0', fontSize: 12, lineHeight: 1.5, margin: 0 }}>{kf.desc}</p>
                </div>
              ))}
            </div>
            <div style={{ textAlign: 'center' }}>
              <button onClick={() => navigateToView('how-it-works')} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, color: '#8a91a0', padding: '10px 24px', cursor: 'pointer', fontSize: 13 }}>See full documentation for each file →</button>
            </div>
          </section>

          {/* Universal + Dynamic Skills Teaser */}
          <section className="section-block">
            <div className="section-header">
              <span className="badge">AGENT SKILLS</span>
              <h2>Always Generated. Always Project-Aware.</h2>
              <p className="section-sub">Every AgentScaffold output includes universal skills that work for any project, plus dynamic skills compiled specifically from your codebase.</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 860, margin: '0 auto 40px', textAlign: 'left' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 14, padding: 24 }}>
                <strong style={{ color: '#fff', display: 'block', marginBottom: 12, fontSize: 15 }}>10 Universal Skills</strong>
                <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.7, marginBottom: 16 }}>Included in every project. Core workflows for any codebase.</p>
                {['/donna', '/implement', '/intent', '/investigate', '/project-analysis', '/validate', '/review', '/skill-design', '/update', '/diagnose'].map(s => (
                  <div key={s} style={{ fontFamily: 'monospace', color: '#00e5ff', fontSize: 12, padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>{s}</div>
                ))}
              </div>
              <div style={{ background: 'rgba(245,158,11,0.04)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 14, padding: 24 }}>
                <strong style={{ color: '#f59e0b', display: 'block', marginBottom: 12, fontSize: 15 }}>Dynamic Skills — Unique to Your Project</strong>
                <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.7, marginBottom: 16 }}>AgentScaffold detects your stack and generates project-specific skills automatically.</p>
                {[
                  { stack: 'React project', skill: '/add-react-page, /create-component' },
                  { stack: 'FastAPI project', skill: '/add-endpoint, /write-schema' },
                  { stack: 'ML pipeline', skill: '/add-experiment, /evaluate-model' },
                  { stack: 'Prisma ORM', skill: '/create-migration, /update-schema' },
                ].map((item, i) => (
                  <div key={i} style={{ marginBottom: 8 }}>
                    <span style={{ color: '#f59e0b', fontSize: 11, display: 'block' }}>{item.stack}</span>
                    <span style={{ color: '#8a91a0', fontFamily: 'monospace', fontSize: 11 }}>{item.skill}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <button onClick={() => navigateToView('how-it-works')} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, color: '#8a91a0', padding: '10px 24px', cursor: 'pointer', fontSize: 13 }}>Learn how skills work →</button>
            </div>
          </section>

          {/* Generator Section */}
          <section id="generator-section" className="generator-section section-block">
            <div className="section-header">
              <span className="badge">GENERATOR PANEL</span>
              <h2>Build Your Universal Agent Package</h2>
              <p className="section-sub">Paste your workspace repository location and choose targets to generate config rules.</p>
            </div>

            <div className="generator">
              <input
                type="text"
                placeholder="Repository path (e.g. C:\Plugin\Bikesharing) or GitHub URL"
                value={repositoryUrl}
                onChange={(event) => setRepositoryUrl(event.target.value)}
              />
              <button onClick={getEstimate} disabled={estimating || loading || !repositoryUrl}>
                {estimating ? "Estimating..." : "Estimate"}
              </button>
              <button onClick={generateAgent} disabled={loading || !repositoryUrl} className="primary-action">
                {loading ? "Generating..." : "Generate Packages"}
              </button>
            </div>

            <div className="platform-selection-card">
              <p className="panel-label">TARGET AI AGENT PLATFORMS</p>
              <div className="platform-grid">
                {AVAILABLE_PLATFORMS.map((plat) => {
                  const isChecked = selectedPlatforms.includes(plat.id)
                  return (
                    <div
                      key={plat.id}
                      className={`platform-checkbox-tile ${isChecked ? "checked" : ""}`}
                      onClick={() => togglePlatform(plat.id)}
                    >
                      <input type="checkbox" checked={isChecked} onChange={() => {}} />
                      <div>
                        <span className="platform-title">{plat.name}</span>
                        <span className="platform-desc">{plat.desc}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="llm-config-panel">
              <div className="llm-config-group">
                <label htmlFor="llm-provider">LLM PROVIDER</label>
                <select id="llm-provider" value={llmProvider} onChange={(e) => handleProviderChange(e.target.value)}>
                  <option value="gemini">Gemini</option>
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="local">Local (Ollama)</option>
                </select>
              </div>
              <div className="llm-config-group">
                <label htmlFor="llm-key">API KEY</label>
                <input
                  id="llm-key"
                  type="password"
                  placeholder="Leave blank to use server key"
                  value={llmApiKey}
                  onChange={(e) => setLlmApiKey(e.target.value)}
                />
              </div>
              <div className="llm-config-group">
                <label htmlFor="llm-model">MODEL NAME</label>
                <input
                  id="llm-model"
                  type="text"
                  placeholder="e.g. gemini-2.5-pro, gpt-4o"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                />
              </div>
              {(llmProvider === "local" || llmProvider === "openai") && (
                <div className="llm-config-group">
                  <label htmlFor="llm-base">API BASE ENDPOINT</label>
                  <input
                    id="llm-base"
                    type="text"
                    placeholder={llmProvider === "local" ? "http://localhost:11434/v1" : "https://api.openai.com/v1"}
                    value={llmApiBase}
                    onChange={(e) => setLlmApiBase(e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* PRE-GENERATION ESTIMATE */}
            {estimate && (
              <div className="estimate-card">
                <div className="estimate-header">
                  <h3>⚡ Pre-Generation Package Estimate</h3>
                  <span className="badge">{estimate.selected_model}</span>
                </div>
                <div className="estimate-stats">
                  <div className="stat-box">
                    <span className="stat-value">{estimate.files_count}</span>
                    <span className="stat-label">Source Files</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">{estimate.source_code_size_mb}</span>
                    <span className="stat-label">Code Base Size</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">{estimate.estimated_total_sections}</span>
                    <span className="stat-label">Knowledge Sections</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-value">~{estimate.estimated_time_seconds}s</span>
                    <span className="stat-label">Est. Duration</span>
                  </div>
                </div>
              </div>
            )}

            {status && <p className="status">{status}</p>}

            {/* RESULTS PREVIEW */}
            {Object.keys(packages).length > 0 && (
              <div className="plugin-preview">
                <div className="preview-header">
                  <div>
                    <p className="preview-eyebrow">UNIVERSAL AGENT PACKAGES READY</p>
                    <h2>{allGeneratedFiles.length} files generated across {Object.keys(packages).length} platforms</h2>
                  </div>
                  <div className="action-buttons-group" style={{ display: "flex", gap: "10px" }}>
                    <button className="download-button" onClick={downloadPackage} disabled={loading || !workspacePath}>
                      📦 Download Package (.zip)
                    </button>
                    <button className="apply-button" onClick={applyToRepository} disabled={loading || !workspacePath}>
                      Apply All Packages to Repository
                    </button>
                  </div>
                </div>

                <div className="ux-checklist">
                  <div className="checklist-item done"><span className="chk-status">✅</span><span className="chk-text">Project analyzed</span></div>
                  <div className="checklist-item done"><span className="chk-status">✅</span><span className="chk-text">Files generated</span></div>
                  <div className="checklist-item done"><span className="chk-status">✅</span><span className="chk-text">Ready to review</span></div>
                  <div className={`checklist-item ${isApplied ? 'done' : 'pending'}`}>
                    <span className="chk-status">{isApplied ? '✅' : '⬜'}</span>
                    <span className="chk-text">{isApplied ? 'Applied to repository' : 'Apply to repository'}</span>
                  </div>
                </div>

                {isApplied && (
                  <div className="ux-success-box">
                    <p className="success-icon">🎉</p>
                    <div className="success-body">
                      <h4>Project-specific files have been successfully applied to your repository!</h4>
                      <p>A documentation guide named <strong>GETTING_STARTED.md</strong> has been created in your project's root folder. Open it to review the next steps.</p>
                      <button className="read-guide-btn" onClick={() => setShowGuideModal(true)}>📖 Read Getting Started Guide</button>
                    </div>
                  </div>
                )}

                <div className="platform-tabs">
                  {Object.entries(packages).map(([pid, pkg]) => (
                    <button key={pid} className={`tab-button ${activePlatformTab === pid ? "active" : ""}`} onClick={() => setActivePlatformTab(pid)}>
                      {pkg.platform_name} ({pkg.file_count})
                    </button>
                  ))}
                </div>

                {packages[activePlatformTab] && (
                  <div className="file-list">
                    {packages[activePlatformTab].files.map((file) => (
                      <div className="file-item" key={file}><span className="file-icon">📄</span> {file}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Outcomes Grid */}
          <section className="section-block outcomes-section alt-bg">
            <div className="section-header">
              <span className="badge">OUTCOMES</span>
              <h2>Expected Outcomes</h2>
              <p className="section-sub">Standard generic prompts vs codebase-aware structured AI context.</p>
            </div>
            <div className="outcomes-table-container">
              <table className="outcomes-table">
                <thead>
                  <tr>
                    <th>Before AgentScaffold</th>
                    <th>After AgentScaffold</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>❌ AI asks dozen of clarifying setup questions</td>
                    <td>✅ AI immediately understands the repository design</td>
                  </tr>
                  <tr>
                    <td>❌ Assumes generic library path configurations</td>
                    <td>✅ Writes accurate code matching paths & imports</td>
                  </tr>
                  <tr>
                    <td>❌ Repeatedly explaining conventions in chats</td>
                    <td>✅ Zero-prompt, IDE-level context awareness</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* ─── NEW PAGE ROUTES ───────────────────────────────────────────── */}
      {currentView === "mcp" && (
        <section className="section-block doc-page-view" style={{ maxWidth: '960px', margin: '0 auto' }}>
          <McpPage />
        </section>
      )}

      {currentView === "plugins" && (
        <section className="section-block doc-page-view" style={{ maxWidth: '960px', margin: '0 auto' }}>
          <PluginsPage />
        </section>
      )}

      {currentView === "about" && (
        <section className="section-block doc-page-view" style={{ maxWidth: '960px', margin: '0 auto' }}>
          <AboutPage />
        </section>
      )}

      {currentView === "how-it-works" && (
        <section className="section-block doc-page-view" style={{ maxWidth: '960px', margin: '0 auto' }}>
          <HowItWorksPage />
        </section>
      )}

      {/* ─── REMOVED OLD PAGE VIEWS (features, ways-to-use, mcp-docs, extensions-plugins, documentation) ─── */}
      {false && (
        <section className="section-block doc-page-view">
          <div className="section-header">
            <span className="badge">FEATURES SPECS</span>
            <h2>Universal Configuration Specs</h2>
            <p className="section-sub">Understand the exact roles of the rule documents compiled by the Repository Intelligence Engine.</p>
          </div>

          <div className="features-grid-cards" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
            <div className="feat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <span className="feat-icon" style={{ fontSize: '24px' }}>📐</span>
              <h4 style={{ margin: '12px 0 8px' }}>ARCHITECTURE.md</h4>
              <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.5' }}>
                Provides a birds-eye overview of the tech stack, directory layouts, service entrypoints, and communication schemas. This ensures your assistant does not write Django code in a FastAPI backend.
              </p>
            </div>
            <div className="feat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <span className="feat-icon" style={{ fontSize: '24px' }}>⚙️</span>
              <h4 style={{ margin: '12px 0 8px' }}>SOUL.md</h4>
              <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.5' }}>
                Defines the AI agent's rules of engagement, tone of voice, code aesthetic rules (e.g. strict TypeScript types, bracket styles, path mappings), and safety restrictions.
              </p>
            </div>
            <div className="feat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <span className="feat-icon" style={{ fontSize: '24px' }}>📝</span>
              <h4 style={{ margin: '12px 0 8px' }}>BUSINESS_DOMAIN_CONTEXT.md</h4>
              <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.5' }}>
                A project-specific glossary mapping domain vocabularies, terminology, and database models. Keeps the AI aligned on naming conventions to prevent hallucination.
              </p>
            </div>
            <div className="feat-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '24px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)', textAlign: 'left' }}>
              <span className="feat-icon" style={{ fontSize: '24px' }}>🔄</span>
              <h4 style={{ margin: '12px 0 8px' }}>ENGINEERING.md</h4>
              <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.5' }}>
                Guides the AI on running compilation builds, executing test runs locally, linting syntax errors, and deploying components safely.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Ways to Use Page */}
      {currentView === "ways-to-use" && (
        <section className="section-block doc-page-view">
          <div className="section-header">
            <span className="badge">GET STARTED</span>
            <h2>Ways to Use AgentScaffold</h2>
            <p className="section-sub">Choose the workflow option that best fits your development pipeline.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', maxWidth: '1000px', margin: '0 auto', textAlign: 'left' }}>
            {/* Card 1: Continue on Website */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '32px' }}>🌐</span>
                <h3 style={{ margin: '16px 0 8px', color: '#ffffff' }}>Continue on Website</h3>
                <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', marginBottom: '20px' }}>
                  Use AgentScaffold directly from your browser. Perfect for users who don't want to install anything.
                </p>
                <p style={{ color: '#ffffff', fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>FEATURES:</p>
                <ul style={{ color: '#8a91a0', fontSize: '12px', paddingLeft: '18px', lineHeight: '1.8', marginBottom: '24px' }}>
                  <li>Connect repository</li>
                  <li>Configure generation</li>
                  <li>Preview generated scaffold</li>
                  <li>Download generated files</li>
                  <li>Works from any browser</li>
                </ul>
              </div>
              <button 
                onClick={() => { navigateToView("home"); setTimeout(() => scrollToSection("generator-section"), 100); }}
                style={{ width: '100%', padding: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Continue on Website
              </button>
            </div>

            {/* Card 2: MCP Integrations */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(0,229,255,0.2)', borderRadius: '16px', padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(0,229,255,0.05)' }}>
              <div>
                <span style={{ fontSize: '32px' }}>🔌</span>
                <h3 style={{ margin: '16px 0 8px', color: '#00e5ff' }}>Use Through MCP</h3>
                <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', marginBottom: '20px' }}>
                  Connect AgentScaffold directly with supported AI coding assistants using the Model Context Protocol. Perfect for developers who want AgentScaffold available directly inside their AI workflow.
                </p>
                <p style={{ color: '#ffffff', fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>FEATURES:</p>
                <ul style={{ color: '#8a91a0', fontSize: '12px', paddingLeft: '18px', lineHeight: '1.8', marginBottom: '24px' }}>
                  <li>Local execution server</li>
                  <li>Host AI & External API modes</li>
                  <li>Real-time context sync</li>
                  <li>Command-line integration</li>
                  <li>Secure keyring manager</li>
                </ul>
              </div>
              <button 
                onClick={() => navigateToView("mcp-docs")}
                style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #00e5ff 0%, #00a5bb 100%)', border: 'none', color: '#000', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Explore MCP Integrations
              </button>
            </div>

            {/* Card 3: Extensions & Plugins */}
            <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(112,76,255,0.2)', borderRadius: '16px', padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 20px rgba(112,76,255,0.05)' }}>
              <div>
                <span style={{ fontSize: '32px' }}>📦</span>
                <h3 style={{ margin: '16px 0 8px', color: '#a797ff' }}>Extensions & Plugins</h3>
                <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', marginBottom: '20px' }}>
                  Install AgentScaffold directly into your AI development platform for a fully integrated native experience.
                </p>
                <p style={{ color: '#ffffff', fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>FEATURES:</p>
                <ul style={{ color: '#8a91a0', fontSize: '12px', paddingLeft: '18px', lineHeight: '1.8', marginBottom: '24px' }}>
                  <li>Skins directly to host IDEs</li>
                  <li>Auto workspace detection</li>
                  <li>One-click scaffolding actions</li>
                  <li>IDE settings panel controls</li>
                  <li>Activity status indicators</li>
                </ul>
              </div>
              <button 
                onClick={() => navigateToView("extensions-plugins")}
                style={{ width: '100%', padding: '12px', background: 'linear-gradient(135deg, #704cff 0%, #512da8 100%)', border: 'none', color: '#fff', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                Explore Extensions & Plugins
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Sidebar Documentation Hub */}
      {currentView === "documentation" && (() => {
        const docSec = (title: string, children: React.ReactNode) => (
          <div style={{ marginBottom: '48px' }}>
            <h3 style={{ color: '#fff', fontSize: '20px', fontWeight: 'bold', borderBottom: '2px solid rgba(0,229,255,0.2)', paddingBottom: '12px', marginBottom: '24px' }}>{title}</h3>
            {children}
          </div>
        );
        const callout = (type: 'note'|'tip'|'warning', label: string, text: string) => {
          const cols: Record<string, string> = { note: '#00e5ff', tip: '#27c93f', warning: '#ffbd2e' };
          return (
            <div style={{ borderLeft: `4px solid ${cols[type]}`, background: `${cols[type]}10`, borderRadius: '0 8px 8px 0', padding: '16px 20px', margin: '20px 0' }}>
              <strong style={{ color: cols[type], fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</strong>
              <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.7, margin: '6px 0 0' }}>{text}</p>
            </div>
          );
        };
        const flowRow = (steps: string[], accent='#00e5ff') => (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', margin: '20px 0', fontFamily: 'monospace', fontSize: '12px' }}>
            {steps.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ padding: '8px 14px', background: i === steps.length - 1 ? 'rgba(39,201,63,0.12)' : `${accent}18`, border: `1px solid ${i === steps.length - 1 ? '#27c93f' : accent}`, borderRadius: '8px', color: i === steps.length - 1 ? '#27c93f' : accent, whiteSpace: 'nowrap' }}>{s}</div>
                {i < steps.length - 1 && <span style={{ color: '#4b5563' }}>→</span>}
              </div>
            ))}
          </div>
        );
        return (
          <section className="section-block doc-page-view" style={{ maxWidth: '1100px', margin: '0 auto' }}>
            <div className="section-header">
              <span className="badge">KNOWLEDGE HUB</span>
              <h2>AgentScaffold Documentation</h2>
              <p className="section-sub">A complete technical guide — from first principles through architecture to practical usage. Read every section to fully understand how AgentScaffold works and why it was built this way.</p>
            </div>

            <div style={{ display: 'flex', gap: '30px', textAlign: 'left', marginTop: '20px' }}>
              {/* Sidebar Navigation */}
              <div style={{ width: '220px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '4px', borderRight: '1px solid rgba(255,255,255,0.05)', paddingRight: '20px', position: 'sticky', top: '80px', alignSelf: 'flex-start' }}>
                <p style={{ color: '#4b5563', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 8px 16px' }}>Chapters</p>
                {([['why-us','Why AgentScaffold?'],['skills','Agent Skills Specs'],['how-it-works','How It Works'],['faq','FAQ']] as const).map(([id, label]) => (
                  <button key={id} onClick={() => setActiveDocTab(id as any)}
                    style={{ background: activeDocTab === id ? 'rgba(0,229,255,0.08)' : 'transparent', border: 'none', borderLeft: activeDocTab === id ? '2px solid #00e5ff' : '2px solid transparent', color: activeDocTab === id ? '#ffffff' : '#6b7280', padding: '10px 16px', borderRadius: '0 6px 6px 0', cursor: 'pointer', fontWeight: activeDocTab === id ? 'bold' : 'normal', textAlign: 'left', fontSize: '13px', transition: 'all 0.15s' }}
                  >{label}</button>
                ))}
              </div>

              {/* Content Pane */}
              <div style={{ flex: 1, minWidth: 0 }}>

                {/* ── WHY US ── */}
                {activeDocTab === "why-us" && (
                  <div>
                    <div style={{ background: 'linear-gradient(135deg, rgba(0,229,255,0.06), rgba(112,76,255,0.06))', border: '1px solid rgba(0,229,255,0.15)', borderRadius: '16px', padding: '28px', marginBottom: '40px' }}>
                      <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: 1.8, margin: 0 }}>Every developer who uses an AI coding assistant eventually hits the same wall: <strong style={{ color: '#fff' }}>the AI does not truly know your project.</strong> It knows generic code patterns. It knows popular frameworks. But it does not know <em>your</em> architecture, your conventions, your database schema, your deployment pipeline, or the decisions your team made six months ago. AgentScaffold was built to solve this — permanently.</p>
                    </div>

                    {docSec('Chapter 1 — The Context Window Bottleneck',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '20px' }}>When you open a project in Cursor, Claude Code, or VS Code with Continue.dev, the AI model does not automatically read every file in your repository. Doing so would be computationally catastrophic. A medium-sized project — say 50,000 lines of code spread across 300 files — would require millions of tokens just to load into context. At current API rates, that would cost tens of dollars per session, and the model's attention would degrade across such a large window anyway.</p>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>What actually happens instead is far less sophisticated: the AI only sees the files you have opened in the current editor tab, plus whatever small snippets the IDE retrieves using semantic search. It is, at best, a narrow window into a large, complex codebase.</p>
                        {callout('warning', 'The Real Problem', 'Your AI assistant is guessing. It does not actually know your project. It infers from partial context. Every suggestion it makes is probabilistic — and probability without domain knowledge produces generic, often incorrect, output.')}
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '20px' }}>Here is what a typical AI-assisted coding session looks like without AgentScaffold:</p>
                        <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '20px', fontFamily: 'monospace', fontSize: '12px', color: '#6b7280', marginBottom: '24px' }}>
                          <p style={{ color: '#ff5f56', margin: '0 0 8px' }}># Developer asks their AI assistant:</p>
                          <p style={{ color: '#cbd5e1', margin: '0 0 8px' }}>&gt; "Add a new API endpoint that follows our existing pattern"</p>
                          <p style={{ color: '#ff5f56', margin: '0 0 8px' }}># AI response:</p>
                          <p style={{ color: '#8a91a0', margin: 0 }}>&gt; Sure! Here is a REST endpoint using Express.js...<br/>[produces generic Express.js boilerplate that ignores your actual framework, file naming convention, middleware chain, and error handling pattern]</p>
                        </div>
                        {callout('note', 'The Core Issue', 'The AI is not wrong — it is just uninformed. It produced a valid Express.js endpoint. But your project uses Fastify with a custom plugin architecture, a specific error class hierarchy, and mandatory OpenAPI schema validation. Without knowing these specifics, the AI produces code that will require significant manual correction.')}
                        <p style={{ color: '#8a91a0', lineHeight: 1.8 }}>Multiply this across a team of engineers making dozens of AI-assisted changes per day. The result is code inconsistency, convention drift, and an increasing gap between what the AI produces and what your codebase actually requires.</p>
                      </div>
                    )}

                    {docSec('Chapter 2 — Why Generic Prompts Fail',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '20px' }}>The natural instinct when you notice AI quality degrading is to write better prompts. Developers try: system prompts, memory files, rules files, README summaries — all manually written and manually maintained. This approach works for small projects, but it fundamentally breaks down at scale.</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                          {[
                            ['Manual Rules Files', ['Must be written by hand', 'Become stale immediately', 'Forgotten during refactors', 'Not synchronized across IDEs', 'One per developer, diverge quickly']],
                            ['AgentScaffold PKM', ['Generated from actual code', 'Regenerated on any change', 'Covers architecture automatically', 'Works across all IDE formats', 'Single source of truth']]
                          ].map(([title, points], i) => (
                            <div key={i} style={{ background: i === 1 ? 'rgba(0,229,255,0.04)' : 'rgba(255,255,255,0.02)', border: i === 1 ? '1px solid rgba(0,229,255,0.2)' : '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '20px' }}>
                              <strong style={{ color: i === 1 ? '#00e5ff' : '#ff5f56', display: 'block', marginBottom: '12px', fontSize: '13px' }}>{title as string}</strong>
                              {(points as string[]).map((p, j) => (
                                <div key={j} style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                                  <span style={{ color: i === 1 ? '#27c93f' : '#ff5f56', flexShrink: 0 }}>{i === 1 ? '✓' : '✗'}</span>
                                  <span style={{ color: '#8a91a0', fontSize: '12px' }}>{p}</span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '16px' }}>There is also the <strong style={{ color: '#fff' }}>token degradation problem</strong>. Even if you write a detailed system prompt today, placing thousands of tokens at the beginning of every conversation causes the model's attention to degrade by the time it reaches the actual working code. Research consistently shows that LLMs pay less attention to information placed far from the current generation point.</p>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '16px' }}>Then there is <strong style={{ color: '#fff' }}>IDE fragmentation</strong>. Cursor uses <code style={{ color: '#00e5ff' }}>.cursorrules</code>. Claude Code uses <code style={{ color: '#00e5ff' }}>CLAUDE.md</code>. Continue.dev uses <code style={{ color: '#00e5ff' }}>config.json</code> contextProviders. Windsurf uses <code style={{ color: '#00e5ff' }}>.windsurfrules</code>. A team using different IDEs has to maintain four separate rules files — manually, in parallel, each with their own format and syntax.</p>
                        {callout('tip', 'The Right Mental Model', 'Think of it like maintaining four separate README files in four different formats for four different audiences — while also writing actual code. Nobody does this consistently. It always drifts. AgentScaffold automates this entirely.')}
                      </div>
                    )}

                    {docSec('Chapter 3 — The Repository Intelligence Engine Solution',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>AgentScaffold introduces a fundamentally different architecture. Instead of asking developers to write and maintain context files manually, it positions a <strong style={{ color: '#fff' }}>Repository Intelligence Engine (RIE)</strong> between your codebase and every AI assistant you use.</p>
                        <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '24px', marginBottom: '24px', textAlign: 'center', fontFamily: 'monospace', fontSize: '12px' }}>
                          <p style={{ color: '#4b5563', margin: '0 0 16px', textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '10px' }}>Architecture Overview</p>
                          {[['Your Repository (Source of Truth)', '#6b7280', 'rgba(255,255,255,0.03)'], ['Repository Intelligence Engine', '#00e5ff', 'rgba(0,229,255,0.08)'], ['Project Knowledge Model (PKM)', '#a78bfa', 'rgba(167,139,250,0.08)'], ['Every AI Assistant (Cursor, Claude, Continue, Windsurf)', '#27c93f', 'rgba(39,201,63,0.08)']].map(([label, color, bg], i) => (
                            <div key={i}>
                              <div style={{ display: 'inline-block', padding: '10px 24px', background: bg, border: `1px solid ${color}40`, borderRadius: '8px', color: color as string, marginBottom: i < 3 ? '0' : '0' }}>{label}</div>
                              {i < 3 && <div style={{ color: '#4b5563', margin: '8px 0', fontSize: '18px' }}>↓</div>}
                            </div>
                          ))}
                        </div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '16px' }}>The RIE traverses your entire codebase — not by reading every line of every file, but by intelligently sampling the structural signals that define your project: package manifests, configuration files, directory structure, database migration files, existing documentation, test suites, CI/CD pipeline definitions, and linter configurations.</p>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '16px' }}>From this structural scan, it builds a <strong style={{ color: '#fff' }}>Project Knowledge Model</strong> — a compact, rich, structured representation of everything an AI assistant needs to know about your project to produce accurate, convention-compliant code.</p>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>The PKM is then compiled into the native rules file format for every AI platform you use — all at once, from a single source of truth.</p>
                        {callout('tip', 'Key Insight', 'The PKM is not your code. It is a distilled understanding of your code. It is what an experienced senior developer would write if they spent a week reading your repository and then summarized it for an AI assistant. AgentScaffold generates this in seconds.')}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginTop: '24px' }}>
                          {[['Seconds to generate', 'Not days of manual writing'], ['Always accurate', 'Compiled from actual code'], ['Zero maintenance', 'Regenerates on change'], ['Platform-universal', 'One run, all formats']].map(([a, b], i) => (
                            <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '10px', padding: '16px', textAlign: 'center' }}>
                              <strong style={{ color: '#00e5ff', display: 'block', marginBottom: '4px', fontSize: '13px' }}>{a}</strong>
                              <span style={{ color: '#6b7280', fontSize: '12px' }}>{b}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ── SKILLS ── */}
                {activeDocTab === "skills" && (
                  <div>
                    <div style={{ background: 'linear-gradient(135deg, rgba(112,76,255,0.06), rgba(0,229,255,0.04))', border: '1px solid rgba(112,76,255,0.15)', borderRadius: '16px', padding: '28px', marginBottom: '40px' }}>
                      <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: 1.8, margin: 0 }}>AgentScaffold does not generate generic instructions. It compiles <strong style={{ color: '#fff' }}>dynamic, repository-specific agent skill specifications</strong> that teach your AI assistant how to work effectively inside your specific project. This chapter explains what skills are, how they are compiled, and how to use them.</p>
                    </div>

                    {docSec('Chapter 1 — What Are Agent Skills?',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '20px' }}>An <strong style={{ color: '#fff' }}>agent skill</strong> is a structured, named instruction block that teaches an AI assistant how to perform a specific task inside your codebase. Unlike a generic prompt, a skill is compiled from your actual repository — it references your real file paths, your actual framework, your specific patterns, and your team's conventions.</p>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>Skills are written into your rules files (CLAUDE.md, .cursorrules, etc.) under a structured format that the AI assistant can invoke by name. When you trigger a skill, the AI knows exactly what approach to take for <em>your</em> project — not a generic approximation.</p>
                        {callout('note', 'Analogy', 'Think of skills as macros or procedures for your AI assistant. Instead of explaining every time that "we use Fastify, not Express, and all routes must be registered as async functions with typed request/reply objects", you simply trigger the /implement skill and the AI already knows all of this.')}
                        <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '20px', fontFamily: 'monospace', fontSize: '12px', marginBottom: '24px' }}>
                          <p style={{ color: '#4b5563', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '10px' }}>Example — Compiled Skill Block (inside CLAUDE.md)</p>
                          <p style={{ color: '#704cff', margin: '0 0 4px' }}>## /implement</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 4px' }}>When implementing new features:</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 2px' }}>- All route handlers go in /src/routes/ using Fastify plugin pattern</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 2px' }}>- Services go in /src/services/ and must implement IService interface</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 2px' }}>- Use Zod for all input validation (see /src/schemas/ for examples)</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 2px' }}>- Errors must extend AppError class from /src/errors/AppError.ts</p>
                          <p style={{ color: '#8a91a0', margin: 0 }}>- Write unit tests in /tests/unit/ mirroring the source structure</p>
                        </div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8 }}>This skill block was not written manually. AgentScaffold compiled it by reading your actual source files, detecting your patterns, and generating precise instructions that reference your real paths, your real interfaces, and your real conventions.</p>
                      </div>
                    )}

                    {docSec('Chapter 2 — Skill Composition: Universal + Project-Specific',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>Every generated scaffold contains two layers of skills that work together:</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                          <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '20px' }}>
                            <strong style={{ color: '#fff', display: 'block', marginBottom: '12px' }}>Universal Skills</strong>
                            <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: 1.6, marginBottom: '12px' }}>Present in every AgentScaffold output regardless of project type. These cover fundamental software engineering tasks that apply to any codebase.</p>
                            {['/investigate', '/diagnose', '/implement', '/refactor', '/document', '/review'].map(s => (
                              <code key={s} style={{ display: 'block', color: '#00e5ff', fontSize: '12px', marginBottom: '4px' }}>{s}</code>
                            ))}
                          </div>
                          <div style={{ background: 'rgba(0,229,255,0.04)', border: '1px solid rgba(0,229,255,0.2)', borderRadius: '12px', padding: '20px' }}>
                            <strong style={{ color: '#00e5ff', display: 'block', marginBottom: '12px' }}>Project-Specific Skills</strong>
                            <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: 1.6, marginBottom: '12px' }}>Generated uniquely for your repository. Examples depend on what AgentScaffold detects in your stack.</p>
                            {['/add-api-route (Fastify)', '/create-migration (Prisma)', '/add-react-page (Next.js)', '/write-test (Jest + Testing Library)', '/update-schema (Zod)'].map(s => (
                              <code key={s} style={{ display: 'block', color: '#a78bfa', fontSize: '12px', marginBottom: '4px' }}>{s}</code>
                            ))}
                          </div>
                        </div>
                        {callout('tip', 'Why This Matters', 'Universal skills give you baseline AI capabilities. Project-specific skills are what truly differentiate AgentScaffold — they are compiled from your actual code and make the AI behave like a developer who already deeply knows your project.')}
                      </div>
                    )}

                    {docSec('Chapter 3 — The Four Core Universal Skills',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>These four skills are present in every AgentScaffold output. Understanding them helps you get the most out of your AI assistant.</p>
                        {[
                          { cmd: '/investigate', color: '#ff6b35', title: 'Deep Error Investigation', desc: 'Triggers a structured root-cause analysis workflow. The AI examines compiler errors, lint failures, and runtime stack traces in sequence, walking through the error chain rather than jumping to the first obvious fix.', example: 'Use this when you have a mysterious TypeScript error that does not point to an obvious cause, or when a test is failing for reasons that are not immediately clear from the error message.', steps: ['Parse error message and identify error type', 'Locate source file and relevant line range', 'Check imports, type definitions, and interfaces', 'Trace call stack backwards if runtime error', 'Propose fix with explanation'] },
                          { cmd: '/diagnose', color: '#00e5ff', title: 'Repository Health Check', desc: 'Runs a structured diagnostic against your repository configuration. Checks that config entries match loaded plugins, that environment variables match .env.example templates, and that dependency declarations are consistent.', example: 'Use this after adding a new package, after changing environment configuration, or when a colleague reports that the project does not run correctly after pulling the latest changes.', steps: ['Verify package.json vs. lock file', 'Cross-check .env vs. .env.example', 'Validate config file entries', 'Check import paths and module aliases', 'Report findings with remediation steps'] },
                          { cmd: '/implement', color: '#a78bfa', title: 'Convention-Compliant Implementation', desc: 'Generates new code that precisely matches your project conventions. The AI references your actual directory structure, your specific patterns, your naming conventions, and your error handling approaches — compiled from your real codebase.', example: 'Use this when adding any new feature. Instead of the AI guessing how you organize things, it knows exactly where files should go, what interfaces to implement, and what patterns to follow.', steps: ['Identify the correct directory for new files', 'Apply naming conventions from existing examples', 'Use the correct base classes / interfaces', 'Follow error handling patterns', 'Add corresponding tests'] },
                          { cmd: '/refactor', color: '#34d399', title: 'Boundary-Preserving Refactoring', desc: 'Restructures code without violating architectural boundaries. It understands your layering (e.g. routes → controllers → services → repositories) and ensures refactored code respects those separations.', example: 'Use this when cleaning up a file that has grown too large, or when moving logic between layers. The AI knows which layers should and should not call each other in your specific architecture.', steps: ['Identify current architectural layer', 'Determine which dependencies are permitted', 'Extract logic into the appropriate target', 'Update call sites', 'Preserve all existing tests'] }
                        ].map((skill) => (
                          <div key={skill.cmd} style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${skill.color}30`, borderRadius: '14px', padding: '24px', marginBottom: '20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                              <code style={{ fontSize: '16px', color: skill.color, fontWeight: 'bold', background: `${skill.color}15`, padding: '4px 12px', borderRadius: '6px' }}>{skill.cmd}</code>
                              <strong style={{ color: '#fff', fontSize: '15px' }}>{skill.title}</strong>
                            </div>
                            <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: 1.7, marginBottom: '16px' }}>{skill.desc}</p>
                            <div style={{ background: `${skill.color}08`, border: `1px solid ${skill.color}20`, borderRadius: '8px', padding: '14px', marginBottom: '16px' }}>
                              <strong style={{ color: skill.color, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '6px' }}>When to use it</strong>
                              <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.6, margin: 0 }}>{skill.example}</p>
                            </div>
                            <strong style={{ color: '#fff', fontSize: '12px', display: 'block', marginBottom: '8px' }}>Execution steps:</strong>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                              {skill.steps.map((s, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span style={{ width: 20, height: 20, borderRadius: '50%', background: `${skill.color}20`, border: `1px solid ${skill.color}50`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: skill.color, flexShrink: 0 }}>{i+1}</span>
                                  <span style={{ color: '#8a91a0', fontSize: '12px' }}>{s}</span>
                                  {i < skill.steps.length - 1 && <span style={{ color: '#374151' }}>·</span>}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── HOW IT WORKS ── */}
                {activeDocTab === "how-it-works" && (
                  <div>
                    <div style={{ background: 'linear-gradient(135deg, rgba(112,76,255,0.06), rgba(0,229,255,0.04))', border: '1px solid rgba(112,76,255,0.15)', borderRadius: '16px', padding: '28px', marginBottom: '40px' }}>
                      <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: 1.8, margin: 0 }}>This chapter walks you through every stage of the AgentScaffold operation lifecycle — from the moment you point it at a repository to the moment your AI assistant starts producing convention-compliant code. No step is skipped.</p>
                    </div>

                    {docSec('Chapter 1 — Full Operation Lifecycle',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>AgentScaffold operates in a deterministic, reproducible pipeline. The same repository, scanned twice, will produce the same output — unless the repository has changed. This predictability is by design: it makes the scaffold trustworthy and auditable.</p>
                        {[
                          { n: 1, title: 'Repository Ingestion', color: '#6b7280', desc: 'AgentScaffold receives a repository path (local directory or remote URL). If remote, it clones to a temporary working directory. It then performs a recursive directory traversal, building an initial file manifest.', detail: 'No code is executed during ingestion. Only file paths, extensions, and sizes are collected. This ensures the process is safe to run against any repository.' },
                          { n: 2, title: 'Structural Signal Extraction', color: '#704cff', desc: 'The Repository Intelligence Engine (RIE) reads specific high-signal files: package.json / pyproject.toml / Cargo.toml (dependencies), tsconfig.json / .eslintrc (configuration), migration files (database schema), CI/CD definitions (deployment context), and existing documentation (existing conventions).', detail: 'The RIE does not read every file. It reads the files that carry the highest architectural signal — the files that reveal how your project is structured, what patterns it follows, and what conventions your team has established.' },
                          { n: 3, title: 'Project Knowledge Model Compilation', color: '#00e5ff', desc: 'All extracted signals are assembled into a Project Knowledge Model (PKM) — a structured data object containing: tech stack, directory layout, coding conventions, architectural layers, database patterns, and test structure.', detail: 'The PKM is also used to generate skill specifications. It identifies repeating patterns in your codebase (e.g. "all services implement IService") and converts them into named skill instructions.' },
                          { n: 4, title: 'Multi-Platform Rules Generation', color: '#a78bfa', desc: 'The PKM is passed to platform-specific generators — one for each target format you selected. Each generator converts the PKM into the native rules file format for that platform.', detail: 'CLAUDE.md (Claude Code), .cursorrules (Cursor), config.json contextProvider entry (Continue.dev), .windsurfrules (Windsurf), AGENTS.md (Codex/AGY). All generated from the same PKM, simultaneously.' },
                          { n: 5, title: 'Output & Delivery', color: '#27c93f', desc: 'Generated files are packaged and delivered. On the website: as a downloadable zip or direct GitHub PR. Via CLI: written directly to your repository root. Via IDE plugin: committed to the workspace automatically.', detail: 'The output is human-readable and can be manually reviewed and edited. AgentScaffold does not enforce its output — it is a starting point that your team can customize further.' }
                        ].map((stage) => (
                          <div key={stage.n} style={{ display: 'flex', gap: '20px', marginBottom: '32px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                              <div style={{ width: 40, height: 40, borderRadius: '50%', background: `${stage.color}20`, border: `2px solid ${stage.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stage.color, fontWeight: 'bold', fontSize: '14px' }}>{stage.n}</div>
                              {stage.n < 5 && <div style={{ width: 2, flex: 1, minHeight: 40, background: `${stage.color}30`, margin: '6px 0' }} />}
                            </div>
                            <div style={{ flex: 1, paddingBottom: stage.n < 5 ? '16px' : 0 }}>
                              <strong style={{ color: stage.color, fontSize: '16px', display: 'block', marginBottom: '8px' }}>{stage.title}</strong>
                              <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.7, marginBottom: '12px' }}>{stage.desc}</p>
                              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '8px', padding: '14px' }}>
                                <p style={{ color: '#6b7280', fontSize: '12px', lineHeight: 1.6, margin: 0 }}><strong style={{ color: '#8a91a0' }}>Implementation note: </strong>{stage.detail}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {docSec('Chapter 2 — The Two Generation Modes',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '24px' }}>At Step 3 in the lifecycle above, AgentScaffold must send the compiled PKM to a language model to generate the prose and skill specifications that will go into the rules files. There are two ways to do this:</p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                          {[
                            { title: 'Host AI Mode', color: '#00e5ff', icon: '🤖', summary: 'The rules generation step is performed by the AI assistant already running in your IDE.', pros: ['No API key required', 'Uses your existing subscription', 'Works offline once scaffold is cached', 'No cost beyond your existing plan'], cons: ['Requires MCP-compatible IDE', 'Output quality tied to IDE model', 'Slightly less deterministic'] },
                            { title: 'External API Mode', color: '#704cff', icon: '🌐', summary: 'AgentScaffold calls a provider API (Google Gemini, OpenAI, Anthropic) directly to perform generation.', pros: ['Works in any environment', 'Consistent output across machines', 'Works without an IDE', 'Ideal for CI/CD pipelines'], cons: ['Requires API key', 'Per-token cost', 'Requires network access'] }
                          ].map((mode) => (
                            <div key={mode.title} style={{ background: `${mode.color}08`, border: `1px solid ${mode.color}30`, borderRadius: '14px', padding: '24px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                                <span style={{ fontSize: '24px' }}>{mode.icon}</span>
                                <strong style={{ color: mode.color, fontSize: '15px' }}>{mode.title}</strong>
                              </div>
                              <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: 1.6, marginBottom: '16px' }}>{mode.summary}</p>
                              <div style={{ marginBottom: '8px' }}>
                                <strong style={{ color: '#27c93f', fontSize: '11px', display: 'block', marginBottom: '6px' }}>ADVANTAGES</strong>
                                {mode.pros.map((p, i) => <div key={i} style={{ color: '#8a91a0', fontSize: '12px', marginBottom: '4px' }}>✓ {p}</div>)}
                              </div>
                              <div>
                                <strong style={{ color: '#ff5f56', fontSize: '11px', display: 'block', marginBottom: '6px' }}>TRADE-OFFS</strong>
                                {mode.cons.map((c, i) => <div key={i} style={{ color: '#8a91a0', fontSize: '12px', marginBottom: '4px' }}>· {c}</div>)}
                              </div>
                            </div>
                          ))}
                        </div>
                        {callout('tip', 'Recommendation', 'Start with Host AI Mode if you use Cursor, Claude Code, or Windsurf — you already have everything you need. Switch to External API Mode if you need to run AgentScaffold in automated pipelines, scripts, or environments without an AI-enabled IDE.')}
                      </div>
                    )}

                    {docSec('Chapter 3 — What the Output Looks Like',
                      <div>
                        <p style={{ color: '#8a91a0', lineHeight: 1.8, marginBottom: '20px' }}>After AgentScaffold runs against a repository, it produces a set of rules files. Here is a representative example of what a generated CLAUDE.md looks like for a TypeScript/Node.js project:</p>
                        <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '24px', fontFamily: 'monospace', fontSize: '11px', lineHeight: 1.8, color: '#6b7280', marginBottom: '20px', overflowX: 'auto' }}>
                          <p style={{ color: '#704cff', margin: '0 0 4px' }}># CLAUDE.md — AgentScaffold Generated</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 16px' }}>## Project Overview</p>
                          <p style={{ color: '#6b7280', margin: '0 0 4px' }}>TypeScript monorepo · Fastify v4 · PostgreSQL (Prisma ORM) · React 18 (Vite)</p>
                          <p style={{ color: '#6b7280', margin: '0 0 16px' }}>Test runner: Vitest · Linter: ESLint (Airbnb) · CI: GitHub Actions</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 4px' }}>## Architecture</p>
                          <p style={{ color: '#6b7280', margin: '0 0 2px' }}>- /apps/api: Fastify server · plugin-based routes · service layer pattern</p>
                          <p style={{ color: '#6b7280', margin: '0 0 2px' }}>- /apps/web: React SPA · feature-based directories · React Query for data</p>
                          <p style={{ color: '#6b7280', margin: '0 0 16px' }}>- /packages/shared: Shared Zod schemas and TypeScript interfaces</p>
                          <p style={{ color: '#8a91a0', margin: '0 0 4px' }}>## /implement</p>
                          <p style={{ color: '#6b7280', margin: '0 0 2px' }}>When implementing new API features:</p>
                          <p style={{ color: '#6b7280', margin: '0 0 2px' }}>- Route handlers in /apps/api/src/routes/ as Fastify plugins</p>
                          <p style={{ color: '#6b7280', margin: '0 0 2px' }}>- Business logic in /apps/api/src/services/ implementing IService</p>
                          <p style={{ color: '#6b7280', margin: '0 0 2px' }}>- Zod validation schemas in /packages/shared/schemas/</p>
                          <p style={{ color: '#6b7280', margin: 0 }}>- All errors extend AppError (/apps/api/src/errors/AppError.ts)</p>
                        </div>
                        {callout('note', 'Human-Editable Output', 'Every generated file is plain markdown or JSON — fully human-readable and manually editable. AgentScaffold generates the starting point; your team refines it. Re-running AgentScaffold will regenerate the file from source, so keep any manual customizations in a separate override file or as PR-reviewed changes.')}
                      </div>
                    )}
                  </div>
                )}

                {/* ── FAQ ── */}
                {activeDocTab === "faq" && (
                  <div>
                    <div style={{ background: 'linear-gradient(135deg, rgba(112,76,255,0.06), rgba(0,229,255,0.04))', border: '1px solid rgba(112,76,255,0.15)', borderRadius: '16px', padding: '28px', marginBottom: '40px' }}>
                      <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: 1.8, margin: 0 }}>Common questions from developers evaluating, installing, and using AgentScaffold. If your question is not covered here, check the relevant documentation chapter above.</p>
                    </div>
                    {[
                      { section: 'Setup & Compatibility', color: '#00e5ff', items: [
                        { q: 'What languages and frameworks does AgentScaffold support?', a: 'AgentScaffold works with any programming language and framework. The Repository Intelligence Engine reads structural signals (package manifests, config files, directory layout) that exist in all modern projects. Full skill compilation is best for TypeScript/JavaScript, Python, Go, and Rust projects — but the architecture detection layer works universally.' },
                        { q: 'Do I need an API key to use AgentScaffold?', a: 'No API key is required if you use Host AI Mode. In this mode, the AI assistant already running inside your IDE (Cursor, Claude Code, Windsurf) performs the generation step — using your existing subscription at no additional cost. An API key is only needed if you choose External API Mode, where AgentScaffold calls Google Gemini, OpenAI, or Anthropic directly.' },
                        { q: 'Does AgentScaffold work with private repositories?', a: 'Yes. All repository analysis runs locally on your machine. No code is uploaded to AgentScaffold servers. If you use External API Mode, only the compiled Project Knowledge Model (structured metadata, not source code) is sent to the LLM provider — the same data that would be in a well-written README.' },
                        { q: 'Does it support monorepos?', a: 'Yes. The RIE is specifically designed to handle monorepos. It identifies workspace boundaries (npm workspaces, Nx, Turborepo, Lerna, pnpm workspaces), processes each package independently, and generates rules files that understand the cross-package dependency graph. Skill specifications are generated at both the workspace root and individual package levels.' },
                      ]},
                      { section: 'Security & Privacy', color: '#a78bfa', items: [
                        { q: 'Is AgentScaffold secure to run against sensitive codebases?', a: 'Yes. The core analysis pipeline runs entirely locally. No source code ever leaves your machine. In External API Mode, only the compiled PKM (structured metadata equivalent to a detailed README) is sent to your chosen LLM provider. The PKM does not contain API keys, database credentials, or business logic — only architectural structure and coding conventions.' },
                        { q: 'Can I audit what gets sent to the LLM in External API Mode?', a: 'Yes. Before making any API call, AgentScaffold can display the complete PKM payload in your terminal. Run with the --dry-run flag to see exactly what would be sent without making any network request.' },
                        { q: 'Can I run AgentScaffold in an air-gapped environment?', a: 'Yes. In Host AI Mode, AgentScaffold functions fully offline. Repository analysis is local, and rule generation is performed by the IDE AI assistant (which may itself have its own offline mode, depending on the platform). In External API Mode, network access is required only during the generation step.' },
                      ]},
                      { section: 'Usage & Maintenance', color: '#34d399', items: [
                        { q: 'How often should I regenerate my scaffold files?', a: 'Regenerate whenever you make significant architectural changes: adding a major dependency, introducing a new module or service layer, changing your directory structure, or updating your linting or testing configuration. For most teams, this means regenerating once per sprint or after any significant refactor.' },
                        { q: 'What happens if I manually edit a generated rules file?', a: 'Manual edits are safe and encouraged. Generated files are a starting point. Running AgentScaffold again will overwrite the file — so if you have important manual additions, keep them in a separate CLAUDE.local.md or use a rules override system. We are working on a merge-aware regeneration feature that preserves manual additions.' },
                        { q: 'Can multiple developers on the same team use AgentScaffold?', a: 'Absolutely — this is one of the primary use cases. Commit your generated rules files to version control. Every developer who pulls the repository automatically gets the project context in their IDE. You can set up a CI workflow to automatically regenerate rules files when architecture-relevant files change.' },
                        { q: 'How do I know if my scaffold is out of date?', a: 'IDE plugins surface a notification when key structural files change. CLI users can run agentscaffold doctor to compare the current repository state against the last-generated PKM and identify drift. The output shows exactly which conventions have changed and which sections of the rules files should be regenerated.' },
                      ]}
                    ].map((group) => (
                      <div key={group.section} style={{ marginBottom: '40px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                          <div style={{ height: 2, width: 20, background: group.color, borderRadius: 2 }} />
                          <h3 style={{ color: group.color, margin: 0, fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{group.section}</h3>
                        </div>
                        {group.items.map((faq, idx) => {
                          const globalIdx = group.section + idx;
                          const isOpen = openFaqIndex === (globalIdx as any);
                          return (
                            <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '12px', overflow: 'hidden', marginBottom: '10px' }}>
                              <button onClick={() => setOpenFaqIndex(isOpen ? null : (globalIdx as any))} style={{ width: '100%', background: 'transparent', border: 'none', color: '#fff', padding: '18px 20px', textAlign: 'left', cursor: 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', fontSize: '14px', gap: '16px' }}>
                                <span>{faq.q}</span>
                                <span style={{ color: group.color, flexShrink: 0 }}>{isOpen ? '−' : '+'}</span>
                              </button>
                              {isOpen && <div style={{ padding: '4px 20px 20px', color: '#8a91a0', fontSize: '13px', lineHeight: 1.8, borderTop: '1px solid rgba(255,255,255,0.04)' }}>{faq.a}</div>}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}

              </div>
            </div>
          </section>
        );
      })()}


      {/* Extensions & Plugins Marketplace */}
      {currentView === "extensions-plugins" && (() => {
        const PLUGINS_DATA = {
          claude: {
            id: "claude",
            icon: "🤖",
            color: "#ff6b35",
            accent: "rgba(255,107,53,0.15)",
            border: "rgba(255,107,53,0.3)",
            name: "Claude Code Plugin",
            tagline: "Bring AgentScaffold natively into Claude Code",
            type: "CLI Console Plugin",
            developer: "AgentScaffold Team",
            version: "1.0.0",
            shortDesc: "Integrate repository intelligence, scaffold generation, and live diagnostics directly inside your Claude Code environment.",
            overview: "The Claude Code Plugin installs AgentScaffold as a first-class native extension within Claude Code. Once installed, it monitors your repository on every project open, builds a live Project Knowledge Model in the background, and surfaces repository intelligence, scaffold generation, and validation commands directly inside your Claude terminal environment without requiring any browser or external tool.",
            why: "Claude Code users already have a powerful AI model at their fingertips. The plugin bridges AgentScaffold's repository understanding layer directly into that workflow — meaning the AI rules files that AgentScaffold produces are immediately readable and actionable by Claude's context system.",
            capabilities: ["Repository Dashboard — Live project health overview", "Repository Insights — File structure, dependency map, conventions", "Generate Scaffold — Creates CLAUDE.md and skill files instantly", "Update Scaffold — Regenerates rules when codebase changes", "Validate Scaffold — Checks rule files for coherence", "Diagnostics Panel — System paths, permissions, and config health", "Notifications — Alerts when the repository drifts from its scaffold"],
            installSteps: ["Open your Claude Code environment", "Run: claude extension install agentscaffold", "Restart Claude Code when prompted", "Open any repository folder", "AgentScaffold initializes automatically"],
            uxFlow: ["Install Plugin", "Open Your Project", "Repository Detected", "Analysis Begins", "Project Knowledge Model Built", "Dashboard Appears in Panel", "Ready to Generate"],
            faqs: [
              { q: "Do I need an API key?", a: "No. The plugin uses Claude's built-in model subscription. No external API key is required." },
              { q: "Does it upload my code?", a: "No. Analysis runs entirely locally. Nothing leaves your machine." },
              { q: "How do I uninstall?", a: "Run: claude extension remove agentscaffold" },
              { q: "What files does it create?", a: "It generates CLAUDE.md and optional .claude/skills/ rule files tailored to your repository." },
            ]
          },
          cursor: {
            id: "cursor",
            icon: "⚡",
            color: "#00e5ff",
            accent: "rgba(0,229,255,0.1)",
            border: "rgba(0,229,255,0.3)",
            name: "Cursor Extension",
            tagline: "AgentScaffold lives inside your Cursor IDE",
            type: "Cursor IDE Extension",
            developer: "AgentScaffold Team",
            version: "1.0.0",
            shortDesc: "A full sidebar panel with repository dashboard, one-click scaffold actions, diagnostics, and settings — all inside Cursor.",
            overview: "The Cursor Extension adds a dedicated AgentScaffold sidebar panel directly into your Cursor IDE. It automatically detects your workspace on load, scans the repository structure, and populates the sidebar with live project health data, rule generation controls, and validation feedback. Everything that AgentScaffold offers is available without ever leaving Cursor.",
            why: "Cursor users work inside an AI-first editor that already understands code. The AgentScaffold extension gives Cursor's AI a precisely structured ruleset built from your actual repository — making AI completions and refactoring more accurate and project-aware.",
            capabilities: ["Sidebar Panel — Repository status, actions, and insights in one view", "Repository Dashboard — Tech stack map, file tree summary, convention flags", "Generate .cursorrules — One-click generation of Cursor rule files", "Update — Refresh rules after dependency or architecture changes", "Validate — Checks .cursorrules for conflicts and gaps", "Diagnostics — Reports keyring status, config paths, and permissions", "Status Bar Widget — Shows scaffold health in the Cursor status bar"],
            installSteps: ["Open Cursor IDE", "Go to Extensions (Ctrl+Shift+X)", "Search for AgentScaffold", "Click Install", "Restart Cursor when prompted", "Open a project folder", "AgentScaffold sidebar appears automatically"],
            uxFlow: ["Install Extension", "Open Your Project", "Sidebar Activates", "Repository Scanned", "Dashboard Populates", "Click Generate", "Rules File Created"],
            faqs: [
              { q: "Does it require an API key?", a: "No for Host AI Mode. Your existing Cursor AI subscription is used directly." },
              { q: "Where does the sidebar appear?", a: "In the Cursor Activity Bar on the left, as an AgentScaffold icon." },
              { q: "Can I disable it per workspace?", a: "Yes, through Cursor's Extension workspace settings panel." },
              { q: "What is the .cursorrules file?", a: "A structured rules file Cursor reads to align its AI model with your project's coding standards." },
            ]
          },
          continue: {
            id: "continue",
            icon: "🧩",
            color: "#a78bfa",
            accent: "rgba(167,139,250,0.1)",
            border: "rgba(167,139,250,0.3)",
            name: "Continue.dev Plugin",
            tagline: "AgentScaffold powers Continue.dev context providers",
            type: "VS Code / JetBrains Plugin",
            developer: "AgentScaffold Team",
            version: "1.0.0",
            shortDesc: "Registers AgentScaffold as a native contextProvider inside Continue.dev, feeding repository intelligence directly into AI chat context.",
            overview: "The Continue.dev Plugin integrates AgentScaffold's Repository Intelligence Engine as a registered contextProvider inside your Continue.dev configuration. When you open the Continue AI chat panel in VS Code or JetBrains, the plugin automatically injects structured repository context from AgentScaffold's Project Knowledge Model into every prompt — making your AI assistant deeply aware of your codebase architecture, conventions, and active tasks.",
            why: "Continue.dev is a powerful open-source AI coding assistant. Without proper context, it answers generic questions. With AgentScaffold's contextProvider, every AI response is grounded in your actual repository structure, making it dramatically more relevant.",
            capabilities: ["contextProvider Registration — Auto-injects repository context into Continue.dev prompts", "Custom Slash Commands — /scaffold, /update-scaffold, /validate-scaffold", "Prompt Templates — Pre-built prompts aligned with your project conventions", "Repository Awareness — Continue.dev AI knows your file structure and tech stack", "State Sync — Context updates automatically when files change", "JetBrains Support — Works in IntelliJ, PyCharm, WebStorm, and others"],
            installSteps: ["Install the AgentScaffold Continue Plugin from VS Code Marketplace", "Open your Continue config.json file", "The plugin auto-registers agentscaffold as a contextProvider", "Restart VS Code / JetBrains", "Open Continue.dev AI panel", "AgentScaffold context loads automatically on chat open"],
            uxFlow: ["Install Plugin", "Config Auto-Updated", "Open Continue Panel", "Context Injected", "AI Prompt Sent", "Repository-Aware Response Returned"],
            faqs: [
              { q: "Do I need to manually edit config.json?", a: "No. The plugin registers the contextProvider automatically on installation." },
              { q: "Does it work in JetBrains?", a: "Yes. The plugin supports both VS Code and JetBrains IDEs." },
              { q: "What context does it inject?", a: "File tree summary, tech stack, active conventions, open TODOs, and architecture notes from the Project Knowledge Model." },
              { q: "Does it slow down AI responses?", a: "No. Context is pre-compiled at workspace load. Injection is instant." },
            ]
          },
          windsurf: {
            id: "windsurf",
            icon: "🌊",
            color: "#34d399",
            accent: "rgba(52,211,153,0.1)",
            border: "rgba(52,211,153,0.3)",
            name: "Windsurf Plugin",
            tagline: "Repository intelligence built into Windsurf Cascade",
            type: "Windsurf IDE Plugin",
            developer: "AgentScaffold Team",
            version: "1.0.0",
            shortDesc: "Connects AgentScaffold's Repository Intelligence Engine with Windsurf's Cascade AI engine for deeply project-aware coding assistance.",
            overview: "The Windsurf Plugin embeds AgentScaffold directly into the Windsurf IDE environment, feeding its Cascade AI engine with repository-specific knowledge from AgentScaffold's Project Knowledge Model. This integration ensures that every Cascade conversation, code suggestion, and multi-file edit is grounded in your project's actual architecture, conventions, and business rules.",
            why: "Windsurf's Cascade engine is designed for deep, multi-step coding tasks. With AgentScaffold's plugin, Cascade gains repository-level awareness — understanding not just the current file but your entire project's structure, conventions, and how different components relate to each other.",
            capabilities: ["Cascade Context Enrichment — Feeds project knowledge into Cascade AI prompts", ".windsurfrules Generation — Creates tailored rule files for Windsurf", "Real-Time Monitoring — Detects file changes and suggests scaffold updates", "Scaffold Validation — Ensures rules files stay aligned with codebase", "Diagnostics — Configuration and permission health reporting", "Settings Panel — Full plugin configuration inside Windsurf preferences"],
            installSteps: ["Open Windsurf IDE", "Navigate to Extensions panel", "Search for AgentScaffold", "Click Install", "Reload Windsurf", "Open a project workspace", "Cascade AI receives repository context automatically"],
            uxFlow: ["Install Plugin", "Open Workspace", "Repository Detected", "PKM Built", "Cascade Context Updated", "Start Coding with Full Context"],
            faqs: [
              { q: "Does this work with Cascade's multi-file edits?", a: "Yes. Repository context makes multi-file edits significantly more accurate." },
              { q: "What is the .windsurfrules file?", a: "A rules file Windsurf reads to align Cascade's understanding with your project conventions." },
              { q: "Can I use it offline?", a: "Yes. Repository analysis and rule file generation work fully offline." },
              { q: "How do I update my scaffold after changes?", a: "Click 'Update Scaffold' in the plugin panel or the status bar widget." },
            ]
          },
          codex: {
            id: "codex",
            icon: "🔮",
            color: "#f59e0b",
            accent: "rgba(245,158,11,0.1)",
            border: "rgba(245,158,11,0.3)",
            name: "Codex / AGY Plugin",
            tagline: "AgentScaffold as a native AGY extension",
            type: "Codex / AGY Plugin Adapter",
            developer: "AgentScaffold Team",
            version: "1.0.0",
            shortDesc: "Register AgentScaffold as a local plugin inside the Codex / AGY development environment for native scaffold generation and repository intelligence.",
            overview: "The Codex / AGY Plugin registers AgentScaffold as a first-class local plugin within the AGY (Antigravity) development system. It exposes scaffold generation, repository intelligence queries, update commands, and diagnostic checks as native AGY plugin actions — making AgentScaffold feel like a built-in capability of your AGY workspace rather than an external tool.",
            why: "AGY developers work in an environment designed for agentic, context-rich development. AgentScaffold's plugin brings structured project knowledge directly into that environment, ensuring that every agent invocation is grounded in accurate, up-to-date project conventions and architectural understanding.",
            capabilities: ["Native AGY Plugin Registration — Appears as a first-class plugin in your AGY workspace", "AGENTS.md Generation — Creates the master rules file for AGY agents", "Repository Intelligence Commands — Query tech stack, file structure, and conventions", "Update Commands — agentscaffold update refreshes rules on architecture changes", "Audit Rules — Validates AGENTS.md against current repository state", "Diagnostic Checks — Verifies AGY plugin paths and permission configurations"],
            installSteps: ["Open your AGY terminal environment", "Run: agy plugin install agentscaffold", "AGY registers the plugin automatically", "Open a repository workspace", "Run: agy agentscaffold analyze", "AGENTS.md is generated in your project root"],
            uxFlow: ["Install Plugin via AGY", "Open Repository", "Plugin Registers", "Repository Analyzed", "AGENTS.md Created", "AGY Agents Use Rules", "Continuously Updated"],
            faqs: [
              { q: "Is this different from the CLI?", a: "Yes. The AGY plugin is a native adapter that integrates with the AGY plugin system rather than running as a standalone CLI tool." },
              { q: "What is AGENTS.md?", a: "A structured rules file that AGY agents read to understand your project's architecture and conventions." },
              { q: "Can I use both the CLI and the AGY plugin?", a: "Yes. They share the same AgentScaffold core and produce compatible rule files." },
              { q: "Do I need an API key?", a: "No. The plugin uses your existing AGY environment. No external key required." },
            ]
          }
        };

        type PluginId = keyof typeof PLUGINS_DATA;
        const plugin = selectedPluginId ? PLUGINS_DATA[selectedPluginId as PluginId] : null;

        if (plugin) {
          // ── PLUGIN DETAIL PAGE ──────────────────────────────────────
          return (
            <section className="section-block doc-page-view" style={{ maxWidth: '960px', margin: '0 auto' }}>
              {/* Back Button */}
              <div style={{ marginBottom: '32px' }}>
                <button
                  onClick={() => { setSelectedPluginId(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#cbd5e1', padding: '8px 18px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  ← Back to Marketplace
                </button>
              </div>

              {/* Hero */}
              <div style={{ background: plugin.accent, border: `1px solid ${plugin.border}`, borderRadius: '20px', padding: '40px', marginBottom: '40px', display: 'flex', alignItems: 'flex-start', gap: '28px', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '64px', lineHeight: 1 }}>{plugin.icon}</div>
                <div style={{ flex: 1, minWidth: '260px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <h2 style={{ margin: 0, color: plugin.color, fontSize: '26px' }}>{plugin.name}</h2>
                    <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: '#cbd5e1', padding: '3px 10px', borderRadius: '20px' }}>v{plugin.version}</span>
                  </div>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0 4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{plugin.type} · by {plugin.developer}</p>
                  <p style={{ color: '#cbd5e1', fontSize: '15px', lineHeight: 1.6, margin: '16px 0 24px' }}>{plugin.shortDesc}</p>
                  <button style={{ background: `linear-gradient(135deg, ${plugin.color}, ${plugin.color}aa)`, border: 'none', color: '#0b0c10', padding: '12px 28px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '14px' }}>
                    Install {plugin.type.includes('Extension') ? 'Extension' : 'Plugin'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

                {/* Overview */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
                  <h3 style={{ color: '#fff', marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '20px' }}>📖 What is this {plugin.type.includes('Extension') ? 'Extension' : 'Plugin'}?</h3>
                  <p style={{ color: '#8a91a0', lineHeight: 1.8, fontSize: '14px', margin: '0 0 20px' }}>{plugin.overview}</p>
                  <div style={{ background: `${plugin.accent}`, border: `1px solid ${plugin.border}`, borderRadius: '12px', padding: '20px' }}>
                    <strong style={{ color: plugin.color, display: 'block', marginBottom: '8px' }}>💡 Why developers install it</strong>
                    <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: 1.7, margin: 0 }}>{plugin.why}</p>
                  </div>
                </div>

                {/* Capabilities */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
                  <h3 style={{ color: '#fff', marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '20px' }}>🚀 What you get</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
                    {plugin.capabilities.map((cap: string, i: number) => {
                      const [title, ...rest] = cap.split(' — ');
                      return (
                        <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '10px', padding: '16px' }}>
                          <strong style={{ color: plugin.color, fontSize: '13px', display: 'block', marginBottom: '4px' }}>{title}</strong>
                          <span style={{ color: '#8a91a0', fontSize: '12px', lineHeight: 1.5 }}>{rest.join(' — ')}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Visual Installation Guide */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
                  <h3 style={{ color: '#fff', marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '28px' }}>📥 How to Install</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                    {plugin.installSteps.map((step: string, i: number) => (
                      <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: plugin.accent, border: `2px solid ${plugin.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: plugin.color, fontWeight: 'bold', fontSize: '13px', flexShrink: 0 }}>{i + 1}</div>
                          {i < plugin.installSteps.length - 1 && <div style={{ width: '2px', flex: '1', minHeight: '28px', background: `${plugin.border}`, margin: '4px 0' }} />}
                        </div>
                        <div style={{ paddingBottom: i < plugin.installSteps.length - 1 ? '16px' : 0 }}>
                          <p style={{ color: '#cbd5e1', margin: '4px 0', fontSize: '14px', lineHeight: 1.5 }}>{step}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* First-Time UX Flow */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
                  <h3 style={{ color: '#fff', marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '24px' }}>🎯 What happens after you install</h3>
                  <p style={{ color: '#8a91a0', fontSize: '13px', marginBottom: '24px' }}>Here's exactly what you'll experience the first time you open a project after installation:</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                    {plugin.uxFlow.map((step: string, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ background: i === plugin.uxFlow.length - 1 ? 'rgba(39,201,63,0.15)' : plugin.accent, border: `1px solid ${i === plugin.uxFlow.length - 1 ? '#27c93f' : plugin.border}`, color: i === plugin.uxFlow.length - 1 ? '#27c93f' : plugin.color, padding: '8px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                          {step}
                        </div>
                        {i < plugin.uxFlow.length - 1 && <span style={{ color: '#4b5563', fontSize: '16px' }}>→</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* IDE Mockup */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
                  <h3 style={{ color: '#fff', marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '24px' }}>🖥️ What you'll see in your IDE</h3>
                  <div style={{ background: '#0d0d10', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', fontFamily: 'monospace' }}>
                    {/* Title bar */}
                    <div style={{ background: '#1a1a20', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f56' }} />
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffbd2e' }} />
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#27c93f' }} />
                      <span style={{ color: '#4b5563', fontSize: '11px', marginLeft: '12px' }}>{plugin.name} · Sidebar Panel</span>
                    </div>
                    {/* Sidebar content mockup */}
                    <div style={{ display: 'flex', height: '240px' }}>
                      <div style={{ width: '200px', borderRight: '1px solid rgba(255,255,255,0.05)', padding: '12px', background: '#111115' }}>
                        <p style={{ color: plugin.color, fontSize: '11px', fontWeight: 'bold', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>AgentScaffold</p>
                        {['Repository', 'Insights', 'Generate', 'Update', 'Validate', 'Diagnostics', 'Settings'].map((item, i) => (
                          <div key={i} style={{ padding: '6px 8px', borderRadius: '4px', color: i === 0 ? plugin.color : '#6b7280', fontSize: '12px', background: i === 0 ? plugin.accent : 'transparent', marginBottom: '2px', cursor: 'pointer' }}>
                            {item}
                          </div>
                        ))}
                      </div>
                      <div style={{ flex: 1, padding: '16px' }}>
                        <p style={{ color: '#4b5563', fontSize: '10px', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Repository Dashboard</p>
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                          {['TypeScript', 'React', 'Node.js', 'PostgreSQL'].map((t, i) => (
                            <span key={i} style={{ background: plugin.accent, border: `1px solid ${plugin.border}`, color: plugin.color, padding: '3px 8px', borderRadius: '4px', fontSize: '11px' }}>{t}</span>
                          ))}
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '6px', padding: '10px', marginBottom: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <p style={{ color: '#cbd5e1', fontSize: '11px', margin: 0 }}>Scaffold Status: <span style={{ color: '#27c93f' }}>Up to date</span></p>
                        </div>
                        <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '6px', padding: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                          <p style={{ color: '#cbd5e1', fontSize: '11px', margin: 0 }}>Last analyzed: <span style={{ color: '#8a91a0' }}>2 minutes ago</span></p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FAQ */}
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '32px' }}>
                  <h3 style={{ color: '#fff', marginTop: 0, borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px', marginBottom: '20px' }}>❓ Frequently Asked Questions</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {plugin.faqs.map((faq: {q: string, a: string}, i: number) => (
                      <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '10px', padding: '16px 20px' }}>
                        <strong style={{ color: '#ffffff', fontSize: '13px', display: 'block', marginBottom: '6px' }}>{faq.q}</strong>
                        <span style={{ color: '#8a91a0', fontSize: '13px', lineHeight: 1.6 }}>{faq.a}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </section>
          );
        }

        // ── MARKETPLACE HUB ─────────────────────────────────────────
        return (
          <section className="section-block">
            {/* Marketplace Hero */}
            <div className="section-header">
              <span className="badge">EXTENSIONS & PLUGINS</span>
              <h2>Extensions & Plugins Marketplace</h2>
              <p className="section-sub">Install AgentScaffold directly into the tools you already use. No context switching. No browser tabs. Just pure native intelligence.</p>
            </div>

            {/* Search bar (decorative) */}
            <div style={{ maxWidth: '560px', margin: '0 auto 56px', position: 'relative' }}>
              <input
                readOnly
                placeholder="🔍  Search extensions & plugins..."
                style={{ width: '100%', padding: '14px 20px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#8a91a0', fontSize: '14px', boxSizing: 'border-box', cursor: 'default' }}
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                {['All', 'IDE Extensions', 'CLI Plugins', 'AI Assistants'].map((tag, i) => (
                  <span key={i} style={{ padding: '4px 14px', background: i === 0 ? 'rgba(0,229,255,0.1)' : 'rgba(255,255,255,0.03)', border: i === 0 ? '1px solid #00e5ff' : '1px solid rgba(255,255,255,0.07)', color: i === 0 ? '#00e5ff' : '#8a91a0', borderRadius: '20px', fontSize: '12px', cursor: 'pointer' }}>{tag}</span>
                ))}
              </div>
            </div>

            {/* Plugin Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', maxWidth: '1100px', margin: '0 auto', padding: '0 24px' }}>
              {(Object.values(PLUGINS_DATA) as typeof PLUGINS_DATA[PluginId][]).map((p) => (
                <div
                  key={p.id}
                  onClick={() => { setSelectedPluginId(p.id as any); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${p.border}`, borderRadius: '18px', padding: '28px', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', display: 'flex', flexDirection: 'column', gap: '16px', boxShadow: `0 4px 30px ${p.accent}` }}
                  onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 12px 40px ${p.accent}`; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = ''; (e.currentTarget as HTMLDivElement).style.boxShadow = `0 4px 30px ${p.accent}`; }}
                >
                  {/* Card Header */}
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                    <div style={{ fontSize: '36px', lineHeight: 1, background: p.accent, borderRadius: '12px', padding: '10px', border: `1px solid ${p.border}` }}>{p.icon}</div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: '0 0 4px', color: '#ffffff', fontSize: '16px' }}>{p.name}</h3>
                      <p style={{ margin: 0, color: '#6b7280', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{p.type}</p>
                    </div>
                  </div>

                  {/* Description */}
                  <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: 1.6, margin: 0, flex: 1 }}>{p.shortDesc}</p>

                  {/* Key capabilities (first 3) */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {p.capabilities.slice(0, 3).map((cap: string, i: number) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '5px', height: '5px', borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                        <span style={{ color: '#cbd5e1', fontSize: '12px' }}>{cap.split(' — ')[0]}</span>
                      </div>
                    ))}
                    {p.capabilities.length > 3 && (
                      <span style={{ color: '#6b7280', fontSize: '11px', paddingLeft: '13px' }}>+{p.capabilities.length - 3} more capabilities</span>
                    )}
                  </div>

                  {/* Action Button */}
                  <button style={{ width: '100%', padding: '11px', background: `linear-gradient(135deg, ${p.color}22, ${p.color}11)`, border: `1px solid ${p.border}`, color: p.color, borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px', marginTop: '4px' }}>
                    Learn More & Install →
                  </button>
                </div>
              ))}
            </div>

            {/* Why section */}
            <div style={{ maxWidth: '900px', margin: '64px auto 0', padding: '0 24px 48px' }}>
              <h3 style={{ textAlign: 'center', color: '#fff', marginBottom: '32px' }}>Why use Extensions & Plugins instead of the website?</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                {[
                  { icon: '🏠', title: 'Stay in your IDE', desc: 'Never open a browser or switch applications. Everything happens inside your editor.' },
                  { icon: '⚡', title: 'One-click actions', desc: 'Generate, update, and validate scaffold files with a single click or keyboard shortcut.' },
                  { icon: '🔍', title: 'Auto-detection', desc: 'Your repository is detected and analyzed automatically every time you open a workspace.' },
                  { icon: '🔄', title: 'Live monitoring', desc: 'The plugin monitors your codebase and notifies you when scaffold files need updating.' },
                ].map((item, i) => (
                  <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '14px', padding: '24px', textAlign: 'center' }}>
                    <div style={{ fontSize: '28px', marginBottom: '12px' }}>{item.icon}</div>
                    <strong style={{ color: '#fff', display: 'block', marginBottom: '8px', fontSize: '14px' }}>{item.title}</strong>
                    <span style={{ color: '#8a91a0', fontSize: '13px', lineHeight: 1.5 }}>{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>

          </section>
        );
      })()}



      {/* Use via MCP / IDE Docs Page */}
      {currentView === "mcp-docs" && (
        <section className="section-block doc-page-view">
          <div className="section-header">
            <span className="badge">IDE INTEGRATION</span>
            <h2>Model Context Protocol (MCP) Server</h2>
            <p className="section-sub">Learn how AgentScaffold collaborates directly with your IDE's AI assistant through MCP.</p>
          </div>

          <div className="detailed-docs-content" style={{ display: 'flex', flexDirection: 'column', gap: '48px', maxWidth: '1000px', margin: '0 auto', textAlign: 'left' }}>
            
            {/* Section 1: The Two Modes Toggle & Visual Flowchart */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '24px' }}>💡 Explain the Two Generation Modes</h3>
              <p style={{ color: '#8a91a0', lineHeight: '1.7', marginBottom: '24px' }}>
                AgentScaffold runs in two different modes. Select a mode below to view its visual pipeline:
              </p>

              <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                <button 
                  onClick={() => setInteractiveMode("host_ai")}
                  style={{
                    flex: '1',
                    background: interactiveMode === "host_ai" ? 'linear-gradient(135deg, #00e5ff 0%, #00a5bb 100%)' : 'rgba(255,255,255,0.02)',
                    border: interactiveMode === "host_ai" ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    color: interactiveMode === "host_ai" ? '#0b0c10' : '#ffffff',
                    padding: '16px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ fontSize: '18px', marginBottom: '4px' }}>🤖 Host AI Mode (Recommended)</div>
                  <div style={{ fontSize: '12px', opacity: '0.8' }}>Uses your existing IDE AI subscription (No API key required)</div>
                </button>

                <button 
                  onClick={() => setInteractiveMode("external_api")}
                  style={{
                    flex: '1',
                    background: interactiveMode === "external_api" ? 'linear-gradient(135deg, #704cff 0%, #512da8 100%)' : 'rgba(255,255,255,0.02)',
                    border: interactiveMode === "external_api" ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    color: '#ffffff',
                    padding: '16px',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ fontSize: '18px', marginBottom: '4px' }}>🌐 External API Mode</div>
                  <div style={{ fontSize: '12px', opacity: '0.8' }}>Direct provider API calls (Requires your own API Key)</div>
                </button>
              </div>

              {/* Mode Visual Workflow */}
              <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '24px', position: 'relative' }}>
                <p style={{ fontSize: '11px', color: '#8a91a0', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>Interactive Flow Pipeline (Click highlighted boxes to inspect)</p>
                
                {interactiveMode === "host_ai" ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '12px', fontFamily: 'monospace', fontSize: '13px' }}>
                    <div style={{ padding: '8px 12px', border: '1px solid #333', borderRadius: '6px', color: '#cbd5e1' }}>You</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', border: '1px solid #333', borderRadius: '6px', color: '#cbd5e1' }}>IDE (Claude Code/Cursor)</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', border: '1px solid #00e5ff', borderRadius: '6px', color: '#00e5ff' }}>AgentScaffold MCP</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div 
                      onClick={() => setClickedFlowComponent("rie")}
                      style={{ padding: '10px 14px', background: clickedFlowComponent === "rie" ? '#00e5ff' : 'rgba(0,229,255,0.1)', border: '1px solid #00e5ff', borderRadius: '6px', color: clickedFlowComponent === "rie" ? '#000' : '#ffffff', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      Repository Intelligence Engine 🔍
                    </div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div 
                      onClick={() => setClickedFlowComponent("pkm")}
                      style={{ padding: '10px 14px', background: clickedFlowComponent === "pkm" ? '#00e5ff' : 'rgba(0,229,255,0.1)', border: '1px solid #00e5ff', borderRadius: '6px', color: clickedFlowComponent === "pkm" ? '#000' : '#ffffff', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      Project Knowledge Model 🧠
                    </div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', border: '1px solid #333', borderRadius: '6px', color: '#cbd5e1' }}>Host LLM</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', background: 'rgba(39,201,63,0.1)', border: '1px solid #27c93f', borderRadius: '6px', color: '#27c93f' }}>Plugins Generated</div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '12px', fontFamily: 'monospace', fontSize: '13px' }}>
                    <div style={{ padding: '8px 12px', border: '1px solid #333', borderRadius: '6px', color: '#cbd5e1' }}>You</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', border: '1px solid #704cff', borderRadius: '6px', color: '#704cff' }}>AgentScaffold CLI</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div 
                      onClick={() => setClickedFlowComponent("rie")}
                      style={{ padding: '10px 14px', background: clickedFlowComponent === "rie" ? '#704cff' : 'rgba(112,76,255,0.1)', border: '1px solid #704cff', borderRadius: '6px', color: clickedFlowComponent === "rie" ? '#fff' : '#ffffff', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      Repository Intelligence Engine 🔍
                    </div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', border: '1px solid #333', borderRadius: '6px', color: '#cbd5e1' }}>Prompt Builder</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', border: '1px solid #704cff', borderRadius: '6px', color: '#704cff' }}>Gemini/OpenAI (Key Required)</div>
                    <div style={{ color: '#8a91a0' }}>➔</div>
                    <div style={{ padding: '8px 12px', background: 'rgba(39,201,63,0.1)', border: '1px solid #27c93f', borderRadius: '6px', color: '#27c93f' }}>Plugins Generated</div>
                  </div>
                )}

                {/* Workflow Explanations */}
                {clickedFlowComponent === "rie" && (
                  <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: '4px solid #00e5ff' }}>
                    <strong style={{ color: '#ffffff', display: 'block', marginBottom: '4px' }}>🔍 Repository Intelligence Engine</strong>
                    <span style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>
                      AgentScaffold does not just run basic regex file searches. The Repository Intelligence Engine analyzes project boundaries, active package specifications, microservices layers, development scripts, and existing documentation to map out a complete architectural representation.
                    </span>
                  </div>
                )}

                {clickedFlowComponent === "pkm" && (
                  <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', borderLeft: '4px solid #00e5ff' }}>
                    <strong style={{ color: '#ffffff', display: 'block', marginBottom: '4px' }}>🧠 Project Knowledge Model (PKM)</strong>
                    <span style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>
                      The compiled representation of your repository. Instead of sending raw code logs, it structures your files layout, technology stack, conventions, planned tasks, and local workflow actions. The Host AI reads this model to write rules files aligned with your codebase design.
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Section 2: Comparison Section */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>⚖️ Generation Modes Comparison</h3>
              <table style={{ width: '100%', borderCollapse: 'collapse', color: '#cbd5e1', fontSize: '13px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#ffffff', textAlign: 'left' }}>
                    <th style={{ padding: '12px 8px' }}>Feature</th>
                    <th style={{ padding: '12px 8px', color: '#00e5ff' }}>Host AI Mode</th>
                    <th style={{ padding: '12px 8px', color: '#704cff' }}>External API Mode</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>AI Costs</td>
                    <td style={{ padding: '12px 8px' }}>✓ Uses existing IDE subscription (Free)</td>
                    <td style={{ padding: '12px 8px' }}>Uses your model provider API key (Pay-as-you-go)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>Key Requirement</td>
                    <td style={{ padding: '12px 8px' }}>No API keys needed</td>
                    <td style={{ padding: '12px 8px' }}>Requires Google/OpenAI/Anthropic API Key</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>Compatibility</td>
                    <td style={{ padding: '12px 8px' }}>Requires MCP-supported IDE (Cursor, Claude Code, Windsurf)</td>
                    <td style={{ padding: '12px 8px' }}>Works everywhere, including basic terminals & CI/CD</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>Generation Engine</td>
                    <td style={{ padding: '12px 8px' }}>Your IDE's LLM assistant compiles scaffold files</td>
                    <td style={{ padding: '12px 8px' }}>AgentScaffold core calls provider directly to build rules</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>Consistency</td>
                    <td style={{ padding: '12px 8px' }}>Highly contextual (dependent on active prompt context)</td>
                    <td style={{ padding: '12px 8px' }}>100% consistent across all machines</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Section 3: Interactive Architecture Explorer */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>🔍 Interactive Architecture Explorer</h3>
              <p style={{ color: '#8a91a0', lineHeight: '1.7', marginBottom: '20px' }}>
                Explore the two primary architectural pillars of AgentScaffold:
              </p>

              <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
                <button 
                  onClick={() => setActiveExplorerTab("rie")}
                  style={{
                    background: activeExplorerTab === "rie" ? '#ffffff' : 'transparent',
                    border: 'none',
                    color: activeExplorerTab === "rie" ? '#0b0c10' : '#8a91a0',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  1. Repository Intelligence Engine (RIE)
                </button>
                <button 
                  onClick={() => setActiveExplorerTab("pkm")}
                  style={{
                    background: activeExplorerTab === "pkm" ? '#ffffff' : 'transparent',
                    border: 'none',
                    color: activeExplorerTab === "pkm" ? '#0b0c10' : '#8a91a0',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                  }}
                >
                  2. Project Knowledge Model (PKM)
                </button>
              </div>

              {activeExplorerTab === "rie" ? (
                <div>
                  <h4 style={{ color: '#ffffff', marginBottom: '12px' }}>Repository Intelligence Engine Pipeline Stages</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    {[
                      { t: "🔍 Static Scan", d: "Recursively maps all file headers and sizes, bypassing binaries and node_modules." },
                      { t: "📦 Dependency Scanner", d: "Inspects package.json, requirements.txt, or Cargo.toml to identify active package versions." },
                      { t: "⚙️ Framework Detector", d: "Auto-detects active tech stack configurations (React, FastAPI, Docker, nextjs)." },
                      { t: "⛓️ Architecture Analyzer", d: "Identifies codebase patterns, layered MVC bounds, microservices layers, or monorepos." },
                      { t: "📝 Workflow Inference", d: "Detects scripts to run, build, compile, test, or deploy the application." },
                      { t: "📖 Doc Auditer", d: "Finds existing markdown setup files and maps documentation gaps." }
                    ].map((stage, idx) => (
                      <div key={idx} style={{ background: 'rgba(255,255,255,0.01)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)' }}>
                        <strong style={{ color: '#00e5ff', fontSize: '14px', display: 'block', marginBottom: '6px' }}>{stage.t}</strong>
                        <span style={{ color: '#8a91a0', fontSize: '12px', lineHeight: '1.5', display: 'block' }}>{stage.d}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <h4 style={{ color: '#ffffff', marginBottom: '12px' }}>Project Knowledge Model Context Objects</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    {[
                      { id: "repo", t: "RepositoryContext", d: "Git active branch, total file count, project name, structural layout tree." },
                      { id: "tech", t: "TechnologyContext", d: "Languages, framework bounds, data stores, library dependency lists." },
                      { id: "arch", t: "ArchitectureContext", d: "Inferred design style, application boundaries, directories map." },
                      { id: "conv", t: "ConventionContext", d: "Format parameters, linter rules, style definitions, naming standards." },
                      { id: "skill", t: "SkillContext", d: "Custom-planned universal debug skills and repository-specific actions." },
                      { id: "work", t: "WorkflowContext", d: "Commands list for compiling, testing, running, and configuring projects." }
                    ].map((ctx) => (
                      <div 
                        key={ctx.id} 
                        onClick={() => setActivePkmContext(ctx.id)}
                        style={{ 
                          background: activePkmContext === ctx.id ? 'rgba(0,229,255,0.1)' : 'rgba(255,255,255,0.01)', 
                          padding: '16px', 
                          borderRadius: '8px', 
                          border: activePkmContext === ctx.id ? '1px solid #00e5ff' : '1px solid rgba(255,255,255,0.03)',
                          cursor: 'pointer'
                        }}
                      >
                        <strong style={{ color: '#ffffff', fontSize: '14px', display: 'block', marginBottom: '6px' }}>{ctx.t}</strong>
                        <span style={{ color: '#8a91a0', fontSize: '12px', lineHeight: '1.5', display: 'block' }}>{ctx.d}</span>
                      </div>
                    ))}
                  </div>
                  {activePkmContext && (
                    <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(0,229,255,0.03)', border: '1px solid rgba(0,229,255,0.2)', borderRadius: '8px', fontSize: '13px' }}>
                      {activePkmContext === "repo" && "💡 Host AI uses RepositoryContext to determine path conventions and files organization boundaries."}
                      {activePkmContext === "tech" && "💡 Host AI uses TechnologyContext to prevent suggesting code libraries or databases not loaded in project."}
                      {activePkmContext === "arch" && "💡 Host AI uses ArchitectureContext to ensure it respects microservice boundaries and does not pollute layered structures."}
                      {activePkmContext === "conv" && "💡 Host AI uses ConventionContext to align syntax styling, bracket spacing, variables structures, and naming formatting."}
                      {activePkmContext === "skill" && "💡 Host AI uses SkillContext to load custom terminal helper commands (like /investigate or /update)."}
                      {activePkmContext === "work" && "💡 Host AI uses WorkflowContext to run tests or build pipelines automatically when compile actions fail."}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Section 4: RIE vs Traditional Scanner */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>🏗️ RIE vs. Traditional Scanners</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <h4 style={{ color: '#ff4444', marginBottom: '12px' }}>❌ Traditional Tools</h4>
                  <div style={{ fontFamily: 'monospace', fontSize: '12px', color: '#8a91a0', lineHeight: '2' }}>
                    Repository ➔ Basic Scanner ➔ Raw JSON
                  </div>
                  <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', marginTop: '12px' }}>
                    Basic scanners output raw directory trees and file sizes. The LLM must guess architecture models, conventions, and database models, resulting in coding style drifts.
                  </p>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <h4 style={{ color: '#00e5ff', marginBottom: '12px' }}>✓ AgentScaffold</h4>
                  <div style={{ fontFamily: 'monospace', fontSize: '12px', color: '#00e5ff', lineHeight: '2' }}>
                    Repository ➔ Intelligence Engine (RIE) ➔ Project Knowledge Model (PKM) ➔ Host AI
                  </div>
                  <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', marginTop: '12px' }}>
                    The RIE models project architectures and rules deterministically, compiling a reusable domain PKM. The Host AI loads this context, generating highly aligned development scaffolding.
                  </p>
                </div>
              </div>
            </div>

            {/* Section 5: PKM contexts cards */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>📦 Project Knowledge Model Contexts</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { id: "repo", t: "📁 Repository Context", c: "Active git branch mappings, workspace directories tree, and excluded file filters.", w: "Helps the AI understand layout patterns and ignore assets folders.", a: "Host AI reads it to target paths accurately." },
                  { id: "tech", t: "⚙️ Technology Context", c: "Active backend and frontend frameworks, language specs, database clients, and dependencies.", w: "Maps the technology stack limits.", a: "Prevents LLMs from writing code using invalid frameworks." },
                  { id: "arch", t: "🏗️ Architecture Context", c: "Design style layouts (MVC, monorepos, microservices) and folder purposes specifications.", w: "Represents overall codebase design layout.", a: "Ensures the AI preserves layered boundaries." },
                  { id: "conv", t: "📝 Convention Context", c: "Naming rules, formatting rules, linting configurations, and coding guidelines.", w: "Specifies syntax and coding patterns.", a: "Guarantees that the assistant writes code that fits linter parameters." },
                  { id: "skill", t: "⚡ Skill Context", c: "Planned diagnostic skills (like /investigate) and project-specific actions.", w: "Maintains lists of universal and custom developer tasks.", a: "Tutors the assistant on how to debug compiles failures." }
                ].map((item) => {
                  const isExpanded = expandedPkmCard === item.id;
                  return (
                    <div key={item.id} style={{ background: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.03)', overflow: 'hidden' }}>
                      <button 
                        onClick={() => setExpandedPkmCard(isExpanded ? null : item.id)}
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: 'none',
                          color: '#ffffff',
                          padding: '16px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}
                      >
                        <span>{item.t}</span>
                        <span>{isExpanded ? '−' : '+'}</span>
                      </button>
                      {isExpanded && (
                        <div style={{ padding: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', fontSize: '13px', color: '#8a91a0', lineHeight: '1.6' }}>
                          <p><strong>Contains:</strong> {item.c}</p>
                          <p style={{ marginTop: '8px' }}><strong>Why it matters:</strong> {item.w}</p>
                          <p style={{ marginTop: '8px' }}><strong>How the AI uses it:</strong> {item.a}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 6: MCP Concepts (Visual Card) */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>🔌 Model Context Protocol (MCP) Concepts</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <strong style={{ color: '#00e5ff', fontSize: '16px', display: 'block', marginBottom: '8px' }}>🛠️ MCP Tools</strong>
                  <span style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', display: 'block' }}>
                    Exposes goal-oriented functions that IDE assistants can call directly. Examples: <code>generate_agentscaffold()</code>, <code>update_agentscaffold()</code>, and <code>validate_scaffold()</code>.
                  </span>
                </div>
                
                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <strong style={{ color: '#704cff', fontSize: '16px', display: 'block', marginBottom: '8px' }}>📚 MCP Resources</strong>
                  <span style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', display: 'block' }}>
                    Provides static templates, universal skills codebases, style guides, and workflows patterns that the assistant reads to shape rules formats.
                  </span>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.01)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.03)' }}>
                  <strong style={{ color: '#ffffff', fontSize: '16px', display: 'block', marginBottom: '8px' }}>📝 MCP Prompts</strong>
                  <span style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6', display: 'block' }}>
                    Context templates that instruct the assistant on exactly when to invoke specific tools and how to apply the Project Knowledge Model rules.
                  </span>
                </div>
              </div>

              {/* Simple Flow Map */}
              <div style={{ marginTop: '24px', background: '#0b0c10', padding: '16px', borderRadius: '8px', textAlign: 'center', fontFamily: 'monospace', fontSize: '12px', color: '#8a91a0' }}>
                User ➔ Prompt ➔ Resources ➔ Tools ➔ Repository Intelligence ➔ Scaffold rules
              </div>
            </div>

            {/* Section 7: Animated/Interactive Timeline steps */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>⏳ What happens when I type 'Generate AgentScaffold'?</h3>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginBottom: '20px' }}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
                  <button 
                    key={step} 
                    onClick={() => setActiveTimelineStep(step)}
                    style={{
                      flex: '1',
                      background: activeTimelineStep === step ? '#00e5ff' : 'rgba(255,255,255,0.02)',
                      border: 'none',
                      color: activeTimelineStep === step ? '#0b0c10' : '#ffffff',
                      padding: '8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    Step {step}
                  </button>
                ))}
              </div>

              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px', borderLeft: '4px solid #00e5ff', minHeight: '100px' }}>
                {activeTimelineStep === 1 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 1: User request</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>You type: <code>"Generate AgentScaffold rules for this project"</code> inside Cursor chat or Claude Code CLI.</p>
                  </div>
                )}
                {activeTimelineStep === 2 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 2: Intent understanding</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>The IDE's AI assistant parses your prompt and recognizes it has access to AgentScaffold MCP capabilities.</p>
                  </div>
                )}
                {activeTimelineStep === 3 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 3: Tools discovery</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>The assistant checks list of exposed MCP schemas and targets the <code>generate_agentscaffold</code> tool.</p>
                  </div>
                )}
                {activeTimelineStep === 4 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 4: Tool execution</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>The assistant executes <code>generate_agentscaffold(project_path)</code> over the Stdio RPC server bridge.</p>
                  </div>
                )}
                {activeTimelineStep === 5 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 5: Codebase analysis</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>AgentScaffold's Repository Intelligence Engine (RIE) scans your directory and dependencies locally.</p>
                  </div>
                )}
                {activeTimelineStep === 6 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 6: PKM compiled</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>The RIE structures its findings into a rich, structured Project Knowledge Model (PKM) graph.</p>
                  </div>
                )}
                {activeTimelineStep === 7 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 7: Context consumption</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>The assistant receives the serialized PKM context and reads mapped skills, directories, and tech boundaries.</p>
                  </div>
                )}
                {activeTimelineStep === 8 && (
                  <div>
                    <h4 style={{ color: '#ffffff', marginBottom: '6px' }}>Step 8: Scaffolding written</h4>
                    <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>The assistant writes configuration files (like <code>.cursorrules</code> or <code>CLAUDE.md</code>) to disk, ready to use!</p>
                  </div>
                )}
              </div>
            </div>

            {/* Section 8: Auto Detection UX */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>🖥️ Auto-Detection Onboarding screens</h3>
              <p style={{ color: '#8a91a0', lineHeight: '1.7', marginBottom: '20px' }}>
                When you run <code>agentscaffold configure</code>, the wizard scans system folders and presents recommendations matching capabilities:
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div style={{ background: '#0b0c10', border: '1px solid rgba(0,229,255,0.2)', borderRadius: '12px', padding: '20px', fontFamily: 'monospace', fontSize: '12px' }}>
                  <p style={{ color: '#00e5ff' }}>Detected: ✓ Cursor ✓ Claude Code</p>
                  <p style={{ color: '#ffffff', marginTop: '10px' }}>Recommendation: Use your existing editor subscription (Host AI Mode).</p>
                  <p style={{ color: '#8a91a0', marginTop: '10px' }}>Enable Host AI Mode? [Y/N]: Y</p>
                </div>

                <div style={{ background: '#0b0c10', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px', fontFamily: 'monospace', fontSize: '12px' }}>
                  <p style={{ color: '#8a91a0' }}>Detected: ✓ Continue.dev</p>
                  <p style={{ color: '#ff5f56', marginTop: '10px' }}>⚠️ Host AI generation capability not detected.</p>
                  <p style={{ color: '#ffffff', marginTop: '10px' }}>Recommendation: Use External API Mode.</p>
                  <p style={{ color: '#8a91a0', marginTop: '10px' }}>Configure Provider? [Y/N]: Y</p>
                </div>
              </div>
            </div>

            {/* Section 9: Installation Flow Pipeline */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>📥 Onboarding Pipeline</h3>
              <p style={{ color: '#8a91a0', lineHeight: '1.7', marginBottom: '20px' }}>Follow this pipeline to install AgentScaffold:</p>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', fontSize: '12px' }}>
                <div style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', color: '#fff' }}>1. pip install</div>
                <div style={{ color: '#8a91a0' }}>➔</div>
                <div style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', color: '#fff' }}>2. Environment Detection</div>
                <div style={{ color: '#8a91a0' }}>➔</div>
                <div style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', color: '#fff' }}>3. IDE Detection</div>
                <div style={{ color: '#8a91a0' }}>➔</div>
                <div style={{ padding: '6px 12px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', color: '#fff' }}>4. Host AI Check</div>
                <div style={{ color: '#8a91a0' }}>➔</div>
                <div style={{ padding: '6px 12px', background: 'rgba(0,229,255,0.1)', border: '1px solid #00e5ff', borderRadius: '4px', color: '#00e5ff' }}>5. Mode Recommendation</div>
                <div style={{ color: '#8a91a0' }}>➔</div>
                <div style={{ padding: '6px 12px', background: 'rgba(39,201,63,0.1)', border: '1px solid #27c93f', borderRadius: '4px', color: '#27c93f' }}>6. Ready</div>
              </div>

              {/* Step 0 Terminal module */}
              <div style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', padding: '24px', marginTop: '24px' }}>
                <h4 style={{ color: '#ffffff', marginBottom: '10px' }}>💻 Quick Terminal Setup:</h4>
                <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', color: '#a5d6ff', fontFamily: 'monospace' }}>
                  pip install keyring cryptography<br />
                  pip install agentscaffold<br />
                  agentscaffold configure
                </pre>
              </div>
            </div>

            {/* Platform Integration Guides (Tabs switcher) */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '20px' }}>🔌 Platform Integration Guides</h3>
              
              <div className="platform-tabs" style={{ display: 'flex', gap: '10px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px', marginBottom: '20px' }}>
                {["cursor", "claude", "codex", "continue", "windsurf"].map((platform) => (
                  <button 
                    key={platform} 
                    onClick={() => setMcpPlatformTab(platform as any)}
                    style={{
                      background: mcpPlatformTab === platform ? 'linear-gradient(135deg, #704cff 0%, #512da8 100%)' : 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.05)',
                      color: '#ffffff',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: mcpPlatformTab === platform ? 'bold' : 'normal',
                      textTransform: 'capitalize'
                    }}
                  >
                    {platform === "claude" ? "Claude Code" : platform === "codex" ? "Codex / AGY" : platform}
                  </button>
                ))}
              </div>

              {mcpPlatformTab === "cursor" && (
                <div>
                  <h4>Cursor Integration</h4>
                  <p style={{ color: '#8a91a0', margin: '8px 0 16px' }}>Cursor provides first-class support for custom MCP servers over Stdio processes.</p>
                  
                  <strong>Installation & Config:</strong>
                  <ul style={{ color: '#8a91a0', lineHeight: '1.7', margin: '8px 0 16px', paddingLeft: '20px' }}>
                    <li>Navigate to <strong>Cursor Settings &gt; Features &gt; MCP</strong>.</li>
                    <li>Click <strong>+ Add New MCP Server</strong>.</li>
                    <li>Set name to <code>agentscaffold</code>, type to <code>stdio</code>, and input:</li>
                  </ul>
                  <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', color: '#a5d6ff', fontFamily: 'monospace' }}>
                    Command: python<br />
                    Arguments: -m mcp.server
                  </pre>
                </div>
              )}

              {mcpPlatformTab === "claude" && (
                <div>
                  <h4>Claude Code Integration</h4>
                  <p style={{ color: '#8a91a0', margin: '8px 0 16px' }}>Claude Code CLI reads system MCP servers directly from settings JSON files.</p>
                  
                  <strong>Configuration:</strong>
                  <p style={{ color: '#8a91a0', margin: '8px 0' }}>Paste the following settings block into your global <code>~/.claude/mcp.json</code> configuration:</p>
                  <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', color: '#a5d6ff', fontFamily: 'monospace' }}>
                    {`{\n  "mcpServers": {\n    "agentscaffold": {\n      "command": "python",\n      "args": ["-m", "mcp.server"]\n    }\n  }\n}`}
                  </pre>
                </div>
              )}

              {mcpPlatformTab === "codex" && (
                <div>
                  <h4>Codex / AGY Integration</h4>
                  <p style={{ color: '#8a91a0', margin: '8px 0 16px' }}>The Codex agent plugin reads native Python CLI configurations directly.</p>
                  
                  <strong>Installation & Usage:</strong>
                  <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', color: '#a5d6ff', fontFamily: 'monospace' }}>
                    agentscaffold init
                  </pre>
                </div>
              )}

              {mcpPlatformTab === "continue" && (
                <div>
                  <h4>Continue.dev Integration</h4>
                  <p style={{ color: '#8a91a0', margin: '8px 0 16px' }}>Continue supports MCP as an extension context provider for VS Code and JetBrains editors.</p>
                  
                  <strong>Configuration:</strong>
                  <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', color: '#a5d6ff', fontFamily: 'monospace' }}>
                    {`{\n  "name": "mcp",\n  "args": {\n    "url": "agentscaffold",\n    "command": "python",\n    "args": ["-m", "mcp.server"]\n  }\n}`}
                  </pre>
                </div>
              )}

              {mcpPlatformTab === "windsurf" && (
                <div>
                  <h4>Windsurf Integration</h4>
                  <p style={{ color: '#8a91a0', margin: '8px 0 16px' }}>Windsurf Cascade reads stdio MCP servers using standard config locations.</p>
                  
                  <strong>Configuration:</strong>
                  <pre style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)', color: '#a5d6ff', fontFamily: 'monospace' }}>
                    {`{\n  "mcpServers": {\n    "agentscaffold": {\n      "command": "python",\n      "args": ["-m", "mcp.server"],\n      "type": "stdio"\n    }\n  }\n}`}
                  </pre>
                </div>
              )}
            </div>

            {/* Everyday CLI Commands */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '16px' }}>💻 Everyday CLI Commands</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <strong><code>agentscaffold init</code></strong>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0' }}>Triggers onboarding checks, RIE scanner, and PKM compilations.</p>
                </div>
                <div>
                  <strong><code>agentscaffold configure</code></strong>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0' }}>Re-runs the wizard to check environments and update credentials.</p>
                </div>
                <div>
                  <strong><code>agentscaffold doctor</code></strong>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0' }}>Audits health, verifying configuration paths and OS Keyring access.</p>
                </div>
                <div>
                  <strong><code>agentscaffold logout</code></strong>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0' }}>Clears all stored API keys from OS credential databases.</p>
                </div>
                <div>
                  <strong><code>agentscaffold remove</code></strong>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0' }}>Safely deletes generated rules files and skills packages from the current directory.</p>
                </div>
              </div>
            </div>

            {/* Section 8: FAQ */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '16px' }}>❔ FAQ</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h4 style={{ fontSize: '15px', color: '#ffffff', marginBottom: '4px' }}>Is MCP safe?</h4>
                  <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>Yes. Stdio MCP runs entirely on your local machine. It does not open public web ports or download executable script files.</p>
                </div>
                <div>
                  <h4 style={{ fontSize: '15px', color: '#ffffff', marginBottom: '4px' }}>Does AgentScaffold upload my codebase?</h4>
                  <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>No. Code files are parsed locally. Only abstract structural parameters (directory trees, dependency lists) are sent to your chosen LLM provider API endpoint.</p>
                </div>
                <div>
                  <h4 style={{ fontSize: '15px', color: '#ffffff', marginBottom: '4px' }}>Can I use both the website and MCP?</h4>
                  <p style={{ color: '#8a91a0', fontSize: '13px', lineHeight: '1.6' }}>Absolutely. You can use the website for visual previews and download ZIP packages, then run MCP locally in your IDE for real-time coding sessions.</p>
                </div>
              </div>
            </div>

            {/* Section 9: Troubleshooting */}
            <div className="docs-panel-card" style={{ background: 'rgba(255,255,255,0.02)', padding: '32px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '16px' }}>🛠️ Troubleshooting</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <strong style={{ color: '#ff4444' }}>Python not found or PIP script issues</strong>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0 8px' }}>Ensure Python version 3.9+ is installed and check Scripts path parameters in system environment settings.</p>
                </div>
                <div>
                  <strong style={{ color: '#ff4444' }}>keyring.errors.NoKeyringError</strong>
                  <p style={{ color: '#8a91a0', fontSize: '13px', margin: '4px 0 8px' }}>Occurs on headless Linux servers without active dbus/Keyring servers. AgentScaffold handles this automatically by writing Fernet encrypted credentials to <code>~/.agentscaffold/.credential_store</code>.</p>
                </div>
              </div>
            </div>

          </div>
        </section>
      )}

      {/* Footer Section */}
      <footer className="footer-section">
        <div className="footer-links-grid">
          <div className="footer-col">
            <h5>Product</h5>
            <button onClick={() => { navigateToView("home"); setTimeout(() => scrollToSection("generator-section"), 100); }}>Generator</button>
            <button onClick={() => navigateToView("mcp")}>MCP Server</button>
            <button onClick={() => navigateToView("plugins")}>Plugins</button>
          </div>
          <div className="footer-col">
            <h5>Learn</h5>
            <button onClick={() => navigateToView("about")}>About AgentScaffold</button>
            <button onClick={() => navigateToView("how-it-works")}>How It Works</button>
          </div>
          <div className="footer-col">
            <h5>Integrations</h5>
            <button onClick={() => navigateToView("mcp")}>MCP Integrations</button>
            <button onClick={() => navigateToView("plugins")}>Native Plugins</button>
          </div>
          <div className="footer-col">
            <h5>Community</h5>
            <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://discord.gg" target="_blank" rel="noreferrer">Discord</a>
          </div>
          <div className="footer-col">
            <h5>Legal</h5>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} AgentScaffold. All rights reserved. Built for the future of engineering.</p>
        </div>
      </footer>

      {/* GUIDE MODAL READER */}
      {showGuideModal && packages[activePlatformTab] && (
        <div className="guide-modal-overlay" onClick={() => setShowGuideModal(false)}>
          <div className="guide-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📖 Getting Started Guide ({packages[activePlatformTab].platform_name})</h3>
              <button className="close-modal" onClick={() => setShowGuideModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <pre className="markdown-viewer">
                {packages[activePlatformTab].file_contents?.["GETTING_STARTED.md"] || 
                 "No getting started guide generated for this platform."}
              </pre>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default App