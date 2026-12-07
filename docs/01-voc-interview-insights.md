# Voice of Customer: AI Coding Assistants in Regulated Enterprises & Mid-Size Software Companies

> **Provenance & Methodology (Research as of December 2026)**
> - **`[S]`** = Directly grounded in the cited public report, survey, news article, or vendor documentation.
> - **`[I]`** = Inferred or synthesized from the cited evidence.
> - **`[Verify]`** = Figure, date, or URL came from search summaries and must be verified against the primary source before publishing in an investor deck or external sales collateral.
> - **Composite Personas:** The 14 buyer personas below are synthesized composites built from public surveys, breach/incident reports, practitioner discussions, and regulatory requirements. They are **not** verbatim live interviews; all positions are paraphrased and cited.

---

## 1. Executive Summary

Regulated enterprises (banking, fintech, healthcare, insurance, defense) and mid-size software companies are caught in a **shadow-AI vs. compliance deadlock**:
- **Developers already use AI anyway:** 84% of developers use or plan to use AI coding tools `[S]`, and even at companies that ban them, **99% of security teams report unauthorized usage** (`[S]`, Checkmarx) and **~80% of developers admit bypassing policy** (`[S]`, Snyk).
- **Trust and security quality are broken:** Only **33%** of developers trust AI output (`[S]`, Stack Overflow 2025), **~45%** of AI-generated samples contain OWASP Top-10 flaws (`[S]`, Veracode 2025), **19.7%** of LLM-recommended packages do not exist (*slopsquatting*, `[S]`, USENIX Security 2025), and AI PRs carry **1.7× more issues** (`[S]`, CodeRabbit) and **~10× more security findings** (`[S]`, Apiiro `[Verify]`).
- **What buyers actually want to pay for:** Not another chat sidebar promising "frontier parity," but a **sanctioned, air-gapped or private-infra coding platform** that pairs developer speed with **deterministic security/supply-chain gating in both the IDE and CI**, **audit-ready provenance** (DORA, PCI-DSS 4.0, HIPAA, SOC 2), and **predictable costs**.

---

## 2. Quantified Industry Benchmarks

| # | Metric / Finding | Source | Tag |
|---|---|---|---|
| 1 | **84%** of developers use or plan to use AI tools, yet only **33%** trust the accuracy of AI output (**46%** actively distrust; **19.6%** "highly distrust"; only **3.1%** "highly trust"). Favorable sentiment dropped to **60%** (down from 70%+ in 2023–2024). | Stack Overflow Developer Survey 2025 (`survey.stackoverflow.co/2025/ai`) | `[S]` |
| 2 | **66%** cite "AI solutions that are almost right, but not quite" as their #1 frustration; **45%** say debugging AI-generated code takes more time than expected. | Stack Overflow Developer Survey 2025 | `[S]` |
| 3 | **~45%** of AI code-generation samples introduced an OWASP Top-10 flaw (XSS, SQLi, log injection) across 100+ LLMs. Security pass rates stayed flat even as syntax correctness exceeded 95%; Java was the worst-performing language. | Veracode 2025 GenAI Code Security Report (`veracode.com`) | `[S]` `[Verify]` |
| 4 | **~80%** of developers admit bypassing security policy to use AI tools; **56%** say AI code introduces vulnerabilities sometimes or frequently; only **~10%** scan most of their AI-generated code. | Snyk AI Code Security Report (2023) (`snyk.io/reports/ai-code-security/`) | `[S]` |
| 5 | **15%** of organizations banned AI code tools, yet **99%** of security professionals say developers use them anyway. | Checkmarx Survey (2024) (`checkmarx.com`) | `[S]` `[Verify]` |
| 6 | **19.7%** of packages recommended by LLMs did not exist (**package hallucination / slopsquatting**): **~21.7%** for open-source models (CodeLlama >33%), **~5.2%** for commercial models, **~3.6%** for GPT-4 Turbo. | Spracklen et al., *"We Have a Package for You!"*, USENIX Security 2025 (`arxiv.org/abs/2406.10279`) | `[S]` |
| 7 | **~28%** of LLM-suggested dependency upgrades pointed to non-existent, problematic, or insecure versions. | Sonatype Research (2025/2026) (`sonatype.com`) | `[S]` `[Verify]` |
| 8 | **6.4%** of public repositories using Copilot leaked at least one secret vs. **4.6%** baseline (~**40% higher** secrets sprawl). | GitGuardian State of Secrets Sprawl 2025 (`gitguardian.com`) | `[S]` |
| 9 | AI-co-authored pull requests had **~1.7× more issues** (~10.8 vs. 6.5 per PR), with logic and correctness errors up **~75%**. | CodeRabbit *"State of AI vs Human Code Generation"* (Dec 2025) | `[S]` `[Verify]` |
| 10 | Engineering teams using AI assistants saw **~10× more security findings**, including privilege-escalation paths and architectural design flaws. | Apiiro Research (2025) (`apiiro.com`) | `[S]` `[Verify]` |
| 11 | **66%** of enterprises reported security incidents involving vulnerable AI-generated code; **62%** have zero visibility into where LLMs are used. | Harness, *State of AI-Native Application Security* (2025) | `[S]` `[Verify]` |
| 12 | In a randomized controlled trial, experienced open-source developers were **19% slower** with early-2025 AI tools, despite believing they were **~20% faster**. | METR Study (Jul 2025) (`metr.org`) | `[S]` |
| 13 | Refactored ("moved") code fell from **~25%** of changed lines in 2021 to **<10%** in 2024; copy-pasted/duplicated blocks now outnumber refactored lines. | GitClear 2025 Research (`gitclear.com`) | `[S]` |
| 14 | Gartner forecasts **90%** of enterprise software engineers will use AI code assistants by 2028 (up from <14% in early 2024). | Gartner Press Releases (`gartner.com`) | `[S]` `[Verify]` |
| 15 | UK public-sector trial (~2,500 seats across 50+ orgs, Nov 2024–Feb 2025): engineers saved **~56 minutes/day**; only **~15%** of AI code was committed unedited; **58%** did not want to revert to working without the tool. | GOV.UK *AI Coding Assistant Trial* (2025) | `[S]` `[Verify]` |
| 16 | Goldman Sachs deployed Copilot-style tooling to **~12,000 developers** citing **~20%+** efficiency gains; JPMorgan serves **~65,000 technologists** through an internal gateway (LLM Suite, 150k+ weekly users). | CNBC / Banking Dive / JPMorgan coverage | `[S]` `[Verify]` |

### Real-World Incident Evidence `[S]`
- **Samsung Electronics (Apr–May 2023):** Three internal data leaks within ~20 days (semiconductor source code, defect-detection code, internal meeting notes) led to a company-wide generative AI ban on corporate devices (TechCrunch).
- **Apple (May 2023):** Restricted external ChatGPT and GitHub Copilot usage internally over proprietary data leakage concerns (WSJ).
- **Major Banks (Feb 2023):** JPMorgan, Bank of America, Citigroup, Goldman Sachs, Deutsche Bank, and Wells Fargo restricted ChatGPT under third-party software risk controls (CNN).
- **Pillar Security "Rules File Backdoor" (Mar 2025):** Hidden Unicode instructions embedded in `.cursorrules` / `copilot-instructions.md` silently coerced coding assistants into injecting malicious code (`pillar.security`).
- **Amazon Q Developer VS Code Extension v1.84.0 (Jul 2025):** Over-scoped CI GitHub token allowed prompt-injection tampering in an official release (`CVE-2025-8217`, AWS Security Bulletin).

---

## 3. Synthesized "Interview" Persona Insights (14 Buyer & Practitioner Profiles)

### Regulated Financial Services & Banking (Primary Beachhead)

#### 1. CISO — Tier-1 / Tier-2 Bank (US / Global)
- **Current Stack:** Transitioned from 2023 blanket ChatGPT bans to tightly controlled internal LLM gateways (modeled on JPMorgan LLM Suite / Goldman Sachs GS AI Platform) paired with approved enterprise tools. `[S]`
- **Top Blockers & Fears:** Proprietary algorithms or customer/payment data leaving the network perimeter; third-party SaaS model retention; regulator inquiries into third-party AI risk. `[S]`
- **What They Will Pay For:** An internal gateway enforcing DLP, zero data retention, full audit logging, and strict network isolation—running inside bank-controlled VPC or on-prem hardware. `[I]`
- **Buying Process:** Formal Vendor Risk Management (VRM) + Model Risk Management (MRM) review, contractual audit rights, 60–90 day controlled POC. `[I]`

#### 2. Head of AppSec & ICT Risk — EU Bank (DORA & EU AI Act)
- **Current Stack:** Self-hosted GitLab / Bitbucket Data Center, strict SAST/SCA gates, cautious pilot of self-hosted or EU-resident assistants. `[I]`
- **Top Blockers & Fears:** Under **DORA**, an external AI coding API is an ICT third-party dependency requiring entry in the bank's Register of Information, **concentration-risk mitigation** (no single-model lock-in), exit strategies, and traceable incident reporting if AI code causes an outage or breach. Under the **EU AI Act**, risk escalates if bank-built agents feed high-risk systems like credit scoring. `[S]` `[Verify]`
- **What They Will Pay For:** Model-agnostic on-prem deployment (eliminating single-vendor concentration risk), EU/local data residency, and per-change AI provenance logs feeding incident-response workflows. `[I]`

#### 3. VP of Engineering — Mid-Size Fintech (PCI-DSS 4.0 & SOC 2)
- **Current Stack:** GitHub Copilot Business or Cursor Teams for some squads, plus separate SAST/SCA tools in CI. `[I]`
- **Top Blockers & Fears:** ~45% OWASP flaw rate in AI-generated payment/auth code (`[S]`, Veracode); +40% secret leakage (`[S]`, GitGuardian); PCI-DSS 4.0 auditors demanding proof of how AI-authored code is reviewed and tested before merge. `[I]`
- **Budget Signal:** Currently benchmarking **$19–$40/user/month** for cloud tools, willing to pay **$40–$60/user/month** if compliance and security gates are unified. `[S]` `[I]`
- **What They Will Pay For:** Real-time IDE + PR guardrails that block PCI/OWASP violations and hardcoded keys *before* merge, rather than forcing developers to stop using AI. `[S]` (Snyk finding) `[I]`

#### 4. Head of Platform Engineering — Insurance / Legacy BFSI
- **Current Stack:** Evaluating Amazon Q transformations (Java upgrades) and Tabnine Enterprise on private infra. `[S]`
- **Top Blockers & Fears:** Legacy COBOL/Java monoliths where generic cloud models lack internal architecture context and hallucinate ~28% bad dependency upgrades (`[S]`, Sonatype `[Verify]`). `[I]`
- **What They Will Pay For:** Shared multi-repo codebase context + deterministic dependency/registry verification + architecture refactoring guardrails. `[I]`

---

### Healthcare & Life Sciences (Secondary Beachhead)

#### 5. CTO — Healthtech SaaS / Digital Health (HIPAA)
- **Current Stack:** Restricted cloud copilot usage; devs pushing for Cursor/Claude Code. `[I]`
- **Top Blockers & Fears:** Protected Health Information (PHI) leaking into prompts via test fixtures, production stack traces, inline comments, or DB schemas containing real MRNs. Legal teams routinely flag that **"zero data retention" is NOT a HIPAA BAA**, and coverage under broad Microsoft/cloud agreements is often ambiguous. `[S]` `[Verify]`
- **What They Will Pay For:** Air-gapped / customer-VPC deployment where **no BAA is needed because PHI never leaves customer infrastructure**, paired with automated PHI/PII/secret redaction before prompts hit any model. `[S]` `[I]`

#### 6. CISO — Health Insurer / Payer
- **Current Stack:** Disconnected endpoint DLP + legacy AppSec scanners. `[I]`
- **Top Blockers & Fears:** Shadow AI—62% of enterprises lack visibility into LLM usage and 66% experienced vulnerable-AI-code incidents (`[S]`, Harness `[Verify]`). Unsanctioned IDE extensions exfiltrating data. `[S]`
- **What They Will Pay For:** Complete elimination of unsanctioned extensions via a single sanctioned, security-vetted editor/agent environment with centralized telemetry and extension allowlists. `[I]`

---

### Defense, Government & High-IP Manufacturing

#### 7. Engineering Director — Defense / Aerospace Contractor (ITAR / CUI / CMMC)
- **Current Stack:** Fully air-gapped networks (SCIFs / GovCloud), exploring self-hosted open-weight models or Windsurf/Devin Gov. `[S]` `[Verify]`
- **Top Blockers & Fears:** Zero internet egress allowed; must satisfy NIST AU-2/AU-3 audit logging and supply-chain provenance; vendor must accept customer-supplied GPUs. `[S]` `[Verify]`
- **Buying Process:** Long cycles via federal procurement vehicles (Carahsoft, SEWP, GovCloud Marketplace) unless starting with a commercial R&D subsidiary. `[S]` `[Verify]`

#### 8. Digital Service Lead — Public Sector / GovTech
- **Current Stack:** Controlled multi-department trials (modeled on UK GOV.UK 2,500-seat trial). `[S]`
- **Top Blockers & Fears:** Only ~15% of AI code is committed unedited (`[S]`, GOV.UK `[Verify]`), so mandatory human review and predictable public-sector budgets matter more than hype. `[S]`
- **What They Will Pay For:** Drafting/review acceleration with forced human sign-off and verifiable security hygiene. `[S]` `[I]`

#### 9. ISSO — Civilian Government Agency
- **Current Stack:** Heavily constrained approved-software list. `[I]`
- **Top Blockers & Fears:** Any cloud SaaS requires FedRAMP Moderate/High authorization, creating multi-year delays—whereas **customer-hosted software inside existing accredited boundary** bypasses SaaS FedRAMP bottlenecks. `[S]` `[I]`

#### 10. Head of IP & Engineering — Semiconductor / Deep-Tech Hardware
- **Current Stack:** Post-Samsung-leak posture—external AI banned; evaluating in-house GPU clusters. `[S]`
- **Top Blockers & Fears:** Irreversible leakage of RTL, firmware, and proprietary algorithms into third-party training/logging pipelines. `[S]`
- **What They Will Pay For:** Contractual + technical guarantee of 100% on-prem execution with open-weight models and zero external telemetry. `[I]`

---

### Security, Supply Chain & Engineering Leadership (Mid-Size & Enterprise)

#### 11. AppSec Lead — Mid-Size SaaS (SOC 2 Type II)
- **Current Stack:** GitHub + Cursor/Copilot + Semgrep/Snyk in CI. `[I]`
- **Top Blockers & Fears:** Review bottleneck—AI PRs have 1.7× more issues (`[S]`, CodeRabbit `[Verify]`) and ~10× more security findings (`[S]`, Apiiro `[Verify]`), while code duplication surges and refactoring drops below 10% (`[S]`, GitClear). `[S]`
- **What They Will Pay For:** Automated AI-aware code review + architectural/modularization refactoring rules + defect metrics distinguishing IDE-prevented vs. CI-caught issues. `[S]` `[I]`

#### 12. Software Supply-Chain Security Lead
- **Current Stack:** SBOM tools (Syft/Grype), Dependabot/OSV, secret scanning. `[I]`
- **Top Blockers & Fears:** **Slopsquatting** (19.7% hallucinated packages pre-registered by attackers, `[S]`), **Rules File Backdoor** (hidden Unicode prompt injections in `.cursorrules` / `AGENTS.md`, `[S]`), and compromised IDE extensions (`CVE-2025-8217`, `[S]`). `[S]`
- **What They Will Pay For:** Deterministic package-registry verification before `npm`/`pip` install, Unicode/backdoor scanning of rules & AI-generated code, and signed/pinned scanner binaries. `[S]` `[I]`

#### 13. Staff Engineer — Regulated Company Under an AI Ban (Reddit / HN Sentiment)
- **Current Stack:** Blocked from Cursor/Claude Code; experimenting covertly or lobbying security with Dockerized Ollama + Continue/Tabby POCs. `[S]` `[Verify]`
- **Top Blockers & Fears:** Local open-source setups feel clunky, break silently, suffer hidden extension telemetry, and noticeably lag cloud frontier models in raw reasoning. `[S]` `[Verify]`
- **What They Will Pay For:** A "just works" centrally hosted GPU stack with shared repo context, specialized coding agents, and transparent benchmarks—without devs debugging local Ollama configs. `[I]`

#### 14. VP of Engineering — Mid-Size Software Company (200–500 Devs)
- **Current Stack:** Copilot Business transitioning to 2026 credit-based billing. `[S]` `[Verify]`
- **Top Blockers & Fears:** Unpredictable overage bills from credit metering (`[S]`), low developer trust (33%, `[S]`), and skepticism triggered by METR's finding of a 19% slowdown on complex repos (`[S]`). `[S]`
- **What They Will Pay For:** Flat, predictable licensing + customer-owned GPU efficiency + outcome metrics (bugs prevented, architecture adherence, PR cycle time) rather than vanity "lines accepted." `[I]`

---

## 4. Enterprise Pricing & TCO Benchmarks

> `[Verify]` Check live vendor pricing pages before quoting in external materials, as several vendors shifted toward credit/usage tiers in 2025–2026.

| Product | Public / Reported Price (USD / user / mo) | Deployment & Pricing Notes |
|---|---|---|
| **GitHub Copilot Business** | **$19** | SaaS only. 2026 summaries indicate agent/chat usage moved to pooled AI credits (~1,900 credits/user/mo; $0.01/credit) `[Verify]`. |
| **GitHub Copilot Enterprise** | **$39** | Requires GitHub Enterprise Cloud; ~3,900 credits/user/mo `[Verify]`. Security (GHAS/CodeQL) sold separately. |
| **Amazon Q Developer Pro** | **$19** | AWS SaaS; transformation overage charges apply. |
| **Gemini Code Assist Std / Ent** | **$19 / $45** (annual) | SaaS; Enterprise adds private-repo customization ($22.80 / $54 monthly). |
| **Tabnine Assistant / Agentic** | **~$39 / ~$59** (annual) `[Verify]` | SaaS, VPC, on-prem, **air-gapped**. Customer supplies GPUs. Free tier retired; acquired by Tricentis (Jul 2026). |
| **Cursor Teams / Enterprise** | **$32–$40+** / Custom `[Verify]` | SaaS (+ Self-Hosted Execution Machines). Bugbot PR review billed per review (~$1–$1.50) `[Verify]`. |
| **Sourcegraph Cody Enterprise** | **~$59** historical (Custom) `[Verify]` | Free/Pro retired Jul 2025; **Cody EOL Jan 31, 2027** `[Verify]`. Amp spun out as usage-credit SaaS. |
| **Windsurf → Devin Desktop** | **$20 / $40 Teams / Custom Gov** `[Verify]` | Rebranded Jun 2026 by Cognition; Enterprise billed in ACUs; FedRAMP High / IL5 / ITAR legacy `[Verify]`. |
| **Tabby (TabbyML)** | **$0 OSS / ~$19 Team** `[Verify]` | Self-hosted only; paid tiers add SSO/audit logs. |
| **Continue (continue.dev)** | **N/A (Archived)** | Acquired by Cursor Jun 2026; Hub shut down; Apache-2.0 repo read-only. |

**Pricing Takeaway `[I]`:** Regulated buyers consistently pay **$39–$60/seat/month** for on-prem/air-gapped governance (a **2×–3× premium** over $19 cloud completions), while accepting the responsibility of supplying on-prem/VPC GPUs.

---

## 5. Procurement & Pilot Buying Process Signals

1. **Standard Pilot Shape `[I]`:** **60–90 days**, **15–25 developers** on non-production / cloned regulated repos:
   - *Weeks 1–2:* Air-gapped container + GPU deployment, SSO/RBAC hookup, zero-egress network verification.
   - *Weeks 3–6:* IDE adoption + advisory security/architecture scanning + shared context indexing.
   - *Weeks 7–10:* CI/CD PR gating enabled + AppSec red-teaming (secret leakage, prompt injection, slopsquatting).
   - *Weeks 11–12:* Security + Engineering sign-off on false-positive rate, developer retention, and commercial contract.
2. **Mandatory Compliance & Questionnaire Artifacts `[S]`/`[I]`:**
   - **Baseline:** SOC 2 Type II roadmap/attestation, ISO/IEC 27001 & emerging **ISO/IEC 42001** (AI Management System), Data Processing Agreement (DPA), subprocessor/model-origin disclosure, zero-retention/no-training guarantees.
   - **Vertical Add-ons:** PCI-DSS 4.0 control mapping, HIPAA self-hosted isolation (eliminating BAA scope), DORA ICT concentration-risk & exit clauses, NIST AU-2/AU-3 audit logs.
   - **AI-Specific Security Checks:** Terminal/agent sandboxing, indirect prompt-injection defense (`AGENTS.md`, READMEs, `.rules`), license/copyleft filtering, per-team vector index isolation.

---

## 6. Top 8 Unmet Market Needs (Validation Summary)

1. **Unified IDE + CI/CD Security Gating:** Closing the gap between 45% insecure AI output and the ~10% of devs who scan AI code—before merge.
2. **Deterministic Supply-Chain & Backdoor Defense:** Real-time package-existence checks (slopsquatting), hidden-Unicode rules-file scanning, and malicious payload detection.
3. **A Sanctioned, Developer-Friendly Alternative to Shadow AI:** Eliminating the 80% policy bypass rate with a fast, reliable, centrally served IDE experience.
4. **Honest, Hardware-Optimized Air-Gapped Inference:** Running strong 24B–80B MoE open-weight models on realistic enterprise GPU footprints via FP8 KV caching & prefix caching—without "1T frontier parity" hype.
5. **Zero-Egress Healthcare & Banking Isolation:** Eliminating third-party PHI/PCI exposure and BAA ambiguity by keeping 100% of code, prompts, and embeddings inside customer infrastructure.
6. **Compliance-Mapped AI Provenance & Audit Trails:** Automatic linkage of every AI suggestion, agent edit, rule verdict, and human override to PCI-DSS 4.0 / HIPAA / DORA / SOC 2 controls.
7. **Governed Team-Wide Context & Architecture Memory:** Replacing siloed local indexes with RBAC-scoped, shared codebase + ADR knowledge—especially urgent as Cody reaches EOL and Continue is archived.
8. **Outcome-Based ROI & Predictable Pricing:** Moving away from opaque AI credit meters and vanity "acceptance rate" stats toward measurable vulnerability reduction, modularization health, and predictable seat + GPU economics.

---

## 7. Primary Verification Checklist (`[Verify]` Items Before External Pitch)

- [ ] Confirm exact Veracode 2025 OWASP percentage (~45%) and language breakdown on `veracode.com`.
- [ ] Confirm Sonatype ~28% bad upgrade figure, CodeRabbit 1.7× PR issue study, Apiiro 10× findings report, and Harness 62%/66% survey URLs.
- [ ] Confirm GOV.UK 2025 trial report figures (56 min/day, 15% unedited commits).
- [ ] Confirm live 2026 pricing/credit models for GitHub Copilot Enterprise, Tabnine (post-Tricentis), Cursor Bugbot, and Sourcegraph Cody's exact EOL notice (`sourcegraph.com/blog`, Nov 9, 2026).
