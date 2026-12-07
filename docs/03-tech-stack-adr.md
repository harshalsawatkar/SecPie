# SecPie Technical Architecture & Decision Records (ADR Pack)

**Status:** Approved Baseline (December 2026)  
**Target Deployment:** 100% Air-Gapped / On-Premises / Customer VPC  
**Design Principles:** Strict open-source license hygiene, lightweight client boundary, hardware-efficient vLLM serving, deterministic security truth + LLM triage, zero external egress.

---

## 1. System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Developer Machine (Existing IDEs — Zero Fork in P0)"]
        VSC["Thin VS Code Extension (TS/JS)"]
        JB["JetBrains IDEs (Native ACP)"]
        Zed["Stock Zed (Optional ACP)"]
    end

    subgraph CI["CI/CD Gate (secpie-ci Container)"]
        GH["GitHub / GHES (P0)"]
        GL["GitLab Self-Managed (P0)"]
        BB["Bitbucket DC / Jenkins (Phase 2)"]
    end

    subgraph Core["SecPie Core Server (Proprietary — Customer On-Prem / VPC)"]
        GW["API & Policy Gateway\n(SSO/OIDC, RBAC, Pre-Flight PHI/Secret Scrubber, AI-Origin Provenance, Audit Log)"]
        Agents["Declarative Agent Runtime (~500 LOC)\n(Frontend | UI/UX | Backend | Architecture)"]
        SecEngine["Deterministic Security & Architecture Engine\n(Opengrep + SecPie Packs | Gitleaks | OSV-Scanner | Slopsquat & Backdoor Check)"]
        Triage["LLM Triage & Compliance Mapper\n(PCI-DSS 4.0 | HIPAA §164 | OWASP | Modularization)"]
        Ctx["Shared Context Indexer\n(Tree-sitter cAST + Qwen3-Embedding)"]
        DB[("PostgreSQL + pgvector\n(Embeddings, ADRs, Provenance Tags, Findings, Audit)")]
        vLLM["vLLM Inference Cluster\n(Prefix Caching + FP8 KV Cache + Speculative Decoding)\nProfile A: Qwen3.6-35B-A3B / Coder-Next\nProfile B: Devstral Small 2 / gpt-oss-120b"]

        GW --> Agents
        GW --> SecEngine
        Agents <--> Ctx
        Agents <--> vLLM
        SecEngine --> Triage
        Triage <--> vLLM
        Triage --> DB
        Ctx <--> DB
    end

    VSC & JB & Zed <-->|"ACP (Apache-2.0) + MCP"| GW
    GH & GL & BB -->|"SARIF + Provenance + Gate"| GW
```

---

## 2. Architecture Decision Records

### ADR-01: Existing-IDE ACP/MCP Client Strategy (Deferring Zed Fork to Phase 2)
- **Decision:** Keep all SecPie intelligence, agents, context, and security gating inside the proprietary **SecPie Core Server**, and attach to developers' **existing IDEs in P0** via **Agent Client Protocol (ACP, `Apache-2.0`)** + **Model Context Protocol (MCP, Linux Foundation AAIF)**:
  1. **Thin VS Code Extension** (`TypeScript/JS`, webview + diagnostics gutter, zero business logic).
  2. **Native JetBrains ACP integration** (IntelliJ, WebStorm, PyCharm, GoLand).
  3. **Optional unforked stock Zed** via ACP for teams that want a native Rust editor.
- **Why We Pivoted Away from a P0 Zed Fork:**
  - *Pilot Adoption & VDI Risk:* Regulated fintech/healthcare teams run **Citrix/GPU-less VDIs** where GPUI struggles, and devs resist switching away from VS Code/IntelliJ during a 60-day pilot.
  - *Engineering Velocity:* Avoiding a `GPL-3.0` Rust/GPUI fork in P0 cuts ~4–6 weeks of client maintenance and eliminates GPL binary distribution complexity during initial pilots.
  - *Phase 2 Option:* Because ACP + MCP decouple client and server cleanly, we can still ship an optional branded Zed distro (`GPL-3.0`) in Phase 2 with zero backend changes.
- **Alternatives Rejected:**
  - *Continue (`continue.dev`):* Archived read-only in Jun 2026 after Cursor acqui-hire.
  - *Roo Code / Void:* Both shut down/archived in May–Jun 2026.
  - *Full VS Code fork:* High monthly rebase burden and heavy Electron footprint.

---

### ADR-02: Inference Serving & Dual Apache-2.0 Model Profiles
- **Decision:** Standardize on **vLLM** as the default production serving engine (with **SGLang** as a benchmarked secondary option for heavy multi-turn agent prefix reuse). Reject **Ollama** (request serialization limits concurrency) and **TGI** (archived/maintenance mode by Hugging Face).
- **Memory & Throughput Optimizations (Replacing "1T Model" Gimmick with Real Engineering):**
  - **Automatic Prefix Caching (APC):** Caches shared system prompts, compliance rule definitions, and repository tree prefixes across all 50+ developers in VRAM once.
  - **FP8 KV Cache (`--kv-cache-dtype fp8`):** Roughly doubles concurrent long-context sessions (16K–64K tokens) on the same GPU memory.
  - **Quantized Weights:** FP8 on Hopper/Blackwell; AWQ/INT4 on Ampere/L40S.
  - **EAGLE / N-gram Speculative Decoding:** Lowers time-per-output-token for interactive chat & FIM autocomplete.
- **Curated Model Profiles (All `Apache-2.0` License — Clean for Enterprise Legal Review):**

| Profile | Role | Primary Model | Quantized VRAM Footprint | SWE-Bench Verified | Why This Profile |
|---|---|---|---|---|---|
| **Profile A: Default Efficiency** | Agent / Reasoning | `Qwen3-Coder-Next` (80B MoE / 3B active, 256K) *or* `Qwen3.6-35B-A3B` (35B MoE / 3B active) | ~85–96 GB FP8 (Next) / ~36–40 GB FP8 (3.6) | ~70.6% (Next) / ~73.4% `[Verify]` (3.6) | Top open-weight coding performance per active FLOP; native `qwen3_coder` tool parser in vLLM. |
| **Profile A: Autocomplete** | Fast FIM | `Qwen3-Coder-30B-A3B-Instruct` | ~18 GB INT4 / ~32 GB FP8 | 51.6% | Low-latency inline completions on a single smaller GPU. |
| **Profile B: Non-Chinese Compliance** | Agent / Reasoning | `Devstral Small 2` (24B dense, 256K) *or* `gpt-oss-120b` (117B / 5.1B active, MXFP4) | ~25 GB FP8 (Devstral) / ~80 GB MXFP4 (gpt-oss) | 68.0% (Devstral) | Satisfies banks, defense, and healthcare risk boards that prohibit Chinese-origin weights (`Qwen`, `DeepSeek`, `Kimi`). |

> *Explicit Rejection:* **Kimi K2** (~1T MoE, Modified MIT revenue/MAU clause) and **Devstral 2 123B** (Modified MIT) are excluded from default profiles due to GPU cost and non-standard license clauses.

---

### ADR-03: Governed Shared Team Context (`PostgreSQL + pgvector` + cAST)
- **Decision:** Use **PostgreSQL + `pgvector`** for the MVP shared vector store, metadata, repo-level RBAC ACLs, ADR memory, security findings, and immutable audit trail. Use **Qdrant (`Apache-2.0`)** only as a scale-out path beyond ~10–50M chunks.
- **Rationale:** Regulated enterprise IT already operates, backs up, and audits PostgreSQL. Keeping vectors, hybrid BM25/tsvector search, ACLs, and audit verdicts in one ACID database eliminates multi-DB consistency bugs and speeds up infosec approval.
- **Embeddings & Chunking:**
  - **Embedding Model:** `Qwen3-Embedding-0.6B` / `4B` (`Apache-2.0`, 32K context) + `Qwen3-Reranker` (`Apache-2.0` `[Verify]`). *(Reject `jina-code-embeddings` due to non-commercial `CC-BY-NC-4.0` license.)*
  - **AST Chunking:** **Tree-sitter AST split-then-merge (cAST algorithm)** — preserves syntactic boundaries (functions, classes, modules), improving Recall@5 over naive line chunking.
  - **Incremental Indexing:** CI/Git webhook triggers hash-based re-indexing per commit SHA, tagging every chunk with `repo_id`, `team_acl`, `symbol`, `layer` (UI/API/Domain/Data), and `commit_sha`.

---

### ADR-04: Legally Clean Security, Supply-Chain & Architecture Engine
- **Decision:** Build a deterministic-first multi-scanner pipeline outputting **SARIF 2.1.0**, followed by vLLM contextual triage and human-override logging.
- **Tooling & License Hygiene:**
  - **SAST & Architecture Rules:** **Opengrep (`LGPL-2.1`)** (maintained OSS fork of Semgrep CE 1.100.0 with restored intrafile cross-function taint) + **SecPie-authored rule packs** (`.secpie/rules/`).
  - **Secrets Detection:** **Gitleaks (`MIT`)** + custom entropy/PHI/PII regex pre-flight prompt scrubber.
  - **SCA & SBOM:** **OSV-Scanner (`Apache-2.0`)** with offline air-gapped OSV database mirror + **Syft / Grype (`Apache-2.0`)**.
  - **AI-Specific Threat Analyzers (Custom SecPie Modules):**
    1. **Slopsquatting Guard:** Validates every newly introduced dependency against an internal/mirrored package registry index (checking existence, publish age, maintainer count, and typosquat distance).
    2. **Rules & Backdoor Scanner:** Strips/flags hidden Unicode bidirectional/zero-width characters (`Rules File Backdoor` defense), obfuscated `eval`/`exec`/base64 payloads, and unexpected outbound network sinks.
    3. **Architecture / Modularization Analyzer:** Tree-sitter import/dependency graph checks (e.g., blocking UI components from importing SQL clients, enforcing service-layer boundaries, flagging cyclic dependencies and duplicated blocks).
- **Explicit Legal Exclusions:**
  - **No CodeQL:** GitHub's license forbids embedding/running CodeQL on closed-source commercial code without paid GitHub Advanced Security.
  - **No Semgrep Registry Rules:** Semgrep Rules License v1.0 (Dec 2024) prohibits commercial use inside competing security products.
  - **Supply-Chain Caution on Trivy:** Due to the March 2026 Trivy supply-chain compromise (`CVE-2026-33634`), Trivy is deferred from MVP; if added later, images must be pinned by immutable SHA-256 digest and mirrored internally.

---

### ADR-05: Declarative Specialized Agent Runtime
- **Decision:** Implement an in-house ~400–600 LOC Python/TypeScript OpenAI-compatible tool-calling loop over **MCP** tools + declarative YAML/`AGENTS.md` role definitions—rejecting heavy orchestration frameworks like LangGraph or AutoGen for MVP.
- **Why:** Easy to audit, deterministic step caps, per-role tool allowlists, mandatory human-in-the-loop approval for terminal/write actions, and full JSON audit logging of every prompt, tool call, and file diff.

---

### ADR-06: Phased Air-Gapped CI/CD Gate (`secpie-ci`)
- **Decision:** Package a single air-gapped CLI/Docker runner (`secpie-ci`) outputting **SARIF 2.1.0** + **AI-Origin Provenance summaries**, prioritizing the two dominant Fintech/Healthtech platforms in P0 and staging legacy enterprise CI for Phase 2:
  1. **P0 — GitHub / GitHub Enterprise Server (GHES):** GitHub Action + SARIF upload + PR check runs & inline diff annotations.
  2. **P0 — GitLab Self-Managed:** GitLab CI template + Code Quality / SAST JSON report + MR discussion notes & merge-gate exit codes.
  3. **Phase 2 — Bitbucket Data Center & Jenkins:** Bitbucket Code Insights REST annotations + Jenkins Declarative Pipeline shared library (`secpieGate()`).

---

## 3. Pilot Hardware Sizing Estimates (Single-GPU Start → 50-Dev Scale)

*Assumptions: 25–50 developers ≈ 6–20 concurrent agent/chat streams at peak, 16K–64K average context with high prefix sharing, plus bursty FIM autocomplete and CI triage. P0 defaults to single-GPU-capable 24B–35B models to eliminate hardware procurement delays during pilots.*

| Tier | GPU Hardware | Model Allocation (vLLM) | Expected Capacity (Est.) |
|---|---|---|---|
| **P0 Minimum Pilot (25–35 Devs)** | **1× L40S 48 GB** *or* **1× H100 80 GB** | `Qwen3.6-35B-A3B` FP8 (Profile A) *or* `Devstral Small 2` 24B FP8 (Profile B) + `Qwen3-Embedding-0.6B` | ~6–10 concurrent 64K agent streams + autocomplete |
| **Recommended 50-Dev Pilot** | **1× H100 80 GB + 1× L40S 48 GB** *(or 2× 48 GB L40S)* | Agent/Reasoning (`Qwen3.6-35B-A3B` or `gpt-oss-120b` MXFP4) on H100; FIM (`Qwen3-Coder-30B-A3B` INT4) + embeddings + CI triage on L40S | ~15–20 concurrent 64K sessions |
| **Scale-Up / Tier-1 Bank HA (50–150+ Devs)** | **2×–4× H100/H200 80 GB + 1× L40S** | `Qwen3-Coder-Next` 80B/3B FP8 (TP=2) active-active failover + A/B routing between Profile A & Profile B | 20–50+ concurrent 64K sessions with HA |

**Host Compute & Storage:** 32+ CPU cores, 128 GB system RAM, 2 TB NVMe SSD (for Postgres + `pgvector`, model weights cache, and offline OSV/package mirrors).
