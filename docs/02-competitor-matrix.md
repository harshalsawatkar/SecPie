# Competitive Landscape & Feature-by-Feature Matrix (December 2026)

> **Executive Market Shift (2025–2026):**
> Two of the four primary self-hosted/extensible comparators have exited or sunsetted:
> - **Sourcegraph Cody:** Free/Pro retired Jul 2025; **End-of-Life announced Nov 9, 2026 for Jan 31, 2027** `[Verify]`. Agent tool **Amp** spun out as a separate cloud-first company (Dec 2025).
> - **Continue (`continue.dev`):** Acqui-hired by **Cursor (Anysphere) in Jun 2026**. Repo archived read-only at v2.0.0 (Apache-2.0); Continue Hub & Mission Control shut down.
> - **Additional Consolidation:** **Tabnine** acquired by **Tricentis** (Jul 30, 2026); **Windsurf** acquired by Cognition & rebranded **Devin Desktop** (Jun 2026); **Roo Code** shut down (May 15, 2026); **Refact.ai** shut down Refact Cloud (now OSS/BYOK only).
>
> **Strategic Implication for SecPie:** Hundreds of regulated engineering teams standardized on Cody Enterprise or self-hosted Continue/Roo Code are actively displaced right now, creating an immediate migration wedge.
>
> *Provenance note: Claims marked `[Verify]` derive from web-search summaries and should be confirmed on vendor pages before external sales/investor distribution.*

---

## 1. Primary Feature Comparison Matrix

| Dimension | Tabnine (Tricentis) | Sourcegraph Cody (→ Amp) | Tabby (TabbyML) | Continue (`continue.dev`) | **SecPie (Target MVP)** |
|---|---|---|---|---|---|
| **Market Status (Dec 2026)** | Active. Acquired by Tricentis (Jul 2026); roadmap shifting toward Agentic QA/Testing | **Cody EOL Jan 31, 2027** `[Verify]`. Amp spun out as cloud-first SaaS agent | Active OSS. Agentic R&D moved to separate **Pochi** project | **Archived (Jun 2026)** after Cursor acqui-hire. Unmaintained forks only | **Greenfield Challenger** built to capture displaced regulated & OSS teams |
| **Deployment Sovereignty** | SaaS, single-tenant VPC, on-prem K8s, **fully air-gapped** | Cody: Cloud or self-hosted Ent. Amp: SaaS + self-hosted execution orbs `[Verify]` | Self-hosted only (Docker, binary, K8s); works air-gapped | Local extension + self-hostable LLM APIs. Hub/Control Plane shut down | **100% Air-Gapped / On-Prem / Customer VPC** (zero external telemetry or egress) |
| **Model Choice & Open-Weight BYO** | Tabnine proprietary + BYO LLM (cloud or on-prem GPUs) | Cody: Frontier cloud APIs. Amp: Curated frontier models; no open-weight BYO `[Verify]` | Any open-weight model (Qwen-Coder, DeepSeek, StarCoder2) + OpenAI API | Model-agnostic (vLLM, Ollama, any OpenAI endpoint) | **Curated Dual Apache-2.0 Profiles on vLLM** (*Efficiency*: Qwen3-Coder-Next/3.6; *Non-Chinese Compliance*: Devstral Small 2 / gpt-oss-120b) + BYO endpoint |
| **IDE / Client Layer** | VS Code, JetBrains, Visual Studio, Eclipse, CLI | Cody: VS Code, JetBrains, VS. Amp: CLI + VS Code family | VS Code, JetBrains, Vim/Neovim (Pochi is VS Code) | VS Code, JetBrains, CLI | **Works inside existing IDEs via ACP + MCP** (thin VS Code ext, JetBrains ACP, stock Zed in MVP; branded Zed fork in Phase 2) |
| **Shared Team Context / RAG** | **Enterprise Context Engine** (org-wide graph across repos, docs, Jira) | Shared cross-repo Sourcegraph code graph (its core moat) | Server-side Tree-sitter repo index + Answer Engine (shared index) | Local per-dev index only; no governed team index | **Governed Shared Context** (Postgres + `pgvector`, Tree-sitter cAST chunking, versioned ADRs, repo-level RBAC) |
| **Custom Rules & Architecture** | `.tabnine/guidelines/` + central severity admin rules | Prompt library / custom commands; Amp uses `AGENTS.md` | Limited system/custom prompts `[Verify]` | `.continue/rules` + Markdown `.continue/checks/` | **Unified Policy Engine:** Security + **Architecture/Modularization** rules (hierarchy, layer boundaries, ADR conformance) |
| **Built-in Security Scanning** | No dedicated SAST/secrets/SCA engine; LLM review + **code provenance/license check** | None in Cody (regex/code search only) | None | None natively (only prompt-based LLM checks) | **Deterministic + LLM Triage:** Opengrep (LGPL) + SecPie compliance packs + Gitleaks + OSV-Scanner + **Slopsquatting & Backdoor/Unicode detection** |
| **CI/CD & PR Gate Integration** | Code Review Agent (GitHub/GitLab etc.) | Cody: No native PR bot. Amp: GitHub/CI mode `[Verify]` | No native PR review `[Verify]` | Markdown AI checks in GitHub status checks (now archived) | **Unified `secpie-ci` Gate:** **GitHub/GHES + GitLab SM** in MVP (**Bitbucket DC + Jenkins** in Phase 2) — identical rule IDs as IDE |
| **Specialized Role Agents** | General multi-file/test/doc agents; no role packs | Amp: general agent + "oracle" subagent `[Verify]` | Split into separate Pochi agent | DIY YAML blocks; no built-in role agents | **4 Declarative Specialized Agents** (Frontend Expert, UI/UX, Backend Expert, Architecture) with scoped MCP tools & retrieval |
| **Admin, RBAC, SSO & Audit** | SSO, team policies, usage reports | Cody Ent: SAML, RBAC, audit logs. Amp: SCIM, SIEM, MCP allowlists | Team/Ent: LDAP, OAuth/SSO, groups, token mgmt | Hub had teams/secrets (now dead); OSS has none | **SSO/SAML/OIDC, RBAC, Pre-Flight PHI/Secret Scrubber, AI-Origin Provenance Tagging & immutable audit logs** (PCI-DSS / HIPAA / DORA / SOC 2) |
| **Compliance Certifications** | SOC 2 Type II, ISO 27001 (HIPAA/FedRAMP inherited from cloud hosts `[Verify]`) | Sourcegraph SOC 2 Type II | None (customer bears compliance burden) | Hub SOC 2 now moot | Self-hosted boundary eliminates SaaS BAA/FedRAMP blockers in MVP; **SOC 2 Type II + ISO 42001** in Phase 2 |
| **License & Pricing** | Proprietary; **~$39–$59/seat/mo** `[Verify]` | Cody: Custom Ent (~$59). Amp: pooled credits | Apache-2.0 core + proprietary `ee/`; $0 OSS / **~$19 Team** `[Verify]` | Apache-2.0 (archived) | **Thin Open-Protocol Clients (`Apache-2.0` ACP/MCP) + Proprietary Core Server**; predictable Enterprise seat + 1–2 GPU pilot TCO |
| **Analytics & Gamification** | Adoption & "automation factor" analytics; no gamification | Usage & credit spend analytics | Completion acceptance & chat dashboard | Minimal; none | **Security-Posture & Refactoring Analytics** in MVP; **Team Leaderboards & Gamification** on Phase 2 roadmap (previewed on site) |

---

## 2. Secondary & Adjacent Competitors Snapshot

| Competitor | 2026 Positioning | Deployment & Model | Key Overlap / Gap vs. SecPie |
|---|---|---|---|
| **GitHub Copilot Enterprise** | Dominant default ($39/seat/mo + AI credits `[Verify]`); Copilot Code Review; FedRAMP Moderate model policy `[Verify]` | **SaaS only** (GHEC US/EU residency); no on-prem open-weight hosting | Security (CodeQL/GHAS) sold separately; cannot run air-gapped on customer GPUs. |
| **Cursor Business / Ent** | Market-leading UX; acquired Continue; Bugbot PR reviewer; Self-Hosted Execution Machines | **Cloud orchestration** (no true air-gapped LLM hosting) | Fails strict zero-egress bank/defense/HIPAA requirements. |
| **Windsurf → Devin Desktop** | Rebranded Jun 2026 by Cognition; ACU usage pricing; legacy Codeium FedRAMP High / IL5 `[Verify]` | SaaS / VPC / air-gap scoping required | Heavy autonomous agent focus; complex ACU credit billing; no unified OSS scanner + architecture gate. |
| **Qodo (ex-CodiumAI)** | **Closest rule-enforcement rival.** Central org rules + Rule Miner across IDE, PR, CLI, MCP; supports air-gap | SaaS, single-tenant, **on-prem / air-gapped**; BYOK & local gateways | Strong on PR/IDE consistency, but **not a deterministic SAST/secrets/SCA engine**, no bundled code editor, and no specialized FE/BE/UI-UX/Arch agents. |
| **Cline (Enterprise)** | Active Apache-2.0 agent; VPC/on-prem/air-gapped endpoints, SSO, `.clinerules` | Client-side extension + customer LLM endpoints | No shared team vector DB, no deterministic SAST/SCA, no CI/CD gate, no role-agent suite. |
| **Roo Code** | **Shut down May 15, 2026** (archived; unpatched CVEs reported `[Verify]`). Known for multi-mode agents | Dead upstream | Validated "role modes" (Architect/Code/Debug) — SecPie inherits and hardens this pattern. |
| **Refact.ai** | Cloud shut down; **100% OSS (BSD-3)** self-hosted BYOK agent | Self-hosted only | No enterprise governance, compliance mapping, CI gate, or vendor support. |
| **Snyk Studio / Semgrep Assistant** | AppSec incumbents adding MCP servers (`Snyk Studio`) and AI autofix (`Semgrep Assistant`) | SaaS / Broker / OSS CLI | Real security scanners, **not** a code editor, shared RAG platform, or FE/BE/UI-UX development assistant. |

---

## 3. Deep Profiles: Primary Comparators

### Tabnine (Tricentis)
- **Strengths:** Most battle-tested commercial air-gapped platform; shared Context Engine (repos + docs + Jira); PR Code Review Agent; copyleft/provenance checks; SOC 2 Type II & ISO 27001; wide IDE support.
- **Weaknesses:** No deterministic SAST, secrets, or dependency/slopsquatting engine ("security" relies on LLM review); no specialized FE/BE/UI-UX/Arch role agents; free tier retired; **July 2026 Tricentis acquisition** creates strategic distraction toward software QA/testing rather than core AppSec/dev governance.

### Sourcegraph Cody (→ Amp)
- **Strengths:** Historically best-in-class cross-repository code graph and shared search context. Amp delivers strong frontier-agent UX with SCIM/SIEM/MCP allowlists.
- **Weaknesses:** **Cody EOL on Jan 31, 2027** forces every enterprise customer to migrate. Amp is cloud-first/credit-priced without air-gapped open-weight model support or deterministic CI security gating.

### Tabby (TabbyML)
- **Strengths:** Apache-2.0 core, single self-contained Rust server easy to air-gap, shared Tree-sitter repo index + Answer Engine, lowest cost (`~$19/seat`).
- **Weaknesses:** Focused on autocomplete/chat (agents spun into separate Pochi project); zero CI/PR gating, zero security scanning, zero architecture enforcement, and no compliance certifications or enterprise audit depth.

### Continue (`continue.dev`)
- **Strengths:** Pioneered "rules as code" (`.continue/rules`) and Markdown **AI checks** in CI; Apache-2.0; model-agnostic.
- **Weaknesses:** **Discontinued / archived** after Cursor's June 2026 acqui-hire; Hub shut down; never had shared team vector context, deterministic SAST/SCA, or specialized role agents.

---

## 4. SecPie's 8 White-Space Differentiators

1. **One Unified Security + Architecture Engine Across IDE, Agents & 4 CI Platforms:** Unlike Qodo (LLM rules only) or Snyk/Semgrep (AppSec only), SecPie runs **deterministic scanners + architecture/layering rules + LLM triage** with **identical rule IDs** inside the Zed editor, inside agent tool loops, and across **GitHub/GHES, GitLab SM, Bitbucket DC, and Jenkins**.
2. **AI-Era Supply-Chain & Backdoor Defense:** Explicitly catches **slopsquatting** (19.7% hallucinated packages), **hidden-Unicode rules-file prompt injection** (Pillar Security backdoor pattern), hardcoded secrets, and obfuscated backdoors—which no coding assistant checks natively today.
3. **Governed, Air-Gapped Shared Context + ADR Memory:** Combines Tree-sitter cAST cross-repo vector search (`pgvector`) with **versioned Architecture Decision Records (ADRs)** and RBAC-scoped team knowledge—filling the void left by Cody EOL.
4. **Declarative Specialized Role Agents:** Ships **Frontend Expert, UI/UX, Backend Expert, and Architecture** agents with least-privilege MCP tool allowlists and scoped retrieval, reviving and securing the "role modes" pattern abandoned when Roo Code shut down.
5. **Dual Apache-2.0 Hardware-Optimized Model Profiles:** Honest, quantified efficiency via vLLM prefix caching + FP8 KV cache—offering both **Qwen3-Coder** (efficiency) and **Devstral Small 2 / gpt-oss-120b** (non-Chinese compliance) for strict banking/defense risk boards.
6. **Compliance-Mapped Provenance & Audit Trail:** Every AI generation, agent action, scanner finding, and human override logs immutably with mappings to **PCI-DSS 4.0, HIPAA §164, RBI/DORA, and SOC 2**—turning AI adoption into audit evidence rather than audit risk.
7. **Zero-Friction Migration Landing Zone:** Built-in CLI/UI importers for `.continue/rules|checks`, `.clinerules`, `.roomodes`, `.cursor/rules`, and `AGENTS.md` to capture orphaned Cody, Continue, and Roo Code teams in days.
8. **Outcome-Driven Security Posture & Gamification Roadmap:** Moves beyond vanity "lines accepted" to **vulnerabilities prevented in IDE vs. caught in CI**, **modularization scores**, and Phase 2 **team leaderboards** that turn secure coding into positive developer engagement.
