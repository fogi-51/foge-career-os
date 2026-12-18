# FOGE Multi-AI Development Team

## Goal
A zero-additional-cost, GitHub-centered workflow for using ChatGPT and Claude together on FOGE Career OS without a self-hosted server or changing production code.

## Current operating model

| Role | Responsibility | How it runs |
| --- | --- | --- |
| ChatGPT Architect | Inspect requirements, plan changes, define acceptance criteria | ChatGPT conversation / connected GitHub tools |
| Claude Implementer | Implement requested changes and open a PR | Claude GitHub App or Claude Code, after the owner connects it |
| ChatGPT Reviewer | Review the PR diff, challenge assumptions, check security and acceptance criteria | ChatGPT conversation / connected GitHub tools |
| GitHub CI | Run lint and production build for PRs | Existing GitHub Actions quality workflow |
| Vercel | Generate preview deployments when configured for PRs | Existing Vercel-GitHub integration |

## Important cost and automation boundary
This repository currently has no configured ChatGPT or Anthropic API credentials, and no AI orchestration service is provisioned. A GitHub workflow cannot make two consumer chat subscriptions talk to each other automatically without an authorized integration. API-based agent loops can incur separate usage charges.

Therefore this bootstrap intentionally does not add API keys, paid services, external AI calls, or a self-hosted server. Claude's GitHub App/Claude Code connection must be authorized by the repository owner. ChatGPT can plan and review through its connected GitHub capabilities. This gives a practical collaborative workflow, but not an always-on autonomous agent-to-agent loop yet.

## Task lifecycle
1. Owner describes a task in ChatGPT.
2. Architect inspects the relevant code and writes acceptance criteria.
3. Claude implements on a dedicated branch, following `CLAUDE.md` and `AGENTS.md`.
4. Claude opens a pull request; do not push to `main`.
5. GitHub Actions runs the existing lint and production build checks.
6. ChatGPT independently reviews the diff and reports issues.
7. Claude addresses review findings and CI failures.
8. Owner approves merge. Vercel may build a Preview deployment from the PR.
9. Production deployment happens only after the owner's approval and the repository's normal deployment checks.

## Repository protections to enable
In GitHub Settings → Rules → Rulesets, create a branch ruleset targeting `main`:
- Require a pull request before merging.
- Require the `Quality checks / validate` status check.
- Block force pushes and branch deletion.
- Do not enable automatic merging until the workflow is proven reliable.

These are owner-side settings and are not changed by this bootstrap.

## Claude connection
Install/authorize the official Claude GitHub App for this repository: https://github.com/apps/claude
Grant access only to `foge-career-os` initially. Review the permissions GitHub displays before approving. Do not paste API keys into issues, PRs, chat, or source files.

## Current validation
The existing `.github/workflows/quality.yml` already runs `npm run lint` and `npm run build` on pull requests and pushes to `main`. This setup preserves that workflow and adds agent instructions and a consistent PR review contract.
