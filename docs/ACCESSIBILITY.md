# Accessibility

Phase 9.6 audit. The scope is the desktop shell: keyboard paths, focus visibility, dialog semantics, contrast, and live
status. It is not a claim that a vector canvas is usable with a screen reader.

## What was checked

| Area | Result | Evidence |
| --- | --- | --- |
| Keyboard shortcuts and tool keys | Shipped | Shortcut map, `tests/ui.test.ts`, packaged UI steps |
| Menu bar keyboard path | Menubar with roles; Escape closes | `MenuBar.tsx`, packaged UI steps |
| Dialog semantics | Every shell dialog has `role="dialog"`/`alertdialog` and `aria-labelledby` | `tests/accessibility.test.ts` |
| Dialog focus and Escape | First/close control focused; Escape cancels | Dialog components, Fidelity/PDF smoke steps |
| Focus visibility | One global `:focus-visible` outline | `src/styles.css`, test |
| Text contrast | Ink, muted, faint, accent-light on chrome ≥ 4.5:1 | `tests/accessibility.test.ts` |
| Control contrast | Accent on chrome ≥ 3:1 for focus/selection | test |
| Toolbars and groups | `role="toolbar"` / `role="group"` with names | `ToolPalette`, `ToolOptionsBar` |
| Live status | Saved/unsaved and rejection states are announced | `StatusBar` `aria-live` |

Measured contrast: ink on chrome **14.88:1**, muted **9.43:1**, faint **5.24:1**, accent-light **6.00:1**, accent
button text **4.84:1**, accent on chrome **3.08:1**.

## Known limits

- The vector canvas has no screen-reader representation of artwork; the Layers panel is the accessible structure.
- No automated screen-reader session (VoiceOver/NVDA) is recorded.
- No forced-colors/high-contrast theme.
- Fixed UI text sizes; no user text-scaling setting.
- Reduced motion is honored on the site, not yet audited across every shell transition.
- The audit is a code/DOM check plus existing packaged keyboard steps, not a full WCAG conformance claim.

## Next

A dedicated accessibility slice can add a canvas alternative description, a skip-to-canvas control, forced-colors
tokens, and a recorded NVDA/VoiceOver pass. These are named, not implied.
