# Build and Validation Notes

## ReUI sandbox
- Runtime: React 19.3.1, Vite 7.3.8, Tailwind CSS 4.3.5, TypeScript 5.9.3.
- shadcn CLI: 4.23.0 for ReUI registry resolution.
- Registry style: `base-nova` (Base UI).
- `npm run build`: passed (TypeScript + Vite production build).
- Production chunks after lazy-loading examples:
  - App entry: approximately 353 kB uncompressed.
  - Data-grid example: approximately 219 kB.
  - Filter example: approximately 325 kB.
  - Styles: approximately 143 kB.
- Vite emits non-fatal warnings that the upstream module-level `"use no memo"` directives are ignored by Rollup. Build still completes. If React Compiler is introduced later, verify compiler integration separately.
- Local dev server: `http://localhost:4178/`, HTTP 200 confirmed.
- App and example module requests return HTTP 200.
- Full real-browser interaction and accessibility tests remain pending.

## Specialist integrations
- Runtime: React 18.3.1.
- Direct packages: assistant-ui 0.15.38, Tremor 3.18.7, Plate 53.5.8.
- npm install: passed, zero reported vulnerabilities.
- `npm run typecheck`: passed.
- This is an import smoke test only; no app rendering or model-provider integration yet.

## Existing stable MyComind UI package
- Left unchanged.
- Current test suite during this audit: 25 passing tests.
