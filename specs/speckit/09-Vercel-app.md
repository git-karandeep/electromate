# Feature: Vercel Deployment & GitHub CI/CD

## Objective
Update the existing React application to support automated Vercel production deployment, GitHub Actions CI/CD, and Lighthouse performance auditing.

## Functional Requirements

### 1. Vercel Deployment
- Configure Vercel (Vercel.json) integration with the existing GitHub repository.
- Deploy automatically on successful pushes to `main`.
- Configure production environment variables securely.
- Preserve existing application architecture and functionality.
- Validate production build and deployment health.
- Address SQLite persistence limitations on Vercel if applicable.

### 2. GitHub CI Pipeline
Create `.github/workflows/ci.yml`.

Triggers:
- Push to `main`.
- Pull requests targeting `main`.

Pipeline:
- Checkout repository.
- Configure Node.js.
- Install dependencies using `npm ci`.
- Execute linting and unit tests.
- Validate TypeScript.
- Execute production build.
- Publish build artifacts.
- Fail on validation errors.

### 3. Lighthouse Performance Pipeline
Create `.github/workflows/lighthouse.yml`.

Triggers:
- Push to `main`.
- Manual workflow dispatch.

Requirements:
- Execute Lighthouse CI against the deployed production URL.
- Generate and retain audit reports.
- Validate mobile and desktop performance.
- Enforce minimum Lighthouse scores:

| Metric | Threshold |
|---|---:|
| Performance | 90 |
| Accessibility | 95 |
| Best Practices | 95 |
| SEO | 95 |

Create `.github/lighthouse/lighthouserc.json` for audit configuration.

Ensure Lighthouse runs only after successful production deployment.

### 4. Security & Configuration
- Store deployment URLs and credentials in GitHub Secrets.
- Apply least-privilege GitHub Actions permissions.
- Never commit secrets or environment credentials.
- Configure branch protection and required CI checks.

### 5. Acceptance Criteria
- [ ] Vercel production deployment configured.
- [ ] Automatic deployment from `main`.
- [ ] `ci.yml` created and operational.
- [ ] `lighthouse.yml` created and operational.
- [ ] Lighthouse thresholds enforced.
- [ ] Audit reports generated and retained.
- [ ] GitHub Secrets configured.
- [ ] Existing application functionality preserved.
- [ ] README updated with deployment instructions.

## Implementation Constraints
Inspect the existing framework, package configuration, build scripts, and deployment architecture before making changes. Reuse existing dependencies and conventions. Avoid unnecessary refactoring.

Implement, validate, and document all changes. Report outstanding manual configuration requirements.