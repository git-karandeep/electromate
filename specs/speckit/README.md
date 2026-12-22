# Electromate Spec Kit Activation Pack

These Markdown files split the source prompt pack at `specs/electromate-spec-kit-prompt.md` into ordered, copy-ready inputs for the installed Spec Kit skills.

## Required reference data

Before activating `speckit-specify`, ensure `specs/APPENDIX.md` exists. It contains the authoritative product data, hero behavior, design tokens, illustrations, checkout rules, API contract, private Blob persistence rules, and validation rules.

The Electromate constitution has already been generated at `.specify/memory/constitution.md` from `01-constitution.md`.

## Activation order

| Order | File | Skill / command | Purpose |
|---|---|---|---|
| 0 | `00-bootstrap.md` | manual | Prepare folders, assets, reference data, and ignore rules. |
| 1 | `01-constitution.md` | `speckit-constitution` | Create or regenerate project governance. |
| 2 | `02-specify.md` | `speckit-specify` | Define what and why; no technology decisions. |
| 3 | `03-clarify.md` | `speckit-clarify` | Record decisions and resolve remaining ambiguity. |
| 4 | `04-plan.md` | `speckit-plan` | Create the technical implementation plan. |
| 5 | `05-tasks.md` | `speckit-tasks` | Generate dependency-ordered implementation tasks. |
| 6 | `06-analyze.md` | `speckit-analyze` | Check cross-artifact consistency. |
| 7 | `07-implement.md` | `speckit-implement` | Execute the planned tasks. |
| 8 | `08-acceptance-checklist.md` | manual / review | Validate implementation acceptance criteria. |

## How to use

1. Complete the bootstrap steps once.
2. For each row in order, open the Markdown file and provide the contents of its **Prompt** section as the user input to the matching skill.
3. Do not skip `specs/APPENDIX.md`; downstream specification, planning, analysis, and implementation treat it as authoritative.
4. After implementation, use the acceptance checklist as the final manual review gate.

## Source

The canonical unsplit source remains `specs/electromate-spec-kit-prompt.md`. If that source changes, update these split files in the same change.
