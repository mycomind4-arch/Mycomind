# MycoMind

MycoMind is a private, local application builder for your own projects. It uses the Manus chat-and-preview interface, your reusable engine/component library, and the Codex CLI authenticated through your ChatGPT account. It does not require an OpenAI API key or separate API billing.

## What it does

- Accepts plain-English app-building and refinement requests in a chat interface.
- Starts with the existing TanStack Start starter and the vendor packages from your library.
- Registers existing projects such as Appeal Mail, creates new app folders outside this repository, imports GitHub repositories, and copies existing local project folders as separate local projects.
- Gives the coding agent the selected app folder as its workspace and runs it with Codex's workspace-write sandbox.
- Inspects the staged library packages before creating new UI; it prefers reusable components over rebuilding them.
- Selects additional relevant first-party packages from the local library and stages their source into the selected app under `.mycomind/staged-library` so the agent can inspect and reuse them.
- Runs the project's checks and starts a local preview that appears in the right-hand panel.
- Keeps project files, conversation history, and build activity on this Mac.

## Start MycoMind

Requirements: macOS, Python 3.11+, Node.js/npm, and Codex CLI signed in with your ChatGPT account. GitHub CLI (`gh`) signed in with `gh auth login` is required only for repository imports.

```bash
cd /Users/macdizzle/Standalone
cp .env.example .env   # optional; defaults are already local
./run.sh
```

Open http://127.0.0.1:4321.

Codex authentication is checked using `codex login status`. MycoMind calls `codex exec` in non-interactive JSON mode, ignores the user's global Codex plugin/MCP configuration to avoid unrelated connector prompts, and explicitly passes `--sandbox workspace-write --approve-for-me` for both new and resumed sessions, rooted at the selected app folder. The agent can modify that app folder; it cannot write to the central library or other projects through that sandbox. No API key is read or stored by MycoMind.

## Projects

- The existing `/Users/macdizzle/Projects/Appeal-Mail` project is registered automatically when MycoMind starts.
- Use **New app** to create another application under `~/Projects/MycoMind Apps/` from the private TanStack starter.
- Each app has its own folder, package manifest, staged vendor tarballs, AGENTS.md build rules, and `.mycomind/library-index.json` snapshot.
- Use **Import GitHub repo** to clone a public or private `github.com/owner/repo` into a separate project folder. You can specify a branch and optional local project name. Private imports use the existing `gh` sign-in.
- Use **Import local project** and paste the full folder path from your Mac. MycoMind copies it into the workspace, leaves the source folder untouched, and preserves `.git` history when present. Dependency folders, build caches, common local secret files (`.env`, private keys, credentials files), and logs are excluded from the copy; add any needed environment values separately in the imported copy.
- Imported repositories retain their `.git` history and remote configuration. MycoMind does not modify or push to the original GitHub repository; local edits remain in the imported copy until you explicitly push them yourself.
- MycoMind itself lives here in `/Users/macdizzle/Standalone`; generated and imported apps remain separate projects.

## Library

The reusable library is copied into `./library/` from the existing Standalone Engines collection. Dependency caches, virtual environments, Git metadata, local secrets, and generated build caches were excluded. Compiled package output and vendor tarballs were retained where present.

The library panel reads package manifests and README descriptions from this local copy. **Refresh library index** rescans it. The TanStack starter used for new apps is `library/Reusable Libraries/MyComind TanStack Starter`. When a request matches another first-party package, MycoMind stages that package's source into the selected app and records it in the project manifest. UI/frontend requests also stage the Component Foundry ReUI source and its component catalog as read-only reference; the agent copies only the components it needs into the app and preserves license notices. Frontend-only requests do not stage backend engines. React 18 specialist integrations are opt-in and are not mixed into the React 19 starter by default. Staged packages remain with that app for later refinements.

## Safety and limitations

- MycoMind binds to `127.0.0.1` only.
- Codex is explicitly launched with `--sandbox workspace-write --approve-for-me`, scoped to the selected app folder. Do not change this to danger-full-access for routine app building.
- MycoMind does not deploy, publish, push GitHub changes, or edit the central library automatically.
- Dependency installation uses npm when a new app needs it; this is separate from model/API billing.
- If Codex reports a ChatGPT usage limit, MycoMind reports it honestly and does not silently switch to an API provider or mock-generated code.
- The current ChatGPT account's Codex quota may limit actual agent runs. The interface and local project management still work while that quota is unavailable.

## Preserved Manus source

The original Manus agent modules, original Manus static UI, old tests, and deployment/MCP scaffolding are preserved under `legacy/manus-agent/` for reference. They are not imported by the active MycoMind runtime; the active chat route uses Codex CLI only.

## Architecture

- `static/` — adapted Manus chat, activity, file, library, and live-preview interface.
- `app/server.py` — localhost FastAPI routes and SSE chat stream.
- `app/mycomind_builder.py` — project registry, library catalog, package staging, Codex CLI runner, and preview process manager.
- `library/` — local reusable engines, components, and TanStack starter.
- `data/` — local SQLite project/chat/activity records and preview logs (ignored by Git).

## Verification

```bash
.venv/bin/python -m pytest -q
.venv/bin/python -m compileall -q app
node --check static/app.js
```

## Build the Appeal Mail frontend through MycoMind

1. Start MycoMind with `./run.sh` and open `http://127.0.0.1:4321`.
2. `Appeal Mail` is registered automatically from `~/Projects/Appeal-Mail` and appears in the project sidebar.
3. Select **Build Appeal Mail** or enter a plain-English request in the composer. The selected project folder is the only app workspace Codex may modify.
4. MycoMind stages relevant first-party library packages, supplies the app-building skill and library catalogue to Codex, streams build activity, runs the project's checks, and starts the local preview.
5. The **Preview**, **Files**, **Library**, and **Activity** tabs show the result and what was reused.

The Appeal Mail preview is currently available at `http://127.0.0.1:4310`. The MycoMind builder is at `http://127.0.0.1:4321`.

**Agent availability is separate from app availability.** Codex is currently authenticated with ChatGPT, but this account has reported that its Codex usage limit has been reached. MycoMind remains available for project/library inspection and previews; new agent-generated changes will resume when Codex access is available. MycoMind does not silently switch providers or use an API key.


### Import a local folder from the browser

Use **Choose project folder…** in MycoMind to select a folder with the native folder chooser. The selected files are uploaded to the local MycoMind server, filtered for common secrets and generated dependencies/caches, and copied into the separate MycoMind Apps workspace. The source folder is not modified. Browser folder selection may omit hidden .git data; use **Import by folder path** when preserving Git history is important. Folder-picker uploads are limited to 250 MB and 10,000 files.

## Virtual computer (GhostDesk)

MycoMind includes an optional GhostDesk Linux desktop runtime. Open the
**Computer** panel in the inspector to start or stop it and view the noVNC
desktop. When running, MycoMind adds the GhostDesk Streamable HTTP MCP server
to Codex build sessions so the agent can use Firefox and visual desktop tools.

The runtime is local-only: MCP is published on `127.0.0.1:3100`, noVNC on
`127.0.0.1:6180`, and its bearer token is stored in `data/ghostdesk.json`
with owner-only permissions. The container is limited to 2 GiB RAM and 1.5
CPUs, with a persistent named home volume and no host project-directory mount.
Do not expose these ports to a LAN or the internet. See
[`docs/GHOSTDESK-INTEGRATION.md`](docs/GHOSTDESK-INTEGRATION.md) for details.
