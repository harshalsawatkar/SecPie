# SecPie MVP Scope, Agent Specifications & Pilot Roadmap

**Target Beachheads:** Banking / Fintech (PCI-DSS 4.0, RBI / DORA) & Healthcare (HIPAA)  
**Secondary Expansion:** Mid-size software companies & stranded Cody / Continue / Roo Code teams  
**Delivery Model:** Air-gapped / on-prem / customer-VPC software stack on customer-supplied GPUs

---

## 1. Feature Cutline (MoSCoW Matrix)

### P0 — Must Have (MVP / Design-Partner Pilot Release)
1. **Branded Local Code Editor (Zed Fork, `GPL-3.0`)**:
   - Pre-configured SecPie ACP + MCP client pointing strictly to customer's internal SecPie Core Server (zero external telemetry, cloud endpoints disabled at compile/policy level).
   - Inline security & architecture diagnostics panel sharing exact rule IDs with CI.
2. **Air-Gapped vLLM Serving Layer + Dual Model Profiles (`Apache-2.0`)**:
   - Automatic Prefix Caching, FP8 KV cache, speculative decoding, and Prometheus GPU/latency telemetry.
   - **Profile A (Default Efficiency):** `Qwen3-Coder-Next` (or `Qwen3.6-35B-A3B`) + `Qwen3-Coder-30B-A3B` FIM.
   - **Profile B (Non-Chinese Compliance):** `Devstral Small 2` / `gpt-oss-120b`.
3. **Governed Shared Team Context (`PostgreSQL + pgvector`)**:
   - Tree-sitter cAST chunking + `Qwen3-Embedding-0.6B/4B` + hybrid BM25/vector retrieval.
   - Repo/branch-level RBAC ACLs and versioned Architecture Decision Records (ADRs).
   - Automatic incremental re-indexing on git push.
4. **4 Declarative Specialized Agents (YAML + `AGENTS.md` + MCP)**:
   - `frontend-expert`, `ui-ux-agent`, `backend-expert`, and `architecture-agent`.
   - Scoped tool allowlists, retrieval filters, step limits, and human-in-the-loop approval for shell/write actions.
5. **Unified Security, Supply-Chain & Architecture Rule Engine (IDE + CI)**:
   - Deterministic scanners: **Opengrep** (`LGPL-2.1`) + SecPie compliance rule packs, **Gitleaks** (`MIT`), **OSV-Scanner** (`Apache-2.0`, offline mirror).
   - Custom AI-threat analyzers: **Slopsquatting Guard** (package existence/age check), **Backdoor & Hidden-Unicode Rules Scanner**, **PHI/PII Prompt Scrubber**, and **Layering/Modularization Graph Check**.
   - **vLLM Contextual Triage:** Explains findings, classifies true/false positives with code citations, and suggests policy-compliant patches.
6. **4-Platform Air-Gapped CI/CD Gate (`secpie-ci`)**:
   - Native integrations for **GitHub / GHES**, **GitLab Self-Managed**, **Bitbucket Data Center**, and **Jenkins**.
   - Configurable severity actions (`advisory` | `soft-fail` | `block-merge`) with audited human-override workflow.
7. **Enterprise Identity, Governance & Migration**:
   - SSO (`SAML 2.0 / OIDC`), RBAC (`Developer`, `Architect`, `AppSec`, `Admin`), immutable JSON/Postgres audit logs (every prompt hash, agent diff, scanner verdict, override).
   - CLI/UI rule importers for `.continue/rules|checks`, `.clinerules`, `.roomodes`, `.cursor/rules`, and `AGENTS.md`.

---

### P1 — Phase 2 (Post-Pilot Commercial Expansion)
- **Gamification & Security Posture Leaderboards:** Team & developer security-posture scores, "vulnerabilities prevented in IDE vs. caught in CI" ratios, modularization health streaks, and opt-in squad leaderboards (previewed on landing page).
- **Compliance Certifications & Evidence Exports:** **SOC 2 Type II** + **ISO/IEC 42001** vendor attestations; one-click PDF/JSON audit-evidence bundles mapped to PCI-DSS 4.0, HIPAA §164, and DORA.
- **Additional Editor Targets (Same ACP Backend):** Native JetBrains plugin + thin VS Code extension for bank teams restricted to Citrix/VDI without GPU rendering.
- **Scale-Out Context:** Optional Qdrant cluster backend for >50M code chunks + SCIP symbol call-graph integration.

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

## 3. MVP Security, Supply-Chain & Modularization Rule Packs

Every rule carries a stable ID (e.g., `SECPIE-PCI-004`) shared across the Zed diagnostics gutter, agent post-edit hooks, and `secpie-ci` PR comments.

| Pack ID | Compliance / Standard | Example Deterministic Checks (Opengrep / Gitleaks / OSV / AST) | Default CI Action |
|---|---|---|---|
| `pci-dss-4` | **PCI-DSS 4.0** (Req 3, 6, 8, 10) | Unencrypted PAN/cardholder logging, weak TLS/crypto (`MD5`, `SHA1`, `ECB`), hardcoded gateway secrets, missing auth middleware on payment routes | **Block Merge** (Critical/High) |
| `hipaa-164` | **HIPAA §164.312** | PHI/MRN fields leaked in debug logs/errors, unencrypted S3/blob writes, missing RBAC check on patient-record endpoints, real SSN/MRN patterns in test fixtures | **Block Merge** (Critical/High) |
| `dora-resilience` | **RBI / EU DORA** | Unbounded HTTP/DB calls missing timeouts/retries, single-point unguarded external SDK calls, missing audit-trail event emission on state mutations | **Soft-Fail / Warn** (AppSec configurable) |
| `owasp-core` | **OWASP Top 10** (API & Web) | SQL/NoSQL injection, SSRF, path traversal, insecure deserialization, XSS sinks, broken object-level auth (BOLA) | **Block Merge** (Critical) / Warn (Med) |
| `slopsquatting` | **Supply-Chain Defense** | Verifies every added `npm`/`PyPI`/`Maven`/`Go` package exists in internal/mirrored registry, flags <30-day-old packages or typosquats | **Block Merge** |
| `backdoor-check` | **AI & Rules Backdoor** | Detects hidden zero-width/bidi Unicode in `.cursorrules`, `AGENTS.md`, `.secpie/`, `README.md`; flags obfuscated `base64`/`eval`/unexpected outbound sockets | **Block Merge** |
| `modularization` | **Clean Hierarchy** | Blocks UI importing SQL/ORM drivers, flags cyclic imports between domain modules, detects >40-line copy-paste duplication across PR diff | **Warn / Soft-Fail** |

---

## 4. 60–90 Day Design-Partner Pilot Playbook & Fundraising KPIs

| Phase | Timeline | Scope & Activities | Exit Criteria / Proof Points |
|---|---|---|---|
| **1. Air-Gapped Stand-Up** | Weeks 1–2 | Deploy SecPie Core + vLLM (`Profile A` or `Profile B`) + `pgvector` on customer GPUs; connect SSO/RBAC; index 3–5 non-production repos; run packet-capture verification. | **0 bytes external egress** verified by customer InfoSec; <2.5s p95 autocomplete / <6s agent first-token. |
| **2. IDE & Advisory Rollout** | Weeks 3–6 | Onboard **15–25 developers** on SecPie Zed editor + 4 specialized agents; migrate any existing `.continue`/`.cursor`/`.clinerules`; run `secpie-ci` in **advisory-only** mode across GitHub/GitLab/Bitbucket/Jenkins. | >70% weekly active developer retention; rule false-positive rate tuned below **15%**. |
| **3. Hard Gating & Red Team** | Weeks 7–10 | Flip `pci-dss-4` / `hipaa-164` / `slopsquatting` / `backdoor-check` to **Block Merge**; AppSec executes red-team test suite (injected secrets, slopsquatted deps, Unicode backdoor rules, SQLi prompts). | **100% catch rate** on seeded Critical compliance/backdoor tests; audited human-override trail verified. |
| **4. Executive & Investor Readout** | Weeks 11–12 | Deliver pilot scorecard: IDE-prevented vulns vs. CI catches, architecture drift reduction, GPU utilization/cost per dev, developer NPS. | Signed **Letter of Intent (LOI)** or **$40–$55/seat/mo paid pilot conversion** (anchor proof for Seed fundraising). |
