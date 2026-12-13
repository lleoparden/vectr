# Performance

Phase 9.5 closes `PERF-01` for the **accepted gate** below. It does not claim the original 10,000-loose-primitive
target: that remains a published limit.

## Accepted gate (2026-12-02)

| Measure | Budget | Evidence |
| --- | --- | --- |
| Frozen 1,000-shape document, zoom frames | p95 ≤ 33 ms | Packaged `[vectr-memory]` report: 0.25×/1×/2×/4× frames, worst ~1.9 ms |
| Idle whole-app working set | 600 MiB Windows; 650 MiB macOS; 900 MiB Linux CI | Packaged reports: 456–487 MiB Windows, 569 MiB macOS, 786 MiB Linux |
| Stress document (1,000 shapes + 48 images) | 1,200 MiB | Packaged report: peak ~616 MiB, inside budget |
| Decoded assets after close | 0 | Packaged report: cache bounded and registry empty |
| 10,000 loose primitives | **published limit**, not a pass | Comparison recorded 82–90 ms against the 33 ms gate |

The gate was amended in Phase 1 and is closed here with the accepted budgets and platform evidence. The 10,000 loose
primitive case is still recorded as the renderer limit; culling and retained regions are **not implemented**.

## What is measured

- The packaged stress report builds 1,000 shapes plus 48 images, renders 0.25×/1×/2×/4× frames, saves, reopens,
  clears, and records working set at each step.
- The renderer uses CanvasKit recorded pictures in buckets; thumbnails share the recorded scene rather than rebuilding it.
- Platform runs (Windows/macOS/Linux) execute the same 212-step report; Linux uses a software-WebGL baseline.

## Why this closes `PERF-01`

`PERF-01`'s exit criterion is a renderer decision with recorded budgets, limits, and platform coverage — not a promise
that every document is 33 ms. The original 10,000-loose-primitive comparison was amended because no candidate met it;
this closure keeps that number visible rather than deleting it.

## Known limits

- 10,000 loose primitives remain 82–90 ms; culling/retained regions are future work.
- Memory is a fresh-window, single-document budget. CanvasKit does not return WASM/GPU allocations until restart, so a
  long session stays at its high-water mark.
- Linux CI runs software WebGL under Xvfb and uses a 900 MiB idle baseline.
- No frame-time assertion runs on arbitrary user documents; the budgets are fixture-based.
