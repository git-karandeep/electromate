# Step 7 – Implement

## Skill

Activate `speckit-implement` with the prompt below only after analysis findings have been resolved.

## Prompt

```text
Implement all tasks. Match the original artifact visually and behaviourally using specs/APPENDIX.md. After implementation: run lint, typecheck, web unit tests, server API tests (in-memory order store and mocked Blob), `vite build`, and the Playwright smoke test with checkout against the local adapter; report Lighthouse scores for the built preview; list any deviations from the spec.
```
