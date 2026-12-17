# KAI Studio Copilot instructions

## Mandatory development workflow

1. **Read the project infrastructure first.** Before investigating a task, consult [`documents/PROJECT_INFRA.md`](../documents/PROJECT_INFRA.md). Identify the relevant stable feature IDs and read only their relevant sections.
2. **Navigate directly to the documented source.** Use the documented file paths, symbol names, line ranges, dependency relationships and tests. Do not automatically scan every repository folder.
3. **Verify source locations.** Line numbers are navigation hints. Confirm the symbol and current implementation before editing. If line numbers moved, locate the symbol in the documented file and refresh the index. If that path is missing, perform a targeted symbol/filename search and expand only as technically necessary.
4. **Read minimum necessary context.** Read relevant functions, imports, types, direct dependencies and tests. Avoid unrelated features, full directories and repeatedly reading unchanged files.
5. **Implement only the requested change.** Preserve unrelated working behavior. When changing a shared service, inspect and regression-test the dependent features identified in `PROJECT_INFRA.md`.
6. **Run relevant tests.** Start with focused tests; broaden regression coverage when shared functionality, dependencies or infrastructure change.
7. **Update the infrastructure documentation.** Update affected feature descriptions, status, paths, symbols, line mappings, dependencies, flows, API/configuration references, tests, limitations and diagrams. Add a stable feature ID for a new feature. Run `npm run docs:update`, then `npm run docs:check`.
8. **Complete documentation with the implementation.** Do not consider an application change complete until its corresponding infrastructure documentation is current. Include docs with the implementation in the same commit/PR.

## Token and context optimization

- Read `documents/PROJECT_INFRA.md` before broad source investigation and use its feature IDs to find the relevant files.
- Open only relevant Markdown sections and directly mapped source files; use symbol-based navigation and targeted line ranges where available.
- `documents/PROJECT_SOURCE_INDEX.md` links to focused generated symbol indexes under `documents/source-index/`; open only the group relevant to the task.
- Do not perform unnecessary full-repository scans, reread unchanged files, load unrelated features, or duplicate source bodies in documentation.
- Do not load generated files, `node_modules`, build output, caches, binaries or large lockfiles unless the task specifically requires them.
- Use concise technical summaries and focused test commands.
- Do not reduce necessary correctness, security, dependency analysis or validation to save tokens. If the index is incomplete, do the smallest necessary targeted investigation and refresh it.

## Repository guardrails

- Keep browser document handling local unless the existing feature explicitly sends data to an operator-configured service after user action/consent. Treat uploaded files, account data and environment values as private.
- Never copy secret values into source, documentation, logs or commits. Read `.env.example` for names/purposes, not actual private environment files.
- Preserve the existing browser app, Express API, PostgreSQL, Python worker and migration history unless the task requires a compatible change.
- Do not initialize, overwrite, restore over or run destructive operations against a database without explicit authorization. Use disposable test databases only.
- Do not create, expose or activate a Cloudflare tunnel, deploy, push, merge, reset, delete branches or commit unless explicitly requested.
- Update relevant `docs/` pages and `docs/19_CHANGELOG.md` for feature, infrastructure, dependency, command, security or operational changes; keep README setup/deployment aligned.
- Distinguish shipped behavior from placeholders, proposals and unverified deployment behavior. Do not infer implemented functionality from a route or dependency declaration alone.
