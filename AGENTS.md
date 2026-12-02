## Development environment

- Docker-first and Docker-only development environment.
- Never require Node.js, npm, Python, pip or other development runtimes to be installed on the host.
- Run all dependency installation, development, linting, formatting, testing, data collection and build commands inside Docker containers.
- Use Docker Compose as the standard entry point for project commands.
- Do not execute package managers directly on the host.
- Keep generated data persistent outside containers.
- Keep the local development and CI environments consistent.
- Document Docker-based commands in README.md.

## Deployment

- GitHub Pages is the production hosting target.
- The production application must be entirely static.
- Docker is used for development, testing and build, not as a production runtime.
- Ensure compatibility with GitHub Pages repository subpaths.
- Do not introduce a permanent backend or server-side runtime without explicit user approval.
- Never expose API secrets in the frontend or published static files.
- Keep application builds and data generation independently executable.
- Verify PWA installation, offline functionality and Service Worker scope against the actual deployment path.

## Project data

- Treat `PROJECT_SPEC.md` as the functional reference and `data/tour.json` as a provisional, unordered transcription, not verified concert history.
- Do not invent lyrics, external identifiers, video references, setlists or statistics. Record uncertainty and provenance.
- Do not publish lyrics or third-party data without establishing the relevant rights; attribution alone is insufficient.
- Keep private raw responses, credentials and generated protected content out of Git and public assets.
- Keep collection and static application builds independent; validate generated data before replacing a valid release.

## Work tracking and handoff

- Follow Semantic Versioning (SemVer) for project versions.
- Use Conventional Commits for commit messages.
- At the start of substantial work, read `docs/SUIVI.md` alongside `PROJECT_SPEC.md`; verify its claims against the repository and available local data.
- Keep `docs/SUIVI.md` current when work changes the project state: record completed work, exact remaining steps, blockers and decisions, verification, and the location and Git status of generated or private data. Replace stale status rather than accumulating contradictory snapshots.
- When the user requests a handoff, update the tracking file in the repository so another agent or chat can resume without relying on conversation history. Do not copy secrets or protected content into it.
- The user authorizes local Git commits during development and handoffs. Commit completed, reviewed changes and the updated tracking file as work progresses or before ending a handoff; do not require renewed permission for each commit. Keep commits focused and report their identifiers.
- Inspect `git status` and the diff before committing. Preserve unrelated or pre-existing user changes and do not stage them without authorization. Never commit secrets, ignored private data, or protected content without explicit authorization. The user has authorized the tour lyrics pack in `public/data/lyrics-tour.json`. Do not push or publish unless the user authorizes it.
