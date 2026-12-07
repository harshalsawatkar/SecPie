# SecPie — Master Product Implementation Plan & Decision Log

**Status:** Baseline Execution Blueprint (December 2026)  
**Scope:** End-to-end engineering plan to build, package, verify, and ship the **SecPie MVP** for 60–90 day air-gapped enterprise design-partner pilots.

---

## 1. Complete Product Decision Log (All Discussions Consolidated)

This section records every strategic, product, and technical decision established from the initial architecture brainstorm through market validation and `/grill-me` scoping:

| # | Topic | Initial Idea / Brainstorm | Validated Decision (Locked for MVP) | Rationale & Source Doc |
|---|---|---|---|---|
| 1 | **Core Value Prop** | "Local Code Editor — Data stays in your infra" vs. Cursor/Claude Code/Antigravity APIs | **100% Air-Gapped / On-Prem / Customer VPC** code + governance platform with **0 bytes external egress**. | [01-voc-interview-insights.md](file:///d:/Projects/SecPie/docs/01-voc-interview-insights.md) |
| 2 | **Target Customer & GTM** | Regulated enterprises + mid-size startups | **Beachhead: Regulated Enterprises first** (Banking/Fintech: PCI-DSS 4.0, RBI/DORA; Healthcare: HIPAA), pursuing 2–3 design-partner pilots + multi-source fundraising, then expanding to mid-size companies. | [01-voc-interview-insights.md](file:///d:/Projects/SecPie/docs/01-voc-interview-insights.md) |
| 3 | **Model Strategy & Performance Claim** | 1T open-source LLM (Kimi/Qwen) with "same performance" at lower cost | Drop the "same performance" gimmick; use **honest, benchmark-backed 24B–80B MoE models (`Apache-2.0`)** on customer GPUs with **vLLM Prefix Caching + FP8 KV Cache** + **two profiles** (*Efficiency*: `Qwen3-Coder-Next`/`3.6-35B-A3B`; *Non-Chinese Compliance*: `Devstral Small 2`/`gpt-oss-120b`). | [03-tech-stack-adr.md](file:///d:/Projects/SecPie/docs/03-tech-stack-adr.md) |
| 4 | **Editor Layer** | Lightweight local code editor (Continue or Tabby) | Continue (Jun 2026) and Roo Code (May 2026) are dead upstream. **Fork `zed-industries/zed` (`GPL-3.0`)** as branded SecPie Editor communicating strictly via **ACP (`Apache-2.0`) + MCP** to a proprietary backend (preserving clean VDI/VS Code/JetBrains escape hatch). | [02-competitor-matrix.md](file:///d:/Projects/SecPie/docs/02-competitor-matrix.md), [03-tech-stack-adr.md](file:///d:/Projects/SecPie/docs/03-tech-stack-adr.md) |
| 5 | **Shared Team Context** | Networked vector shared context window | **PostgreSQL + `pgvector`** (hybrid BM25 + vector search, RBAC ACLs, versioned ADRs, audit trail) + **Tree-sitter cAST** AST chunking + `Qwen3-Embedding` (`Apache-2.0`). Qdrant as scale-out path. | [03-tech-stack-adr.md](file:///d:/Projects/SecPie/docs/03-tech-stack-adr.md) |
| 6 | **Security & Architecture Rules** | Payload scanning, backdoor detection, modularization refactoring | Wrap legally clean deterministic OSS engines (**Opengrep `LGPL-2.1` + SecPie rules**, **Gitleaks `MIT`**, **OSV-Scanner `Apache-2.0`**) + custom **Slopsquatting, Hidden-Unicode Backdoor, & Layering Graph analyzers** + **vLLM triage**. Explicitly ban CodeQL and Semgrep Registry Rules. | [03-tech-stack-adr.md](file:///d:/Projects/SecPie/docs/03-tech-stack-adr.md), [04-mvp-scope-and-roadmap.md](file:///d:/Projects/SecPie/docs/04-mvp-scope-and-roadmap.md) |
| 7 | **Specialized Agents** | Custom specialized role agents | **Declarative YAML + MCP engine** shipping **4 agents**: `frontend-expert`, `ui-ux-agent`, `backend-expert`, `architecture-agent`. Security enforcement stays strictly inside the deterministic scanner + triage pipeline. | [04-mvp-scope-and-roadmap.md](file:///d:/Projects/SecPie/docs/04-mvp-scope-and-roadmap.md) |
| 8 | **CI/CD Pipelines** | Same rules enforced in CI/CD | Single air-gapped `secpie-ci` container supporting **all 4 platforms in MVP**: **GitHub / GHES, GitLab Self-Managed, Bitbucket Data Center, and Jenkins**, sharing exact rule IDs with the IDE. | [03-tech-stack-adr.md](file:///d:/Projects/SecPie/docs/03-tech-stack-adr.md) |
| 9 | **Gamification** | Competitiveness & team leaderboards | Deferred to **Phase 2 engineering**; **previewed on landing page** as *Team Security Posture Leaderboards* (Pre-PR catches, modularity score, zero-secret streaks). | [04-mvp-scope-and-roadmap.md](file:///d:/Projects/SecPie/docs/04-mvp-scope-and-roadmap.md), [05-landing-page-spec.md](file:///d:/Projects/SecPie/docs/05-landing-page-spec.md) |
| 10 | **2026 Displacement Wedge** | — | Ship top-3 rule importers (`.continue/rules\|checks`, `.cursor/rules`, `AGENTS.md`) in P0 to capture teams orphaned by **Cody EOL (Jan 2027)** and **Continue archival** (`.clinerules`/`.roomodes` in Phase 2). | [02-competitor-matrix.md](file:///d:/Projects/SecPie/docs/02-competitor-matrix.md) |
| 11 | **MVP Reshape (Dec 7 Pivot)** | Zed fork + 4 CI platforms + 7 rule packs + Tier-1 banks first | **De-risked 10-Week P0:** Drop P0 Zed fork in favor of **existing IDEs via ACP/MCP** (thin VS Code ext + JetBrains ACP + stock Zed); narrow P0 CI to **GitHub/GHES + GitLab SM**; lower minimum pilot hardware to **1 GPU** (`Qwen3.6-35B-A3B` / `Devstral Small 2`); consolidate to **4 rule packs**; add **AI-Origin Provenance Tagging + Pre-Flight PHI/Secret Scrubber**; target **Fintech/Healthtech + Cody/Continue refugees** before Tier-1 banks. | [04-mvp-scope-and-roadmap.md](file:///d:/Projects/SecPie/docs/04-mvp-scope-and-roadmap.md) |

---

## 2. Repository & Licensing Boundary Layout

In the reshaped P0 MVP, **no GPL-3.0 Zed fork is maintained**; all proprietary value lives inside `secpie-core`, while lightweight open-protocol client adapters connect developers' existing IDEs:

### Repo 1: `secpie-clients` (`Apache-2.0` / MIT Thin Clients — Zero Business Logic)
```text
secpie-clients/
├── vscode-extension/           # Lightweight TS/JS extension: ACP/MCP bridge + SECPIE-* diagnostics gutter
├── jetbrains-acp-config/       # Pre-wired JetBrains native ACP profile & SSO login helper
├── zed-acp-config/             # Optional stock Zed ACP settings & zero-telemetry policy bundle
└── packaging/                  # Internal VSIX / JetBrains Enterprise marketplace artifacts (Phase 2: optional branded Zed fork)
```

### Repo 2: `secpie-core` (Proprietary Enterprise Platform — Air-Gapped Container Suite)
```text
secpie-core/
├── services/
│   ├── gateway/                # FastAPI/Go API gateway, SAML/OIDC SSO, RBAC, PHI/PII prompt scrubber, AI-origin provenance writer
│   ├── agent-runtime/          # Lightweight (~500 LOC) OpenAI-compatible tool loop + MCP router + YAML role loader
│   ├── context-indexer/        # Tree-sitter cAST chunker, Qwen3-Embedding worker, pgvector hybrid search, ADR store
│   ├── scanner-engine/         # Opengrep + Gitleaks + OSV-Scanner + Slopsquatting + Unicode Backdoor + Layering AST
│   ├── triage-service/         # SARIF deduplicator + vLLM contextual false-positive/fix generator + verdict cache
│   └── importer-cli/           # P0 rule converters (.continue, .cursor/rules, AGENTS.md -> .secpie)
├── agents/                     # Declarative specs: frontend-expert.yaml, ui-ux-agent.yaml, backend-expert.yaml, architecture-agent.yaml
├── rules/                      # 4 consolidated SecPie packs: regulated-compliance/, owasp-core/, supply-chain-backdoor/, modularization/
├── ci/
│   ├── secpie-ci/              # Single air-gapped CLI/Docker binary outputting SARIF 2.1.0 + AI provenance summary
│   └── adapters/               # P0: github-action/, gitlab-ci/ (Phase 2: bitbucket-dc/, jenkins-shared-lib/)
├── deploy/
│   ├── docker-compose.pilot.yml
│   ├── helm/secpie-core/       # Air-gapped K8s chart + NetworkPolicy (deny-all egress)
│   └── offline-mirrors/        # Scripts to bundle vLLM images, model weights, OSV DB, and npm/PyPI metadata snapshots
└── tests/
    ├── redteam/                # Seeded PCI/HIPAA/SQLi/Slopsquatting/Unicode-Backdoor evaluation harness
    └── benchmarks/             # vLLM concurrency & TTFT benchmark scripts for 25/50/150-dev profiles
```

---

## 3. Core Database Schema (`PostgreSQL + pgvector`)

All operational state, vector context, security verdicts, and compliance audit logs live inside one customer-managed PostgreSQL instance:

1. **`repositories` & `repo_acls`:** `repo_id`, `default_branch`, `last_indexed_sha`, `allowed_sso_groups[]` (enforces team-scoped RAG retrieval).
2. **`code_chunks`:** `chunk_id`, `repo_id`, `file_path`, `symbol_name`, `arch_layer` (`ui` | `api` | `domain` | `infra`), `content_hash`, `token_count`, `embedding VECTOR(1024)` (IVFFlat/HNSW index), `tsv TSVECTOR` (BM25 hybrid search).
3. **`adrs` (Governed Architecture Memory):** `adr_id`, `repo_id`, `title`, `status` (`approved` | `deprecated`), `layer_constraints_json`, `embedding VECTOR(1024)`, `approved_by`, `updated_at`.
4. **`scan_findings` & `triage_verdicts`:** `finding_id`, `rule_id` (`SECPIE-PCI-004`), `source_engine` (`opengrep` | `gitleaks` | `osv` | `slopsquat` | `backdoor` | `arch`), `commit_sha`, `file_path`, `line_start`, `severity`, `sarif_payload`, `llm_triage_status` (`tp` | `fp` | `needs_review`), `suggested_patch`, `compliance_controls[]`.
5. **`ai_provenance_tags` (AI-Origin Code Tracking):** `tag_id`, `repo_id`, `commit_sha`, `pr_ref`, `file_path`, `line_ranges_json`, `agent_id`, `model_profile_id`, `rule_pack_version`, `created_at` (tracks AI-assisted vs. human defect rates for AppSec & DORA/EU AI Act).
6. **`audit_events` (Append-Only Compliance Log):** `event_id`, `timestamp`, `actor_user_id`, `sso_group`, `agent_id`, `model_profile_id`, `prompt_sha256` (never raw secrets/PHI), `redacted_entities_count`, `retrieved_chunk_ids[]`, `finding_ids[]`, `human_override_reason`, `ci_platform`, `pr_ref`.

---

## 4. End-to-End Execution Flows

### Flow A: Developer Coding & Agent Loop in Existing IDEs (VS Code / JetBrains / Zed)
1. Developer opens a repo in **VS Code, JetBrains, or stock Zed** and triggers `@backend-expert` over **ACP**.
2. `gateway` authenticates SSO token, verifies `repo_acls`, and runs **Pre-Flight PHI/PII/Secret Scrubber** on prompt/context before anything reaches `vLLM`.
3. `agent-runtime` loads `backend-expert.yaml`, retrieves scoped chunks + approved ADRs from `pgvector` (filtered to backend/domain layers), and invokes `vLLM` (with prefix-cached system/rule prompts + FP8 KV cache).
4. Before any proposed file diff or dependency change is presented for user approval, `post_edit_hooks` invoke `scanner-engine`:
   - New packages checked against offline Artifactory/PyPI mirror (**Slopsquatting Guard**).
   - Rules/config edits checked for hidden bidi/zero-width Unicode (**Backdoor Check**).
   - Code diff scanned via **Opengrep + Gitleaks + Layering AST**.
5. Findings render inline inside the IDE's diagnostics gutter with `SECPIE-*` IDs and vLLM-triaged remediation patches. Accepted edits emit an `ai_provenance_tags` record and log to `audit_events`.

### Flow B: Unified CI/CD Gate (`secpie-ci`)
1. PR/MR opens on **GitHub/GHES** or **GitLab SM** (Bitbucket DC & Jenkins in Phase 2).
2. `secpie-ci` runs inside the customer runner against the PR diff + changed dependencies (0 external network calls).
3. Executes the **exact same `scanner-engine` + 4 consolidated `rules/` packs** used in the IDE, queries `triage-service` for contextual FP suppression / fix suggestions, and attaches the **AI-Origin Provenance summary** (`% AI-assisted lines`, `agent_id`, `model_profile`).
4. Posts inline PR annotations + SARIF artifact, enforces policy (`block-merge` on Critical/High, `warn` on Medium/Modularization), and requires an AppSec-authorized reason logged to `audit_events` for any emergency override.

---

## 5. Phased Engineering Build Plan (10 Weeks to Pilot-Ready MVP)

### Phase 1: Foundation, Sovereignty & Inference (Weeks 1–3)
- **Milestone 1.1 (Air-Gapped Serving):** Build `deploy/` scripts for `vLLM` (FP8 KV cache, APC, speculative decoding) serving single-GPU-friendly **Profile A** (`Qwen3.6-35B-A3B`) and **Profile B** (`Devstral Small 2`), plus 80B/120B scale-up configs; run concurrency benchmark.
- **Milestone 1.2 (Gateway & Storage):** Stand up `gateway` (OIDC/SAML SSO, RBAC, Pre-Flight PHI/Secret Scrubber, `ai_provenance_tags`, append-only `audit_events`) and `PostgreSQL + pgvector` schema.
- **Milestone 1.3 (Shared Context Indexer):** Implement Tree-sitter cAST chunker, `Qwen3-Embedding` worker, hybrid BM25+vector search MCP server, and ADR ingestion.

### Phase 2: Security Engine, Agents & P0 CI Runner (Weeks 4–6)
- **Milestone 2.1 (Deterministic Scanner + Triage):** Wrap `Opengrep`, `Gitleaks`, and `OSV-Scanner` (offline DB); build **Slopsquatting Guard**, **Hidden-Unicode Backdoor Scanner**, and **Layering Graph Analyzer**; author the **4 consolidated P0 rule packs** (`regulated-compliance`, `owasp-core`, `supply-chain-backdoor`, `modularization`).
- **Milestone 2.2 (Declarative Agent Runtime):** Build the ~500-LOC MCP tool loop and ship all 4 role specs (`frontend-expert`, `ui-ux-agent`, `backend-expert`, `architecture-agent`) with `post_edit_hooks`.
- **Milestone 2.3 (P0 `secpie-ci` + Top-3 Importers):** Ship `secpie-ci` container + **GitHub/GHES & GitLab SM** adapters (with AI-Origin Provenance PR summary) and `importer-cli` for `.continue` / `.cursor/rules` / `AGENTS.md`.

### Phase 3: Thin Existing-IDE Clients & Air-Gap Hardening (Weeks 7–8)
- **Milestone 3.1 (ACP/MCP IDE Clients):** Ship **thin VS Code extension** (`TS/JS`) + **JetBrains native ACP profile** + **stock Zed ACP config**, rendering inline `SECPIE-*` diagnostics and triaged fixes with zero client-side IP.
- **Milestone 3.2 (Air-Gap & Supply-Chain Hardening):** Create offline bundle installer (all images pinned by SHA-256 digest, signed SBOM via Syft, deny-all K8s `NetworkPolicy`).

### Phase 4: Red-Team Verification & Stage-1 Pilot Launch (Weeks 9–10)
- **Milestone 4.1 (Verification & Red Team):** Run automated `tests/redteam/` suite (injected PAN/PHI leaks, slopsquatted npm/PyPI packages, Unicode-poisoned `AGENTS.md`, SQLi, UI→DB layer violations) and verify packet-capture **0-byte egress**.
- **Milestone 4.2 (Stage-1 Design-Partner Pilots):** Deploy at 2–3 **Series B+ Fintech/Healthtech** and **displaced Cody/Continue** teams following the playbook in [04-mvp-scope-and-roadmap.md](file:///d:/Projects/SecPie/docs/04-mvp-scope-and-roadmap.md).

---

## 6. MVP Acceptance & Verification Criteria

| Check Area | Verification Method | Pass Threshold |
|---|---|---|
| **Zero Egress / Air-Gap** | `tcpdump` / firewall egress logs during full IDE + CI + agent run | **0 outbound packets** outside customer internal subnet |
| **Security & Backdoor Recall** | Seeded red-team suite (`PCI`, `HIPAA`, `SQLi`, `Slopsquatting`, `Bidi Unicode`) | **100% detection** of Critical seeded cases in both IDE & `secpie-ci` |
| **PHI/Secret Scrubber** | Prompt-injection & fixture leak test suite across `gateway` | **100% redaction** of seeded PAN/CVV/MRN/SSN/keys before `vLLM` |
| **False-Positive Noise** | Run across 3–5 real customer non-prod repos during Pilot Week 4 | **< 15%** false-positive rate on blocking rules after triage |
| **Inference Latency** | `vLLM` load test at 10–20 concurrent 32K–64K context sessions | **< 2.5s** p95 FIM autocomplete; **< 6s** p95 agent TTFT |
| **CI & Client Parity** | Compare VS Code / JetBrains / Zed rule IDs vs. `secpie-ci` SARIF across GH/GL | **100% identical rule IDs**, verdicts, and AI-provenance tags |
| **Client Boundary Hygiene** | Audit `secpie-clients` vs. `secpie-core` | Zero proprietary rules, triage logic, or weights inside IDE client code |
