# Repository instructions

- Inspect the relevant source, configuration, tests and current worktree before editing. Preserve existing behavior and avoid unrelated changes.
- Keep the existing framework-free browser app, Express API, PostgreSQL and Python worker unless the task justifies a compatible alternative.
- Treat user files and account data as private. Never expose or commit credentials, secrets, database dumps, or personal records. Do not initialize, overwrite, or restore over an existing database without explicit authorization.
- Add or update focused tests for behavior changes; run the smallest relevant test/check and report unavailable tools or unverified behavior accurately.
- Update the relevant `docs/` pages and `docs/19_CHANGELOG.md` for feature, infrastructure, dependency, command, security, or operational changes. Keep `README.md` aligned with setup and deployment.
- Update `docs/04_IMPLEMENTED_FEATURES.md` when status changes and `docs/17_FUTURE_FEATURES.md` when roadmap scope changes. Clearly distinguish shipped behavior from proposals.
- Document newly introduced commands, dependencies, environment variables, migrations, and operational requirements. Preserve applied SQL migrations; add a new numbered migration.
- Do not create, expose, or activate a public Cloudflare tunnel without the user's explicit approval.
- Do not commit, push, merge, reset, delete branches, or deploy unless explicitly requested. Do not amend commits unless explicitly requested.
- Do not create PDF/DOCX documentation exports unless an approved, already-available generator exists.
