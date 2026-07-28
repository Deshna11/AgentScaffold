# 🚀 AgentScaffold

> **Universal AI Agent Plugin Generator**
> 
> Automatically analyze any codebase and generate complete, platform-native AI Agent plugins for **Codex / AGY**, **Claude Code**, **Cursor**, **Continue.dev**, and **Windsurf** in a single pass.

---

## 🌟 Overview

Large Language Models (LLMs) and AI coding assistants perform significantly better when they understand a project's architecture, workflows, data models, and conventions. However, manually authoring repository-specific rules, skills, and configuration files for multiple AI assistants is tedious and maintenance-heavy.

**AgentScaffold** transforms any repository into an AI-native workspace. 

Given a local directory or GitHub URL, AgentScaffold:
1. **Acquires the Repository**: Performs a fast, temporary shallow clone (`--depth 1`) with submodules and Git LFS optimization.
2. **Scans & Analyzes**: Deterministically extracts languages, frameworks, entry points, modules, database clients, and developer workflows.
3. **Understands ONCE**: Runs a single repository comprehension pass using Gemini 2.5 Flash to construct a canonical `UniversalKnowledgeModel`.
4. **Builds Native Plugins**: Transforms the knowledge model into official, spec-compliant plugin packages for all selected AI platforms simultaneously.
5. **Delivers Flexibility**: Download complete packages as a `.zip` archive or stage and commit directly to a clean Git branch.

---

## ⚡ Supported AI Platforms

| Platform | Manifest / Output Specs | Supported Files |
| :--- | :--- | :--- |
| **Google Antigravity / Codex** | `.agentscaffold/plugin.json` | `AGENTS.md`, `ARCHITECTURE.md`, `ENGINEERING_GUIDE.md`, `.agentscaffold/skills/` |
| **Claude Code** | `.claude-plugin/plugin.json` | `CLAUDE.md`, `.claude/skills/*/SKILL.md` (YAML frontmatter) |
| **Cursor** | `.cursor/rules/*.mdc` | `.cursorrules`, `.cursor/rules/architecture.mdc`, task MDC rules with `globs` |
| **Continue.dev** | `.continue/config.yaml` | `.continue/config.yaml` (v1 schema), `.continue/rules/`, `.continue/prompts/` |
| **Windsurf (Cascade)** | `.windsurf/rules/*.md` | `.windsurfrules`, `.windsurf/rules/architecture.md` (XML tag syntax) |

---

## 🏗️ System Architecture

```mermaid
graph TD
    Input[User Target: GitHub URL or Local Directory] --> Acq[Repository Acquisition Layer]
    
    subgraph Repository Acquisition
        Acq --> Provider{Provider Resolver}
        Provider -->|Local Path| LocalProv[Local Directory Provider]
        Provider -->|GitHub URL| GitHubProv[GitHub Provider: Shallow Clone --depth 1]
    end

    LocalProv --> Workspace[Local Workspace Directory]
    GitHubProv --> Workspace

    subgraph Core Intelligence Engine
        Workspace --> Scanner[Project Scanner]
        Scanner --> LLMEngine[Repository Comprehension Engine - Runs ONCE]
        LLMEngine --> UniversalModel[Universal Knowledge Model]
    end

    subgraph Native Plugin Builders
        UniversalModel --> Codex[Codex / AGY Builder]
        UniversalModel --> Claude[Claude Code Builder]
        UniversalModel --> Cursor[Cursor MDC Builder]
        UniversalModel --> Continue[Continue.dev Builder]
        UniversalModel --> Windsurf[Windsurf Cascade Builder]
    end

    subgraph Delivery Layer
        Codex --> Delivery[ZIP Download / Git Branch Writer]
        Claude --> Delivery
        Cursor --> Delivery
        Continue --> Delivery
        Windsurf --> Delivery
    end
```

---

## 🔥 Features

- **Understand Once, Build Everywhere**: Repository analysis occurs exactly once; plugins for 5 platforms are built from the same unified knowledge model.
- **Zero-LLM Cost Estimator**: Calculates pre-generation source file count, codebase size (MB), detected tech stack, section count, token usage, and execution time in < 50ms.
- **Shallow Clone Acquisition**: Uses `git clone --depth 1 --recurse-submodules --shallow-submodules` and `GIT_LFS_SKIP_SMUDGE=1` for rapid repository downloads without unnecessary commit history.
- **Pre-Fetch Large Repo Warning**: Queries GitHub REST API before cloning to inspect repository size and alert users if repo > 100 MB.
- **Extensible Provider Architecture**: Decoupled repository acquisition abstraction ready for future providers (GitLab, Bitbucket, Azure DevOps).
- **Direct ZIP Package Download**: Stream generated multi-platform agent packages directly as a `.zip` file for web users.
- **Resilient Git Integration**: Stages and commits generated agent packages to a dedicated `agentscaffold/` local Git branch.

---

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Git CLI

### 1. Backend Setup

```bash
# Clone AgentScaffold
git clone https://github.com/Deshna11/AgentScaffold.git
cd AgentScaffold

# Create and activate virtual environment
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# Install backend dependencies
pip install -r backend/requirements.txt
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

### 3. Running Locally

**Terminal 1 (Backend):**
```bash
python -u -m uvicorn backend.app.main:app --port 8000 --reload
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Open your browser at `http://localhost:5173`.

---

## 📡 REST API Reference

### 1. Pre-Generation Estimation
```http
POST /estimate
```
Calculates instant pre-generation metrics (< 50ms).

```json
{
  "repository_url": "https://github.com/dotnet/eShop",
  "selected_platforms": ["codex", "claude", "cursor"],
  "llm_provider": "gemini"
}
```

### 2. Generate Agent Packages
```http
POST /generate
```
Analyzes repository **once** and builds native plugins for all selected platforms.

```json
{
  "repository_url": "https://github.com/dotnet/eShop",
  "target_platforms": ["codex", "claude", "cursor", "continue", "windsurf"],
  "llm_provider": "gemini",
  "llm_api_key": "YOUR_GEMINI_API_KEY"
}
```

### 3. Download Package (.zip)
```http
POST /download
```
Returns a zip stream (`<repository>-agent-packages.zip`) containing all generated multi-platform plugins.

### 4. Apply to Repository Branch
```http
POST /write
```
Stages and commits generated packages to a dedicated local Git branch (`agentscaffold/<uuid>`).

---

## 💻 Tech Stack

- **Backend**: Python 3.11, FastAPI, Pydantic v2, Uvicorn, Google GenAI SDK (`google-genai`).
- **Frontend**: React 18, TypeScript, Vite, Vanilla CSS design system.
- **Acquisition & Git**: Git CLI (`--depth 1`), Submodules, Git LFS, GitHub REST API.

---

## 👤 Author

**Deshna Sanghvi**
- CSE, Shri Govindram Seksaria Institute of Technology and Science (SGSITS), Indore
- GitHub: [@Deshna11](https://github.com/Deshna11)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.