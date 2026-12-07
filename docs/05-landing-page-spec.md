# SecPie Landing Page Messaging & Copy Specification

**Purpose:** Translate SecPie's validated differentiation into high-trust enterprise positioning—avoiding hype gimmicks while appealing to both **Regulated CISOs/VP Eng** and **Pragmatic Developers**.

---

## 1. Positioning Guardrails

1. **No "Same Performance as 1T Frontier APIs" Gimmick:**
   - *Instead:* Commit to **honest, benchmark-backed open-weight performance** (`70%+ SWE-bench Verified` on optimized 35B–80B MoE models via vLLM FP8 KV + Prefix Caching) paired with **full-repo shared context and deterministic security**, which beats generic cloud models on internal proprietary codebases.
2. **Lead With the 2026 Market Urgency:**
   - Explicitly welcome teams displaced by **Sourcegraph Cody EOL (Jan 2027)**, **Continue archival (Jun 2026)**, and **Roo Code shutdown (May 2026)** with one-click rule/check migration.
3. **Gamification Framed for Enterprises ("Coming Soon"):**
   - Do not present gamification as a toy or vanity points game. Frame it on the landing page as **"Secure Coding Culture & Team Posture Leaderboards (Phase 2)"**—measuring vulnerabilities prevented inside the IDE before PR, clean modularization scores, and squad security streaks.

---

## 2. Page Section Architecture

1. **Migration Alert Banner + Sticky Nav:**
   - Callout: *"Migrating from Sourcegraph Cody (EOL Jan 2027) or Continue? Import your `.continue` & `.cursor` rules in 60 seconds."*
   - Nav links: `Architecture` · `Security & CI` · `Specialized Agents` · `Model Profiles` · `Roadmap` · CTA: `Book 60-Day Pilot`.
2. **Hero Section (Split Layout):**
   - **Badge:** `100% AIR-GAPPED · ZERO EGRESS · VS CODE · JETBRAINS · ZED (ACP/MCP)`
   - **H1:** *"The Air-Gapped AI Code Platform Built for Regulated Engineering."*
   - **Subhead:** *"Keep 100% of source code, embeddings, and prompts inside your perimeter. Works inside developers' existing IDEs (VS Code, JetBrains, Zed) while enforcing PCI-DSS 4.0, HIPAA, AI-origin provenance, and clean architecture identically across IDE and CI/CD."*
   - **Primary CTA:** `Request Design-Partner Pilot` · **Secondary CTA:** `Inspect Architecture & GPU Sizing`.
   - **Hero Interactive Visual:** Live dual-pane **IDE + CI Gate** card showing an agent patch caught in real time for a PCI/SQLi violation + slopsquatted npm package + AI-origin provenance tag before merge.
3. **The Regulated Reality (Quantified Proof Strip):**
   - 4 cited industry anchors:
     - **45%** of AI-generated code introduces OWASP Top-10 flaws *(Veracode 2025)*.
     - **19.7%** of LLM-suggested packages don't exist — slopsquatting risk *(USENIX Security 2025)*.
     - **80%** of developers bypass AI bans anyway *(Snyk)*.
     - **0 bytes** leave your perimeter with SecPie.
4. **Dual-Model Sovereignty & Interactive GPU Sizing Calculator:**
   - Toggle between **Profile A: Default Efficiency** (`Qwen3.6-35B-A3B` / `Qwen3-Coder-Next`) and **Profile B: Non-Chinese Compliance** (`Devstral Small 2` / `gpt-oss-120b`), plus team-size selector (`25` / `50` / `150` devs) updating exact GPU hardware (starting from 1× L40S/H100), VRAM strategy (FP8 KV + Prefix Caching), and compliance notes.
5. **Unified Security, Provenance & Architecture Guardrails (IDE + CI):**
   - Interactive compliance tabs (`PCI-DSS 4.0`, `HIPAA §164`, `AI Provenance & PHI Scrubber`, `Backdoor & Slopsquatting`, `Modularization`) showing deterministic rules + vLLM triage + P0 CI gate badges for **GitHub/GHES and GitLab SM** (with **Bitbucket DC & Jenkins** marked Phase 2).
6. **4 Declarative Specialized Agents:**
   - Interactive selector for `Frontend Expert`, `UI/UX Agent`, `Backend Expert`, and `Architecture Agent`, displaying scoped MCP tools, retrieval boundaries, and live YAML config.
7. **Competitor Comparison Snapshot:**
   - Concise side-by-side showing why SecPie fills the exact gap left by **Tabnine (Tricentis)**, **Cody (EOL)**, **Tabby**, and **Continue (Archived)**.
8. **Phase 2 Roadmap Teaser — Secure Coding Culture & Gamification:**
   - Visual preview of the **Team Security Posture Leaderboard** (`[Coming in Phase 2]`): tracking *Pre-PR Vulns Prevented*, *Architecture Health Score*, and *Zero-Secret Streaks* across engineering squads.
9. **Design-Partner Pilot CTA & Footer:**
   - Clear 4-step 60-day pilot summary + interactive pilot application modal.
