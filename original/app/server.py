from __future__ import annotations

import asyncio
import json
import shutil
import tempfile
from pathlib import Path, PurePosixPath

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles

from . import (
    agent_team,
    approval_manager,
    custom_tool_builder,
    ghostdesk,
    job_manager,
    preview_bridge,
    tool_gate,
    tool_manager,
)
from . import mycomind_builder as builder

ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT / "static"
app = FastAPI(title="MycoMind", docs_url="/api/docs", redoc_url=None)


def sse(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False, default=str)}\n\n"


@app.middleware("http")
async def local_only(request: Request, call_next):
    host = (request.headers.get("host") or "").split(":")[0].strip("[]").lower()
    if host not in {"127.0.0.1", "localhost", "::1", "testserver"}:
        from fastapi.responses import JSONResponse

        return JSONResponse({"detail": "MycoMind is available only on this computer."}, status_code=400)
    return await call_next(request)


@app.on_event("startup")
def startup() -> None:
    builder.init_store()
    approval_manager.init()
    tool_gate.init()
    preview_bridge.start()


@app.on_event("shutdown")
def shutdown() -> None:
    tool_manager.close_runtime()


@app.get("/api/health")
def health() -> dict:
    result = builder.health()
    result["computer"] = ghostdesk.status()
    result["preview_bridge"] = preview_bridge.status()
    return result


@app.get("/api/computer/status")
def computer_status() -> dict:
    return ghostdesk.status()


@app.get("/api/agents")
def agents_status() -> dict:
    return agent_team.roster()


@app.get("/api/approvals")
def approvals(status: str | None = "pending", project_id: str | None = None) -> list[dict]:
    return approval_manager.list_approvals(status, project_id)


@app.post("/api/approvals/{approval_id}/{decision}")
def approval_decision(approval_id: str, decision: str) -> dict:
    try:
        return approval_manager.decide(approval_id, decision)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/tools")
def tools_catalog() -> dict:
    try:
        return tool_manager.catalog()
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Tool catalog unavailable: {exc}") from exc


@app.get("/api/custom-tools/operations")
def custom_tool_operations() -> dict:
    return {"operations": custom_tool_builder.OPERATIONS}


@app.post("/api/custom-tools")
async def create_custom_tool(request: Request) -> dict:
    payload = await request.json()
    try:
        return custom_tool_builder.create_tool(
            str(payload.get("name") or ""),
            str(payload.get("description") or ""),
            str(payload.get("operation") or ""),
            payload.get("input_schema"),
        )
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/custom-tools/{tool_name}/test")
async def test_custom_tool(tool_name: str, request: Request) -> dict:
    payload = await request.json()
    try:
        result = custom_tool_builder.execute(tool_name, payload.get("arguments") or {})
        return {"ok": True, "result": result}
    except (KeyError, ValueError, TypeError, PermissionError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.delete("/api/custom-tools/{tool_name}")
def delete_custom_tool(tool_name: str) -> dict:
    try:
        custom_tool_builder.delete_tool(tool_name)
        return {"deleted": tool_name}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Custom tool not found.") from exc


@app.post("/api/tools/{tool_name}/enabled")
async def update_tool_enabled(tool_name: str, request: Request) -> dict:
    payload = await request.json()
    if not isinstance(payload.get("enabled"), bool):
        raise HTTPException(status_code=400, detail="enabled must be a boolean.")
    try:
        return tool_manager.update_tool(tool_name, payload["enabled"])
    except KeyError as exc:
        raise HTTPException(status_code=404, detail="Custom tool not found.") from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/tool-gate/requests")
def tool_gate_requests(status: str | None = "pending") -> list[dict]:
    return tool_gate.list_requests(status)


def _authorize_tool_gateway(request: Request) -> None:
    import hmac

    expected = ghostdesk.mcp_config()["token"]
    supplied = (request.headers.get("authorization") or "").removeprefix("Bearer ").strip()
    if not supplied or not hmac.compare_digest(supplied, expected):
        raise HTTPException(status_code=401, detail="Tool gateway authentication failed.")


@app.post("/api/tool-gate/requests")
async def create_tool_gate_request(request: Request) -> dict:
    _authorize_tool_gateway(request)
    payload = await request.json()
    tool_name = str(payload.get("tool_name") or "").strip()
    preview = str(payload.get("preview") or "")
    if not tool_name:
        raise HTTPException(status_code=400, detail="A tool name is required.")
    return tool_gate.create(tool_name, preview)


@app.get("/api/tool-gate/requests/{request_id}")
def get_tool_gate_request(request_id: str, request: Request) -> dict:
    _authorize_tool_gateway(request)
    try:
        return tool_gate.get(request_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/tool-gate/requests/{request_id}/{decision}")
def decide_tool_gate_request(request_id: str, decision: str) -> dict:
    try:
        return tool_gate.decide(request_id, decision)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/jobs")
def jobs(project_id: str | None = None) -> list[dict]:
    return job_manager.list_jobs(project_id)


@app.get("/api/jobs/{job_id}")
def job_detail(job_id: str) -> dict:
    try:
        return job_manager.get(job_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/jobs/{job_id}/{action}")
def job_control(job_id: str, action: str) -> dict:
    try:
        return job_manager.control(job_id, action)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/computer/start")
async def computer_start() -> dict:
    try:
        return await asyncio.to_thread(ghostdesk.start)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/api/computer/stop")
async def computer_stop() -> dict:
    try:
        return await asyncio.to_thread(ghostdesk.stop)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.get("/api/computer/logs")
def computer_logs() -> dict:
    try:
        return {"logs": ghostdesk.logs()}
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@app.post("/api/projects/import-github")
async def import_github(payload: dict) -> dict:
    repo_url = (payload.get("repo_url") or "").strip()
    name = (payload.get("name") or "").strip()
    branch = (payload.get("branch") or "").strip()
    if not repo_url:
        raise HTTPException(status_code=400, detail="Enter a GitHub repository URL.")
    try:
        project = await asyncio.to_thread(builder.import_github_project, repo_url, name, branch)
        return builder.project_dict(project)
    except (ValueError, FileNotFoundError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/projects/import-local")
async def import_local(payload: dict) -> dict:
    source_path = (payload.get("source_path") or "").strip()
    name = (payload.get("name") or "").strip()
    try:
        project = await asyncio.to_thread(builder.import_local_project, source_path, name)
        return builder.project_dict(project)
    except (ValueError, FileNotFoundError, OSError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/projects/import-local-folder")
async def import_local_folder(request: Request) -> dict:
    """Import a browser-selected folder without modifying the source files."""
    staging_root = Path(tempfile.mkdtemp(prefix="mycomind-folder-import-"))
    total_bytes = 0
    file_count = 0
    excluded = {
        ".DS_Store",
        ".env",
        ".env.local",
        ".env.development",
        ".env.production",
        ".env.test",
        "credentials.json",
        "secrets.json",
    }
    excluded_dirs = {
        "node_modules",
        ".venv",
        "venv",
        "__pycache__",
        ".pytest_cache",
        ".next",
        ".tanstack",
        ".wrangler",
        ".output",
        "coverage",
        "dist",
        "build",
    }
    try:
        form = await request.form()
        name = str(form.get("name") or "").strip()
        uploads = form.getlist("files")
        if not uploads:
            raise HTTPException(
                status_code=400, detail="Choose a project folder containing at least one file."
            )
        first_filename = ""
        for upload in uploads:
            if not hasattr(upload, "read") or not hasattr(upload, "filename"):
                continue
            raw_name = (upload.filename or "").replace("\\", "/")
            relative = PurePosixPath(raw_name)
            if (
                relative.is_absolute()
                or not relative.parts
                or any(part in {"", ".", ".."} for part in relative.parts)
            ):
                raise HTTPException(
                    status_code=400, detail="The selected folder contains an invalid file path."
                )
            if not first_filename:
                first_filename = relative.parts[0]
            relative_parts = relative.parts[1:] if len(relative.parts) > 1 else relative.parts
            if not relative_parts:
                await upload.close()
                continue
            relative = PurePosixPath(*relative_parts)
            if any(part in excluded_dirs for part in relative.parts[:-1]) or relative.name in excluded:
                await upload.close()
                continue
            if relative.name.endswith((".pem", ".key")) or (
                relative.name.startswith(".env.") and relative.name != ".env.example"
            ):
                await upload.close()
                continue
            destination = staging_root.joinpath(*relative.parts)
            destination.parent.mkdir(parents=True, exist_ok=True)
            with destination.open("wb") as output:
                while chunk := await upload.read(1024 * 1024):
                    total_bytes += len(chunk)
                    if total_bytes > 250 * 1024 * 1024:
                        raise HTTPException(
                            status_code=413,
                            detail="Folder upload exceeds the 250 MB limit. Use Import by folder path for large projects.",
                        )
                    output.write(chunk)
            file_count += 1
            if file_count > 10000:
                raise HTTPException(
                    status_code=413,
                    detail="Folder contains more than 10,000 files. Use Import by folder path instead.",
                )
            await upload.close()
        if file_count == 0:
            raise HTTPException(status_code=400, detail="No importable files were found in that folder.")
        project_name = name or first_filename.replace("-", " ").replace("_", " ").title()
        project = await asyncio.to_thread(builder.import_local_project, str(staging_root), project_name)
        project_path = Path(project["path"])
        metadata_path = project_path / ".mycomind" / "local-import.json"
        metadata = json.loads(metadata_path.read_text())
        metadata["provider"] = "browser-folder-picker"
        metadata["source_path"] = "Browser-selected local folder"
        metadata["git_history_preserved"] = (project_path / ".git").is_dir()
        metadata["upload_file_count"] = file_count
        metadata["upload_size_bytes"] = total_bytes
        metadata_path.write_text(json.dumps(metadata, indent=2) + "\n")
        return builder.project_dict(project)
    except HTTPException:
        raise
    except (ValueError, FileNotFoundError, OSError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    finally:
        shutil.rmtree(staging_root, ignore_errors=True)


@app.get("/api/projects")
def projects() -> list[dict]:
    return builder.list_projects()


@app.post("/api/projects")
def create_project(payload: dict) -> dict:
    name = (payload.get("name") or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="Give the new app a name.")
    if len(name) > 80:
        raise HTTPException(status_code=400, detail="Project names must be 80 characters or fewer.")
    try:
        project = builder.create_project(name, payload.get("template") or "tanstack-start")
        return builder.project_dict(project)
    except (ValueError, FileNotFoundError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/projects/{project_id}/messages")
def messages(project_id: str) -> list[dict]:
    try:
        builder.get_project(project_id)
        return builder.list_messages(project_id)
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/projects/{project_id}/files")
def files(project_id: str) -> dict:
    try:
        project = builder.get_project(project_id)
        return {"project": project["name"], "entries": builder.project_files(project_id)}
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/projects/{project_id}/library")
def project_library(project_id: str) -> dict:
    try:
        project = builder.get_project(project_id)
        return {
            "project": project["name"],
            "staged_packages": builder.staged_packages_for_project(project_id),
        }
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/projects/{project_id}/activity")
def activity(project_id: str) -> list[dict]:
    try:
        builder.get_project(project_id)
        return builder.list_activity(project_id)
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/projects/{project_id}/new-thread")
def new_thread(project_id: str) -> dict:
    try:
        builder.get_project(project_id)
        builder.reset_thread(project_id)
        builder.record_activity(
            project_id, "conversation", "Started a fresh Codex conversation for this project."
        )
        return {"ok": True, "project_id": project_id}
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/projects/{project_id}/preview")
async def start_preview(project_id: str) -> dict:
    try:
        return await asyncio.to_thread(builder.start_preview, project_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except (ValueError, RuntimeError) as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/library")
def library() -> dict:
    items = builder.library_catalog()
    return {"count": len(items), "root": str(builder.LIBRARY_ROOT), "items": items}


@app.post("/api/library/refresh")
def library_refresh() -> dict:
    items = builder.refresh_library_index()
    return {"count": len(items), "items": items}


@app.post("/api/chat", response_model=None)
async def chat(payload: dict):
    message = (payload.get("message") or "").strip()
    project_id = (payload.get("project_id") or "").strip()
    if not message:
        raise HTTPException(status_code=400, detail="Write a request first.")
    if not project_id:
        raise HTTPException(status_code=400, detail="Choose a project or create a new one.")
    if len(message) > 24000:
        raise HTTPException(status_code=413, detail="Requests must be 24,000 characters or fewer.")
    try:
        project = builder.get_project(project_id)
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    risk = approval_manager.classify(message)
    approval_id = (payload.get("approval_id") or "").strip()
    approved = bool(approval_id and approval_manager.consume(approval_id, project_id, message))
    if risk and not approved:
        category, reason = risk
        approval = approval_manager.request(project_id, message, category, reason)
        return JSONResponse(
            {"approval_required": True, "approval": approval},
            status_code=202,
        )

    async def stream():
        yield sse("conversation", {"project_id": project_id, "project_name": project["name"]})
        builder.add_message(project_id, "user", message)
        job = job_manager.create(project_id, message)
        job_id = job["id"]
        job_manager.update(
            job_id,
            status="running",
            progress=5,
            phase="planning",
            kind="started",
            detail="Coordinator started the task.",
        )
        yield sse("job", {"job_id": job_id, "status": "running"})

        project_path = Path(project["path"])
        if (project_path / "package.json").is_file() and not (project_path / "node_modules").is_dir():
            yield sse(
                "status", {"message": "Installing this project's locked dependencies before the build."}
            )
            ok, detail = await asyncio.to_thread(builder.ensure_dependencies, project_path)
            if not ok:
                builder.set_project_status(project_id, "blocked", detail)
                builder.record_activity(project_id, "dependency error", detail)
                builder.add_message(project_id, "assistant", "Dependency installation failed: " + detail)
                job_manager.update(
                    job_id, status="failed", progress=100, kind="failed", detail=detail, error=detail
                )
                yield sse("error", {"message": "Dependency installation failed: " + detail})
                yield sse("done", {"project_id": project_id, "ok": False})
                return
            yield sse("activity", {"kind": "dependencies", "detail": "Project dependencies are ready."})

        assistant_text = ""
        saw_error = False
        codex_message = message
        if approved:
            codex_message = (
                "The user explicitly approved this exact external action through MycoMind's approval gate. "
                "Approval applies only to the action described in this request; do not expand its scope. "
                "If the actual target, amount, recipient, or consequence differs materially, stop and ask again.\n\n"
                + message
            )
        async for kind, data in builder.run_codex(project_id, codex_message, job_id=job_id):
            if kind == "token":
                assistant_text += data.get("text", "")
            elif kind == "error":
                saw_error = True
                builder.add_message(
                    project_id, "assistant", data.get("message", "Codex could not complete the request.")
                )
                job_manager.update(
                    job_id,
                    status="failed",
                    progress=100,
                    kind="failed",
                    detail=data.get("message", "Task failed."),
                    error=data.get("message", ""),
                )
            elif kind == "activity":
                builder.record_activity(project_id, data.get("kind", "activity"), data.get("detail", ""))
                job_manager.update(job_id, kind=data.get("kind", "activity"), detail=data.get("detail", ""))
            elif kind == "phase":
                job_manager.update(
                    job_id,
                    progress=data.get("progress"),
                    phase=data.get("phase"),
                    kind="phase",
                    detail="Workflow stage: " + str(data.get("phase", "unknown")).replace("_", " "),
                    checkpoint="Workflow stage: " + str(data.get("phase", "unknown")).replace("_", " "),
                )
            elif kind == "status":
                job_manager.update(
                    job_id,
                    kind="checkpoint",
                    detail=data.get("message", "Work in progress"),
                    checkpoint=data.get("message", ""),
                )
            yield sse(kind, data)

        _, cancel_requested = job_manager.flags(job_id)
        if cancel_requested:
            job_manager.update(job_id, status="cancelled", kind="cancelled", detail="Task cancelled by user.")
        elif not saw_error:
            try:
                preview = await asyncio.to_thread(builder.start_preview, project_id)
                builder.record_activity(project_id, "preview", "Local preview running at " + preview["url"])
                yield sse("preview", preview)
                job_manager.update(
                    job_id,
                    status="completed",
                    progress=100,
                    phase="complete",
                    kind="completed",
                    detail="Build completed and preview started.",
                    checkpoint="Preview started",
                )
            except Exception as exc:  # noqa: BLE001 - build can succeed even if preview cannot start
                builder.record_activity(project_id, "preview unavailable", str(exc))
                yield sse(
                    "status",
                    {
                        "message": "The code work completed, but the preview could not start: "
                        + str(exc)[:500]
                    },
                )
                job_manager.update(
                    job_id,
                    status="completed",
                    progress=100,
                    phase="complete",
                    kind="completed",
                    detail="Code work completed; preview unavailable.",
                    checkpoint="Code changes completed",
                )
        yield sse("done", {"project_id": project_id, "ok": not saw_error})

    return StreamingResponse(
        stream(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no"},
    )


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC / "index.html")


app.mount(
    "/library-ui",
    StaticFiles(directory=str(ROOT / "library" / "Reusable Libraries" / "UI Components" / "dist")),
    name="library-ui",
)
app.mount("/static", StaticFiles(directory=str(STATIC)), name="static")
