# Step 0 – Bootstrap

## Purpose

Prepare the repository for Spec Kit activation. This step is manual; do not pass it to a Spec Kit skill as implementation work.

## Original bootstrap commands

```bash
uvx --from git+https://github.com/github/spec-kit.git specify init electromate --ai claude
cd electromate
mkdir -p public/assets/images web server/data shared
printf "server/data/*.db\nserver/data/*.db-*\n.env\n" >> .gitignore
```

## Windows/PowerShell equivalent for this repository

Run from the repository root only if the listed folders or ignore rules are still missing:

```powershell
New-Item -ItemType Directory -Force public/assets/images, web, server/data, shared
Add-Content .gitignore "`nserver/data/*.db`nserver/data/*.db-*`n.env"
```

Before running the second command, inspect `.gitignore` to avoid duplicating entries.

## Required assets and reference data

Copy the Electromate logo exports into `public/assets/images/`:

- `electromate-logo-256.avif`
- `electromate-logo-256.png`
- `electromate-logo-256.svg`
- `electromate-logo-256.jpg`
- `electromate-logo-512.avif`
- `electromate-logo-512.png`
- `electromate-logo-512.svg`
- `electromate-logo-512.jpg`

Use the actual files that are supplied for the project; not every format necessarily exists at both sizes.





## Completion criteria

- `specs/APPENDIX.md` exists.
- Required logo assets are available under `public/assets/images/` or another documented authoritative asset location.
- Local environment files and storage credentials are ignored by git.
- The Spec Kit skills are installed under `.devin/skills/`.
