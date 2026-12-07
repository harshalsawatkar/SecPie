(function () {
  const gpuSpecs = {
    efficiency: {
      25: {
        hardware: "1× L40S 48GB (or 1× H100 80GB)",
        models: "Qwen3.6-35B-A3B (FP8) + Qwen3-Embedding-0.6B",
        notes: "Single-GPU pilot tier: Prefix caching + FP8 KV cache (~6–10 concurrent 64K agent streams)."
      },
      50: {
        hardware: "1× H100 80GB + 1× L40S 48GB (or 2× L40S)",
        models: "Qwen3.6-35B-A3B (Agent) + Qwen3-Coder-30B-A3B (FIM/Triage)",
        notes: "Recommended 50-dev pilot (~15–20 concurrent 64K sessions, ~73% SWE-bench [Verify])."
      },
      150: {
        hardware: "2×–4× H100 80GB + 1× L40S",
        models: "Active-Active Qwen3-Coder-Next 80B/3B (TP=2) + dedicated FIM/Triage",
        notes: "Tier-1 scale & zero-downtime upgrades, multi-repo continuous AST re-indexing."
      }
    },
    nonchinese: {
      25: {
        hardware: "1× L40S 48GB (or 1× A100 80GB)",
        models: "Devstral Small 2 (24B FP8, Apache-2.0)",
        notes: "Single-GPU Western/non-Chinese open weights (~68.0% SWE-bench); passes strict bank/defense MRM."
      },
      50: {
        hardware: "1× H100 80GB + 1× L40S 48GB",
        models: "gpt-oss-120b (MXFP4) or replicated Devstral Small 2",
        notes: "Single 80GB card runs gpt-oss-120b MXFP4; L40S handles fast autocomplete + pgvector embeddings."
      },
      150: {
        hardware: "4× H100 80GB + 1× L40S",
        models: "Multi-replica gpt-oss-120b + Devstral Small 2 failover",
        notes: "Eliminates DORA single-model concentration risk with two independent non-Chinese Apache-2.0 weights."
      }
    }
  };

  const rulePacks = {
    pci: {
      title: "PCI-DSS 4.0 Guardrails (Req 3, 6, 8, 10)",
      desc: "Stops payment card data exposure and injection flaws at write-time inside VS Code / JetBrains / Zed and enforces identical blocking verdicts across GitHub/GHES and GitLab SM.",
      pills: ["Opengrep + SecPie Rules", "Gitleaks", "CI Action: Block Merge"],
      snippet: `Rule ID: SECPIE-PCI-004 / 009
Trigger: Unparameterized SQL or PAN/CVV in structured logs
IDE Verdict: Inline diagnostic + compliant parameterized fix
CI Gate: Blocked on GHES / GitLab MR (BB & Jenkins in Phase 2)
Audit Log: Mapped to PCI-DSS 4.0 Req 3.3 & 6.2.4`
    },
    hipaa: {
      title: "HIPAA §164.312 PHI Protection",
      desc: "Zero-egress isolation eliminates third-party BAA ambiguity while scrubbing MRNs, SSNs, and patient payloads from debug logs, test fixtures, and prompts.",
      pills: ["PHI Redaction Pre-Flight", "Zero External BAA Needed", "CI Action: Block Merge"],
      snippet: `Rule ID: SECPIE-HIPAA-002
Trigger: Patient MRN / SSN pattern detected in fixture or logger
Prompt Filter: Redacted before vLLM context assembly
CI Gate: Blocks merge unless AppSec-approved override signed`
    },
    provenance: {
      title: "AI-Origin Provenance & Pre-Flight Scrubber",
      desc: "Tracks which PR lines were AI-assisted (by agent and model profile) for DORA/EU AI Act/AppSec defect audits, while scrubbing secrets and PHI before prompts hit vLLM.",
      pills: ["AI-Origin PR Tagging", "Pre-Flight DLP Scrubber", "Immutable Audit Log"],
      snippet: `Provenance Tag: ai_assisted=38% (agent=backend-expert, profile=Devstral-Small-2)
Prompt Scrubber: Masked 2x PAN tokens + 1x API key before vLLM inference
Audit Event: sha256(prompt) + rule verdicts logged to PostgreSQL
Phase 2 Add-on: Full RBI / EU DORA executive evidence bundle`
    },
    supply: {
      title: "Slopsquatting & Rules-File Backdoor Defense",
      desc: "Catches the 19.7% AI package-hallucination attack surface and hidden zero-width/bidi Unicode prompt injections inside .cursorrules or AGENTS.md.",
      pills: ["Offline Registry Verify", "Unicode Bidi Scanner", "CI Action: Block Merge"],
      snippet: `Rule ID: SECPIE-SUP-012 / SECPIE-BKD-001
Check 1: Verify added npm/PyPI dep exists in internal Artifactory mirror
Check 2: Reject hidden U+202E / zero-width chars in AGENTS.md & rules
Check 3: Flag obfuscated eval/base64 + unexpected outbound sockets`
    },
    arch: {
      title: "Modularization & Layer Hierarchy Enforcement",
      desc: "Stops AI copy-paste sprawl and architectural erosion by validating Tree-sitter import graphs against your versioned Architecture Decision Records (ADRs).",
      pills: ["Tree-sitter Import Graph", "ADR Grounding", "CI Action: Warn / Soft-Fail"],
      snippet: `Rule ID: SECPIE-ARCH-007
Policy: Presentation/UI modules cannot import SQL/ORM clients directly
Finding: src/ui/BillingTable.tsx imports @prisma/client directly
Suggested Refactor: Delegate via BillingQueryService (per ADR-003)`
    }
  };

  const agents = {
    frontend: {
      title: "Frontend Expert Agent",
      desc: "Writes strict TypeScript UI components grounded in your frontend ADRs, checks every new npm dependency against slopsquatting, and passes edits through OWASP XSS & secret scanners.",
      yaml: `id: frontend-expert
retrieval_scope: ["ui", "components", "state", "tests/e2e"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_file
  - run_frontend_tests
  - check_package_exists   # blocks hallucinated npm deps
blocked_tools: ["raw_shell_exec", "db_schema_inspect"]
post_edit_hooks:
  - secpie_scan(packs=["owasp-frontend", "secrets", "slopsquatting"])`
    },
    uiux: {
      title: "UI/UX & Design-System Agent",
      desc: "Enforces internal design tokens, WCAG 2.1 AA accessibility standards, and blocks real PII/PHI from leaking into Storybook mocks or UI fixtures.",
      yaml: `id: ui-ux-agent
retrieval_scope: ["design-system", "tokens", "styles"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_file
  - run_a11y_lint          # axe-core + jsx-a11y checks
blocked_tools: ["raw_shell_exec", "db_schema_inspect", "network_fetch"]
post_edit_hooks:
  - secpie_scan(packs=["a11y-baseline", "secrets", "modularization"])`
    },
    backend: {
      title: "Backend & Regulated API Expert Agent",
      desc: "Builds resilient domain services and migrations enforcing SQL parameterization, PCI/HIPAA log masking, DORA timeouts/idempotency, and clean repository boundaries.",
      yaml: `id: backend-expert
retrieval_scope: ["api", "services", "domain", "migrations"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_file
  - run_backend_tests
  - check_package_exists
  - inspect_openapi_spec
post_edit_hooks:
  - secpie_scan(packs=["pci-dss-4", "hipaa-164", "dora-resilience", "owasp-api"])`
    },
    architecture: {
      title: "Architecture & Modularization Agent",
      desc: "Audits cross-module dependencies via Tree-sitter graphs, catches circular imports and duplicated blocks, and drafts ADR-backed multi-file refactoring plans.",
      yaml: `id: architecture-agent
retrieval_scope: ["*", "docs/adrs/*"]
mcp_tools_allowlist:
  - code_search_pgvector
  - read_file
  - write_adr_draft
  - analyze_dependency_graph
  - propose_refactor_plan
blocked_tools: ["raw_shell_exec", "direct_merge"]
post_edit_hooks:
  - secpie_scan(packs=["modularization", "backdoor-rules-check"])`
    }
  };

  let currentProfile = "efficiency";
  let currentSize = "50";

  function renderGpuOutput() {
    const data = gpuSpecs[currentProfile][currentSize];
    const container = document.getElementById("gpu-output");
    if (!container || !data) return;
    container.innerHTML = `
      <div class="gpu-metric">
        <small>RECOMMENDED HARDWARE</small>
        <strong>${data.hardware}</strong>
        <p>Runs inside customer on-prem rack or private VPC.</p>
      </div>
      <div class="gpu-metric">
        <small>APACHE-2.0 MODEL STACK</small>
        <strong>${data.models}</strong>
        <p>Served via vLLM with continuous batching &amp; prefix reuse.</p>
      </div>
      <div class="gpu-metric">
        <small>THROUGHPUT &amp; COMPLIANCE</small>
        <strong>${currentSize} Developers</strong>
        <p>${data.notes}</p>
      </div>
    `;
  }

  function renderRule(key) {
    const r = rulePacks[key];
    const viewer = document.getElementById("rule-viewer");
    if (!viewer || !r) return;
    viewer.innerHTML = `
      <div class="rule-meta">
        <h3>${r.title}</h3>
        <p>${r.desc}</p>
        <div class="rule-pills">${r.pills.map((p) => `<span>${p}</span>`).join("")}</div>
      </div>
      <pre class="rule-snippet">${r.snippet}</pre>
    `;
  }

  function renderAgent(key) {
    const a = agents[key];
    const detail = document.getElementById("agent-detail");
    if (!detail || !a) return;
    detail.innerHTML = `
      <h3>${a.title}</h3>
      <p>${a.desc}</p>
      <pre class="yaml-block">${a.yaml}</pre>
    `;
  }

  document.querySelectorAll("[data-profile]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-profile]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentProfile = btn.dataset.profile;
      renderGpuOutput();
    });
  });

  document.querySelectorAll("[data-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-size]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentSize = btn.dataset.size;
      renderGpuOutput();
    });
  });

  document.querySelectorAll("[data-rule]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-rule]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderRule(btn.dataset.rule);
    });
  });

  document.querySelectorAll("[data-agent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-agent]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderAgent(btn.dataset.agent);
    });
  });

  const modal = document.getElementById("pilot-modal");
  const closeModal = document.getElementById("close-modal");
  const form = document.getElementById("pilot-form");
  const feedback = document.getElementById("form-feedback");

  document.querySelectorAll(".open-pilot-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (modal) modal.hidden = false;
    });
  });
  if (closeModal && modal) {
    closeModal.addEventListener("click", () => { modal.hidden = true; });
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.hidden = true;
    });
  }
  if (form && feedback) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      feedback.hidden = false;
      feedback.textContent = "Pilot request captured locally (prototype). Next step: review docs/04-mvp-scope-and-roadmap.md for the 60-day design-partner playbook.";
    });
  }

  renderGpuOutput();
  renderRule("pci");
  renderAgent("frontend");
})();
