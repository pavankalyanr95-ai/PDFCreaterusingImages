# 09 — Git workflow

## Repository facts

- Repository: `pavankalyanr95-ai/PDFCreaterusingImages`.
- Remote `origin` uses SSH: `git@github.com:pavankalyanr95-ai/PDFCreaterusingImages.git`. No credential is embedded in the remote URL.
- Branch at documentation time: `copilot/worktree-2026-12-11T01-46-27-91df`; local refs included `main` and another Copilot worktree branch.
- Recent history included merge `d43cd25`, feature commit `168fb5e` (“feat: add self-hosted KAI Studio platform”) and earlier changes. This is a local snapshot, not a complete remote branch inventory.
- `.gitignore` excludes environment files, node_modules, data, secrets, backups, dumps and IDE/build files.
- No formal branching policy is configured. Actions runs PR/push checks on `main` and tags; releases build/push container images to GHCR on `v*` tags.

## Daily reviewed workflow

```sh
git status --short --branch
git switch -c docs/update-technical-guide
# edit and validate
git diff --check
git diff --stat
git diff
git add README.md AGENTS.md docs/
git status --short
git commit -m "docs: add KAI Studio technical guide"
git push -u origin HEAD
```

These are recommended examples, not commands run during documentation. Commit/push requires the user's explicit approval in this task environment.

## Common safe commands

```sh
git clone git@github.com:pavankalyanr95-ai/PDFCreaterusingImages.git
git status
git diff
git log --oneline --decorate -20
git fetch origin
git branch --all
git switch <branch>
git switch -c <new-branch>
git merge <branch>
git tag -a v1.0.1 -m "KAI Studio v1.0.1"
git push origin v1.0.1
```

Resolve conflicts by inspecting each conflict, preserving valid work, running tests, staging only corrected files and committing the merge. For a safe undo, prefer `git revert <commit>` (creates a new inverse commit) over rewriting shared history. Never use destructive reset/force-push without explicit review/approval.

## SSH authentication

Configure a personal GitHub SSH key in the user's account and verify with `ssh -T git@github.com`; never copy a private key into the repository or documentation. Git authentication method is inferred from the configured SSH remote; successful authentication was not verified. Push rejection may mean missing permission, remote commits, branch protection, or an unconfigured key; fetch and reconcile rather than force-pushing.
