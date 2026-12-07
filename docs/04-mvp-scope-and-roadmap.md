# SecPie MVP Scope, Agent Specifications & Pilot Roadmap

**Stage 1 Beachhead (MVP Pilots):** Series B+ Regulated Fintech (PCI-DSS 4.0) & Healthtech (HIPAA) + teams displaced by Sourcegraph Cody EOL (Jan 2027) & Continue archival  
**Stage 2 Expansion (Post-SOC 2 Type II):** Tier-1/2 Banks (RBI / EU DORA), Defense/Gov, & broader mid-market  
**Delivery Model:** Air-gapped / on-prem / customer-VPC software stack on customer-supplied GPUs (starting on 1–2 GPUs)

---

## 1. Feature Cutline (MoSCoW Matrix)

### P0 — Must Have (Reshaped 10-Week Pilot MVP)
1. **Existing-IDE Client Layer (`ACP + MCP` — Zero IDE Fork in P0)**:
   - **Thin VS Code Extension** (`TS/JS`) + **Native JetBrains ACP integration** + **optional stock Zed via ACP**, all talking to the customer's internal SecPie Core Server (zero external telemetry).
   - Inline security & architecture diagnostics panel sharing exact rule IDs with CI.
2. **Air-Gapped vLLM Serving Layer + Dual `Apache-2.0` Model Profiles (Single-GPU Start)**:
   - Automatic Prefix Caching, FP8 KV cache, speculative decoding, and Prometheus GPU/latency telemetry.
   - **Profile A (Default Efficiency):** `Qwen3.6-35B-A3B` FP8 (single-GPU pilot) / `Qwen3-Coder-Next` (scale-up) + `Qwen3-Coder-30B-A3B` FIM.
   - **Profile B (Non-Chinese Compliance):** `Devstral Small 2` (24B FP8, single-GPU) / `gpt-oss-120b`.
3. **Governed Shared Team Context (`PostgreSQL + pgvector`)**:
   - Tree-sitter cAST chunking + `Qwen3-Embedding-0.6B/4B` + hybrid BM25/vector retrieval.
   - Repo/branch-level RBAC ACLs and versioned Architecture Decision Records (ADRs).
   - Automatic incremental re-indexing on git push.
4. **4 Declarative Specialized Agents (YAML + `AGENTS.md` + MCP)**:
   - `frontend-expert`, `ui-ux-agent`, `backend-expert`, and `architecture-agent` running on one shared ~500-LOC tool loop.
   - Scoped tool allowlists, retrieval filters, step limits, and human-in-the-loop approval for shell/write actions.
5. **Unified Security, Supply-Chain & Architecture Rule Engine (4 Consolidated Packs)**:
   - Deterministic scanners: **Opengrep** (`LGPL-2.1`) + SecPie rules, **Gitleaks** (`MIT`), **OSV-Scanner** (`Apache-2.0`, offline mirror).
   - 4 P0 Packs: `regulated-compliance` (**PCI-DSS 4.0 + HIPAA §164**), `owasp-core`, `supply-chain-backdoor` (**Slopsquatting Guard + Hidden-Unicode Rules/Payload Backdoor Detection**), and `modularization` (**Layering & Hierarchy**).
   - **Pre-Flight PHI/Secret Prompt Scrubber:** Redacts `PAN`, `CVV`, `MRN`, `SSN`, and API keys before prompts hit vLLM or audit logs.
   - **vLLM Contextual Triage:** Explains findings, classifies true/false positives with code citations, and suggests policy-compliant patches.
6. **P0 CI/CD Gate (`secpie-ci` — GitHub/GHES + GitLab Self-Managed)**:
   - Air-gapped container/CLI running identically on **GitHub / GHES** and **GitLab Self-Managed** (Bitbucket DC & Jenkins in Phase 2).
   - Configurable severity actions (`advisory` | `soft-fail` | `block-merge`) with audited human-override workflow.
7. **AI-Origin Provenance, Enterprise Identity & Top-3 Migration Importers**:
   - **AI-Origin Provenance Tagging:** Tags AI-coauthored diffs/PRs with `agent_id`, `model_profile`, and `rule_verdicts` for AppSec & regulatory audit trails.
   - **SSO (`OIDC / SAML 2.0`), RBAC (`Developer`, `Architect`, `AppSec`, `Admin`), & immutable audit logs.**
   - **Top-3 Rule Importers:** CLI/UI converters for `.continue/rules|checks`, `.cursor/rules`, and `AGENTS.md`.

---

### P1 — Phase 2 (Tier-1 Bank Expansion & Commercial Scale)
- **Legacy Enterprise CI Adapters:** **Bitbucket Data Center** Code Insights + **Jenkins** Declarative Pipeline shared library (`secpieGate()`), plus `.clinerules` / `.roomodes` importers.
- **Expanded Tier-1 Bank Compliance:** Dedicated **RBI / EU DORA** resilience & concentration-risk reporting pack + one-click PDF/JSON compliance evidence bundles.
- **Compliance Certifications:** **SOC 2 Type II** + **ISO/IEC 42001** vendor attestations (unlocking Tier-1 bank procurement).
- **Gamification & Security Posture Leaderboards:** Team & developer security-posture scores, "vulnerabilities prevented in IDE vs. caught in CI" ratios, modularization health streaks, and opt-in squad leaderboards (previewed on landing page).
- **Optional Branded Zed Distro (`GPL-3.0`) & Scale-Out Context:** Pre-packaged air-gapped Zed binary for teams wanting a dedicated editor + optional Qdrant cluster (>50M chunks) and SCIP call graphs.

---

### P2 — Phase 3 (Mid-Market & Ecosystem Scale)
- Managed single-tenant VPC control plane for mid-size startups lacking dedicated MLOps.
- Custom LoRA fine-tuning pipeline on approved internal golden repositories.
- Automated dependency-upgrade agent grounded in live internal Nexus/Artifactory mirrors.

---

## 2. Declarative Specialized Agents (MVP YAML Specs)

> **Design Rule:** Security scanning and compliance enforcement live strictly in the **deterministic scanner + LLM triage pipeline** (which validates every agent output before commit/apply), keeping the 4 developer-facing agents fast, focused, and easy to audit.

### 2.1 `frontend-expert`
```yaml
id: frontend-expert
version: 1.0.0
display_name: "Frontend Expert Agent"
model_profile_tier: reasoning # routes to Qwen3-Coder-Next / Devstral Small 2
temperature: 0.15
max_steps: 18
retrieval_scope:
  layers: ["ui", "components", "state", "hooks", "tests/e2e"]
  include_adrs: ["frontend-*", "auth-session-*", "csp-*"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_file          # requires user diff approval in Zed
  - run_frontend_tests  # sandboxed vitest / playwright / tsc
  - check_package_exists # slopsquatting pre-check before package.json edits
blocked_tools:
  - raw_shell_exec
  - db_schema_inspect
system_directives:
  - "Follow repository ADRs for state management, routing, and strict TypeScript typing."
  - "Never store JWTs, PHI, or payment tokens in localStorage/sessionStorage."
  - "Eliminate XSS sinks (no raw dangerouslySetInnerHTML without sanitized allowlist)."
  - "Verify every new npm package via check_package_exists before adding to package.json."
post_edit_hooks:
  - secpie_scan(packs=["owasp-frontend", "secrets", "slopsquatting", "modularization"])
```

### 2.2 `ui-ux-agent`
```yaml
id: ui-ux-agent
version: 1.0.0
display_name: "UI/UX & Design-System Agent"
model_profile_tier: reasoning
temperature: 0.25
max_steps: 12
retrieval_scope:
  layers: ["design-system", "tokens", "styles", "components/primitives"]
  include_adrs: ["a11y-*", "design-tokens-*"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_file
  - run_a11y_lint       # axe-core / eslint-plugin-jsx-a11y
blocked_tools:
  - raw_shell_exec
  - db_schema_inspect
  - network_fetch
system_directives:
  - "Reuse existing design-system tokens and primitives before creating new CSS/components."
  - "Enforce WCAG 2.1 AA contrast, keyboard navigation, ARIA roles, and focus trapping."
  - "Do not embed real customer PII/PHI in Storybook fixtures or mock states."
post_edit_hooks:
  - secpie_scan(packs=["a11y-baseline", "secrets", "modularization"])
```

### 2.3 `backend-expert`
```yaml
id: backend-expert
version: 1.0.0
display_name: "Backend & Regulated API Expert Agent"
model_profile_tier: reasoning
temperature: 0.10
max_steps: 20
retrieval_scope:
  layers: ["api", "services", "domain", "repositories", "migrations", "tests/integration"]
  include_adrs: ["api-*", "encryption-*", "pci-*", "hipaa-*", "dora-*"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_file
  - run_backend_tests   # sandboxed pytest / go test / junit / cargo test
  - check_package_exists
  - inspect_openapi_spec
blocked_tools:
  - raw_shell_exec
  - prod_db_connect
system_directives:
  - "Enforce parameterized queries/ORMs; forbid string-concatenated SQL or dynamic shell execution."
  - "Mask PAN/CVV (PCI-DSS) and PHI/MRN (HIPAA) in all structured logs, error responses, and traces."
  - "Enforce idempotency keys, explicit timeouts, and circuit breakers on financial/external calls (DORA)."
  - "Respect service-layer boundaries; controllers must never import database drivers directly."
post_edit_hooks:
  - secpie_scan(packs=["pci-dss-4", "hipaa-164", "dora-resilience", "owasp-api", "secrets", "slopsquatting", "modularization"])
```

### 2.4 `architecture-agent`
```yaml
id: architecture-agent
version: 1.0.0
display_name: "Architecture & Modularization Agent"
model_profile_tier: reasoning
temperature: 0.10
max_steps: 15
retrieval_scope:
  layers: ["*"]
  include_adrs: ["*"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_adr_draft
  - analyze_dependency_graph # tree-sitter import & cycle analyzer
  - propose_refactor_plan    # outputs multi-file refactor plan; does not silently rewrite
blocked_tools:
  - raw_shell_exec
  - direct_merge
system_directives:
  - "Detect architectural drift, circular imports, God modules, and copy-paste duplication."
  - "Enforce clean layer hierarchy: Presentation -> Application/UseCase -> Domain -> Infrastructure."
  - "Ground every structural recommendation in existing repo ADRs; draft a new ADR when proposing boundary changes."
post_edit_hooks:
  - secpie_scan(packs=["modularization", "backdoor-rules-check"])
```

---

## 3. MVP Security, Supply-Chain & Modularization Rule Packs (4 Consolidated Packs)

Every rule carries a stable ID (e.g., `SECPIE-PCI-004`) shared across the IDE diagnostics gutter (VS Code / JetBrains / Zed), agent post-edit hooks, and `secpie-ci` PR comments.

| Pack ID | Compliance / Standard | Example Deterministic Checks (Opengrep / Gitleaks / OSV / AST) | Default CI Action |
|---|---|---|---|
| `regulated-compliance` | **PCI-DSS 4.0** & **HIPAA §164.312** | Unencrypted PAN/CVV or PHI/MRN logging, weak TLS/crypto (`MD5`, `SHA1`, `ECB`), hardcoded secrets, missing RBAC/auth middleware on payment/patient routes, real SSN/MRN in test fixtures *(plus DORA resilience checks in Phase 2)* | **Block Merge** (Critical/High) |
| `owasp-core` | **OWASP Top 10** (API & Web) | SQL/NoSQL injection, SSRF, path traversal, insecure deserialization, XSS sinks, broken object-level auth (BOLA) | **Block Merge** (Critical) / Warn (Med) |
| `supply-chain-backdoor` | **Slopsquatting & AI Backdoors** | Verifies added `npm`/`PyPI`/`Maven`/`Go` packages exist in internal/mirrored registry (<30d/typosquat flagged); detects hidden zero-width/bidi Unicode in `.cursorrules`/`AGENTS.md`; flags obfuscated `base64`/`eval`/outbound sockets | **Block Merge** |
| `modularization` | **Clean Hierarchy** | Blocks UI importing SQL/ORM drivers, flags cyclic imports between domain modules, detects >40-line copy-paste duplication across PR diff | **Warn / Soft-Fail** |

---

## 4. 60–90 Day Design-Partner Pilot Playbook & Fundraising KPIs

| Phase | Timeline | Scope & Activities | Exit Criteria / Proof Points |
|---|---|---|---|
| **1. Air-Gapped Stand-Up** | Weeks 1–2 | Deploy SecPie Core + vLLM (`Profile A` or `Profile B` on 1–2 GPUs) + `pgvector`; connect SSO/RBAC + PHI scrubber; index 3–5 non-prod repos; run packet-capture verification. | **0 bytes external egress** verified by InfoSec; <2.5s p95 autocomplete / <6s agent first-token. |
| **2. Existing-IDE & Advisory Rollout** | Weeks 3–6 | Onboard **15–25 developers** in **VS Code / JetBrains / stock Zed** with all 4 specialized agents; migrate `.continue`/`.cursorrules`/`AGENTS.md`; run `secpie-ci` in **advisory-only** mode on **GitHub/GHES or GitLab SM** with AI-origin provenance tagging active. | >70% weekly active developer retention; rule false-positive rate tuned below **15%**. |
| **3. Hard Gating & Red Team** | Weeks 7–10 | Flip `regulated-compliance` + `supply-chain-backdoor` to **Block Merge**; AppSec runs red-team test suite (injected secrets/PHI, slopsquatted deps, Unicode backdoor rules, SQLi prompts). | **100% catch rate** on seeded Critical compliance/backdoor tests; audited human-override & AI provenance trail verified. |
| **4. Executive & Investor Readout** | Weeks 11–12 | Deliver pilot scorecard: IDE-prevented vulns vs. CI catches, AI-origin vs. human PR defect rate, architecture drift reduction, GPU cost per dev, developer NPS. | Signed **Letter of Intent (LOI)** or **$40–$55/seat/mo paid pilot conversion** (anchor proof for Seed fundraising & Tier-1 bank expansion). |
