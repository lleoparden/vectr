# Stability at scale

Phase 9.3 evidence. Stability here means four concrete claims, each with a failure mode and a test:

| Claim | Guard | Evidence |
| --- | --- | --- |
| Malformed files do not crash the app | File readers catch and return a named refusal; SVG/PDF/AI fuzzing | `tests/importFuzz.test.ts` (150 SVG seeds, 150 PDF seeds, malformed AI, 800-deep SVG) |
| Malformed native projects do not crash the app | `deserializeDocument` refuses malformed trees, including validation throws | `tests/stability.test.ts` (60 mutated manifests) |
| Nesting is bounded before recursive consumers | `MAX_DOCUMENT_DEPTH = 256` in `validateDocument`, plus the SVG XML depth cap | `tests/stability.test.ts`, deep SVG fuzz |
| A large flat document round-trips | Native validation + serialize/deserialize at 10,000 primitives | `tests/stability.test.ts` |

## Budgets and measured limits

- **Idle memory:** 600 MiB Windows/macOS budget, measured 456.8 MiB on Windows; Linux CI uses a documented 900 MiB software-rendering baseline.
- **Stress document:** 1,000 shapes + 48 images; peak **624.7 MiB** against a 1,200 MiB budget.
- **Decoded assets:** cache bounded and emptied on close; the packaged report records 0 decoded images after close.
- **Renderer scale:** 10,000 primitives is the recorded limit; performance closures and `PERF-01` remain Phase 9.5.
- **Nesting:** 256 levels; deeper documents refuse with `depth-limit` instead of overflowing a recursive walk.

## Recovery proof

The packaged file report covers the full recovery path: recovery snapshot written, unsaved work restored, snapshot
cleared after use, new-document prompt preserves work on cancel, an unclean exit is named as a crash, and autosave
refuses a document that has never been saved. This is evidence of the recovery behavior, not a claim that no process
can ever be killed.

## Known limits

- Deterministic fuzzing is not exhaustive; it covers truncation, insertion, deletion, and delimiter corruption.
- There is no OS-level crash reporter or telemetry. Crashes outside the renderer are not captured by this evidence.
- The 10,000-primitive renderer limit is measured, not eliminated; culling and retained regions are Phase 9.5.
- Memory after closing a document is recorded but not claimed to return to the idle baseline.

Phase 9.3 closes with these limits stated. Phase 9.4 is macOS/Linux launch proof, then 9.5 performance, 9.6
accessibility, and 9.7 localization.
