# Pull Request Workflow

## Rule
**All code changes must go through a pull request. No direct pushes to `main`.**

## Process
1. Create a feature branch: `git checkout -b feat/my-feature`
2. Make changes and commit
3. Push branch: `git push -u origin feat/my-feature`
4. Open PR against `main` via GitHub UI or: `gh pr create`
5. Get review/approval
6. Merge to `main`

## Branch naming
- `feat/` — new features
- `fix/` — bug fixes
- `phase-N/` — phase milestones
- `hotfix/` — urgent production fixes

## What's protected
- `main` — requires PR + review, no direct pushes
- All agents must use PR workflow for all code changes
