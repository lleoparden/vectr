# Documentation

These documents carry the project record, and `../CONTRIBUTING.md` explains how to add to them. Each has one job; when two seem to overlap, the more
specific one wins.

| Document | Job | Update when |
| --- | --- | --- |
| [`PLAN.md`](PLAN.md) | The operational checklist for the phase in progress, plus the approved slice plans. | A phase or slice is planned, started, or finished. |
| [`MASTER_PLAN.md`](MASTER_PLAN.md) | The full multi-phase roadmap and the phase goals behind the checklists. | The roadmap itself changes. |
| [`AUDIT.md`](AUDIT.md) | The Phase 0-3 feature checklist: what should exist, whether it does, and the evidence for each row. | A slice ships or a gap is re-scheduled. |
| [`PARITY_ROADMAP.md`](PARITY_ROADMAP.md) | The reference architecture, the ranked gap list adapted from VectorCraft's, and why the phases are ordered as they are. | The architecture or the ordering changes. |
| [`PROGRESS.md`](PROGRESS.md) | What is done, what is in flight, the evidence for it, and the known gaps and limitations. | Every time something ships. |
| [`DECISIONS.md`](DECISIONS.md) | Why things are the way they are: settled choices, divergences from Illustrator, and their reasons. | Any choice another person would otherwise re-litigate. |
| [`PARITY_CATALOG.md`](PARITY_CATALOG.md) | The capability inventory with status per feature area. | Any behavior change, in the same pull request. |
| [`RENDERER_COMPARISON.md`](RENDERER_COMPARISON.md) | The recorded renderer candidate comparison behind `PERF-01`. | Renderer numbers are re-measured. |

More documents, each with one job:

| Document | Job |
| --- | --- |
| [`COMPILER.md`](COMPILER.md) | The React + Tailwind compiler contract and the generated support matrix. |
| [`FIDELITY.md`](FIDELITY.md) | What SVG, PDF, and AI export keep, approximate, or omit. |
| [`RELEASES.md`](RELEASES.md) | The release-notes template every version is published with. |
| [`PLATFORMS.md`](PLATFORMS.md), [`PERFORMANCE.md`](PERFORMANCE.md), [`STABILITY.md`](STABILITY.md) | Packaged proof per platform, the accepted performance gate, and crash and scale evidence. |
| [`ACCESSIBILITY.md`](ACCESSIBILITY.md), [`LOCALIZATION.md`](LOCALIZATION.md) | The accessibility audit and the translation scaffolding. |
| [`AUDIT_PHASE9.md`](AUDIT_PHASE9.md), [`REA.md`](REA.md), [`PHASE6_REA_CHECKLIST.md`](PHASE6_REA_CHECKLIST.md) | Historical audits and the type-engine checklist. |

Supporting material:

- [`proposal/vectr-project-proposal.html`](proposal/vectr-project-proposal.html) — the original
  project proposal page.
- [`assets/vectr-wordmark.png`](assets/vectr-wordmark.png) — the wordmark.
- `../.ecc/benchmarks/` — the recorded benchmark runs each phase's numbers come from.
