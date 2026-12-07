import "/library-ui/components/approval-card-element.js";

const $ = (id) => document.getElementById(id);
let approvalQueueSignature = "";
let approvalQueuePolling = false;
let jobQueueSignature = "";
let jobQueuePolling = false;

const state = {
  projects: [],
  projectId: localStorage.getItem("mycomind.project") || "",
  library: [],
  pane: "preview",
  busy: false,
  previewUrl: "",
  activity: [],
};

async function api(path, options = {}) {
  const init = { ...options, headers: { ...(options.headers || {}) } };
  if (init.body && typeof init.body !== "string" && !(init.body instanceof FormData)) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(init.body);
  }
  const response = await fetch(path, init);
  const type = response.headers.get("content-type") || "";
  const payload = type.includes("json") ? await response.json() : await response.text();
  if (!response.ok) {
    const detail = payload && typeof payload === "object" ? payload.detail : payload;
    throw new Error(detail || response.statusText);
  }
  return payload;
}

function escapeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
}

function setBusy(value) {
  state.busy = value;
  $("sendButton").disabled = value;
  $("prompt").disabled = value;
  $("sendButton").querySelector("span").textContent = value ? "Working" : "Build";
  $("sendButton").querySelector("b").textContent = value ? "…" : "↑";
}

function addMessage(role, text, options = {}) {
  $("welcome")?.remove();
  const item = document.createElement("article");
  item.className = "message " + role + (options.error ? " message-error" : "");
  const label = document.createElement("div");
  label.className = "message-label";
  label.textContent = role === "user" ? "YOU" : "MYCOMIND";
  const body = document.createElement("div");
  body.className = "message-body";
  body.textContent = text || "";
  item.append(label, body);
  $("conversation").append(item);
  $("conversation").scrollTop = $("conversation").scrollHeight;
  return body;
}

function addActivity(kind, detail, status = "") {
  const entry = {
    kind: kind || "Activity",
    detail: detail || "",
    status,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };
  state.activity.push(entry);
  state.activity = state.activity.slice(-80);
  if (state.pane === "activity") renderActivity();
}

function renderProjects() {
  const host = $("projectList");
  host.replaceChildren();
  if (!state.projects.length) {
    const empty = document.createElement("p");
    empty.className = "sidebar-empty";
    empty.textContent = "No apps yet";
    host.append(empty);
  }
  for (const project of state.projects) {
    const button = document.createElement("button");
    button.className = "project-item" + (project.id === state.projectId ? " selected" : "");
    button.type = "button";
    const icon = document.createElement("span");
    icon.className = "project-icon";
    icon.textContent = project.name.slice(0, 1).toUpperCase();
    const copy = document.createElement("span");
    copy.className = "project-copy";
    const name = document.createElement("b");
    name.textContent = project.name;
    const status = document.createElement("small");
    status.textContent = project.last_error && /usage limit/i.test(project.last_error) ? "Waiting for Codex quota" : project.last_status === "blocked" ? "Needs attention" : project.last_status === "completed" ? "Recently updated" : "TanStack app";
    copy.append(name, status);
    button.append(icon, copy);
    button.addEventListener("click", () => selectProject(project.id));
    host.append(button);
  }
  const active = state.projects.find((p) => p.id === state.projectId);
  $("projectTitle").textContent = active?.name || "Choose an application";
  $("activeProject").textContent = active?.name || "Select an app";
}

async function loadProjects() {
  state.projects = await api("/api/projects");
  if (!state.projects.some((p) => p.id === state.projectId)) {
    const preferred = state.projects.find((p) => p.id === "appeal-mail");
    state.projectId = preferred?.id || state.projects[0]?.id || "";
  }
  if (state.projectId) localStorage.setItem("mycomind.project", state.projectId);
  renderProjects();
}

async function selectProject(id) {
  state.projectId = id;
  localStorage.setItem("mycomind.project", id);
  const selected = state.projects.find((project) => project.id === id);
  state.previewUrl = selected?.preview_url || "";
  renderProjects();
  await loadMessages();
  await renderPane();
}

async function loadMessages() {
  $("conversation").replaceChildren();
  if (!state.projectId) {
    $("conversation").innerHTML = '<div class="welcome"><div class="eyebrow">READY WHEN YOU ARE</div><h2>Start with an<br><em>idea.</em></h2><p>Create your first application using your reusable library.</p></div>';
    return;
  }
  const messages = await api("/api/projects/" + encodeURIComponent(state.projectId) + "/messages");
  if (!messages.length) {
    $("conversation").innerHTML = '<div class="welcome" id="welcome"><img class="welcome-logo" src="/static/mycomind-logo.webp" alt="MycoMind" /><p>Describe what you want. MycoMind will inspect the reusable components, build in this app folder, run the checks, and give you a live preview.</p><div class="suggestions"><button data-project="appeal-mail" data-prompt="Build a polished, responsive landing page for Appeal Mail. Use the existing UI components and legal evidence UI from my library. Frontend only."><span>✳</span><b>Build Appeal Mail</b><small>Landing page using your library</small></button><button data-prompt="Improve the visual quality and usability of the current app interface. Inspect the existing components first, make focused improvements, and run the tests."><span>◇</span><b>Refine this app</b><small>Polish layout and details</small></button><button data-action="new-project"><span>▧</span><b>Start a new app</b><small>Create a separate TanStack project</small></button></div></div>';
    bindSuggestions();
    return;
  }
  for (const message of messages) addMessage(message.role, message.content);
}

function bindSuggestions() {
  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", async () => {
      const targetProject = button.dataset.project;
      if (targetProject && state.projectId !== targetProject) {
        const exists = state.projects.some((project) => project.id === targetProject);
        if (exists) await selectProject(targetProject);
      }
      $("prompt").value = button.dataset.prompt || "";
      $("prompt").focus();
      resizePrompt();
    });
  });
  document.querySelectorAll('[data-action="new-project"]').forEach((button) => {
    button.addEventListener("click", createProject);
  });
}

async function loadHealth() {
  const data = await api("/api/health");
  const pill = $("connection");
  pill.classList.toggle("connected", !!data.auth?.authenticated);
  pill.classList.toggle("disconnected", !data.auth?.authenticated);
  if (data.last_codex_error && /usage limit/i.test(data.last_codex_error)) {
    pill.classList.add("warning");
    pill.innerHTML = "<i></i> Codex limit reached";
    pill.title = data.last_codex_error;
  } else {
    pill.innerHTML = "<i></i> " + escapeText(data.auth?.message || "Codex not connected");
    pill.title = "Uses your ChatGPT sign-in through Codex CLI. No API key.";
  }
  $("libraryCount").textContent = data.library_count + " indexed packages and engines";
}

async function loadLibrary() {
  const data = await api("/api/library");
  state.library = data.items || [];
  $("libraryCount").textContent = data.count + " indexed packages and engines";
}

function askGithubDetails() {
  return new Promise((resolve) => {
    const dialog = $("githubDialog");
    const form = $("githubImportForm");
    const url = $("githubRepoUrl");
    const branch = $("githubBranch");
    const name = $("githubProjectName");
    let settled = false;
    const finish = (value) => { if (!settled) { settled = true; resolve(value); } };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!url.value.trim()) { url.focus(); return; }
      const value = { repo_url: url.value.trim(), branch: branch.value.trim(), name: name.value.trim() };
      dialog.close();
      finish(value);
    }, { once: true });
    dialog.addEventListener("close", () => finish(null), { once: true });
    $("cancelGithub").onclick = () => dialog.close();
    url.value = ""; branch.value = ""; name.value = "";
    dialog.showModal(); url.focus();
  });
}

async function importGithub() {
  const details = await askGithubDetails();
  if (!details) return;
  const button = $("importGithub");
  button.disabled = true;
  button.textContent = "Importing repository…";
  try {
    const project = await api("/api/projects/import-github", {
      method: "POST",
      body: details,
    });
    await loadProjects();
    await selectProject(project.id);
    addActivity("GitHub import", project.name + " imported into " + project.path + ". Original GitHub repository was not changed.");
    openPane("files");
    addMessage("assistant", "Repository imported successfully. I kept the original GitHub repository unchanged. This local copy is now a MycoMind project; inspect it, then ask me to improve or extend it.");
  } catch (error) {
    window.alert(error.message || String(error));
  } finally {
    button.disabled = false;
    button.innerHTML = "<span>↧</span> Import GitHub repo";
  }
}


async function importLocalByPath() {
  const sourcePath = window.prompt("Paste the full path to the existing project folder on this Mac (for example: /Users/macdizzle/Projects/MyApp):");
  if (!sourcePath?.trim()) return;
  const name = window.prompt("Project name (leave blank to use the folder name):") || "";
  const button = $("importLocalPath");
  button.disabled = true;
  button.textContent = "Importing local project…";
  try {
    const project = await api("/api/projects/import-local", {
      method: "POST",
      body: { source_path: sourcePath.trim(), name: name.trim() },
    });
    await finishLocalImport(project, "Imported from " + sourcePath.trim() + ".");
  } catch (error) {
    window.alert(error.message || String(error));
  } finally {
    button.disabled = false;
    button.innerHTML = "<span>⌘</span> Import by folder path";
  }
}

async function uploadLocalFolder(files) {
  if (!files?.length) return;
  const firstPath = files[0].webkitRelativePath || files[0].name;
  const folderName = firstPath.split("/")[0] || "Imported Project";
  const name = folderName;
  const button = document.querySelector(".folder-picker");
  button?.classList.add("is-uploading");
  if (button) button.setAttribute("aria-busy", "true");
  try {
    const form = new FormData();
    form.append("name", name.trim());
    for (const file of files) {
      const relativePath = file.webkitRelativePath || file.name;
      form.append("files", file, relativePath);
    }
    const project = await api("/api/projects/import-local-folder", { method: "POST", body: form });
    await finishLocalImport(project, "Imported using the folder picker. The original folder was not changed.");
  } catch (error) {
    window.alert(error.message || String(error));
  } finally {
    button?.classList.remove("is-uploading");
    button?.removeAttribute("aria-busy");
    $("localFolderPicker").value = "";
  }
}

async function finishLocalImport(project, detail) {
  await loadProjects();
  await selectProject(project.id);
  addActivity("Local project import", project.name + " copied into " + project.path + ". " + detail);
  openPane("files");
  const gitMessage = " If the browser included the hidden .git directory, Git history was preserved; otherwise use Import by folder path to preserve it.";
  addMessage("assistant", "Local project imported successfully. The original folder was left untouched. Dependencies, generated caches, and common secret files were excluded." + gitMessage + " Inspect the files, then ask me to analyze or improve the project.");
}

function askProjectName() {
  return new Promise((resolve) => {
    const dialog = $("projectDialog");
    const form = $("projectNameForm");
    const input = $("projectNameInput");
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const onSubmit = (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) { input.focus(); return; }
      dialog.close();
      finish(value);
    };
    form.addEventListener("submit", onSubmit, { once: true });
    dialog.addEventListener("close", () => finish(""), { once: true });
    $("cancelProject").onclick = () => dialog.close();
    input.value = "";
    dialog.showModal();
    input.focus();
  });
}

async function createProject() {
  const name = await askProjectName();
  if (!name) return;
  try {
    const project = await api("/api/projects", { method: "POST", body: { name, template: "tanstack-start" } });
    await loadProjects();
    await selectProject(project.id);
    addActivity("Project created", project.name + " copied from the TanStack starter.");
    openPane("files");
  } catch (error) {
    window.alert(error.message || String(error));
  }
}

function openPane(name) {
  state.pane = name;
  $("workspace").classList.add("panel-open");
  document.querySelectorAll(".tab").forEach((tab) => {
    const active = tab.dataset.pane === name;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  renderPane();
}

async function renderPane() {
  const body = $("inspectorBody");
  body.replaceChildren();
  if (state.pane === "computer") {
    await renderComputer();
    return;
  }
  if (state.pane === "agents") {
    await renderAgents();
    return;
  }
  if (state.pane === "jobs") {
    await renderJobs();
    return;
  }
  if (state.pane === "approvals") {
    await renderApprovals();
    return;
  }
  if (state.pane === "tools") {
    await renderTools();
    return;
  }
  if (!state.projectId) {
    body.textContent = "Choose or create an application to use this panel.";
    return;
  }
  try {
    if (state.pane === "preview") {
      if (state.previewUrl) {
        const frame = document.createElement("iframe");
        frame.className = "preview-frame";
        frame.src = state.previewUrl;
        frame.title = "Live application preview";
        body.append(frame);
      } else {
        const empty = document.createElement("div");
        empty.className = "preview-empty";
        empty.innerHTML = '<div class="preview-empty-icon">▣</div><b>Your live preview will appear here</b><p>Ask MycoMind to build the app, then start the local preview.</p><button id="startPreview">Start preview</button>';
        body.append(empty);
        $("startPreview").addEventListener("click", startPreview);
      }
    } else if (state.pane === "files") {
      const data = await api("/api/projects/" + encodeURIComponent(state.projectId) + "/files");
      const title = document.createElement("h3");
      title.textContent = "Project files";
      body.append(title);
      const list = document.createElement("div");
      list.className = "file-list";
      for (const file of data.entries) {
        const row = document.createElement("div");
        row.className = "file-row";
        row.innerHTML = "<span>" + (file.path.endsWith(".tsx") ? "◈" : "·") + "</span><code>" + escapeText(file.path) + "</code><small>" + formatSize(file.size) + "</small>";
        list.append(row);
      }
      body.append(list);
    } else if (state.pane === "library") {
      const stagedData = await api("/api/projects/" + encodeURIComponent(state.projectId) + "/library");
      const stagedTitle = document.createElement("h3");
      stagedTitle.textContent = "Staged in this app · " + (stagedData.staged_packages || []).length;
      body.append(stagedTitle);
      if ((stagedData.staged_packages || []).length) {
        for (const item of stagedData.staged_packages) {
          const stagedCard = document.createElement("article");
          stagedCard.className = "library-card staged-card";
          const stagedName = document.createElement("b");
          stagedName.textContent = item.name;
          const stagedMeta = document.createElement("small");
          stagedMeta.textContent = (item.version || "source") + " · copied into this app · read-only";
          stagedCard.append(stagedName, stagedMeta);
          body.append(stagedCard);
        }
      } else {
        const none = document.createElement("p");
        none.className = "panel-note";
        none.textContent = "No additional packages have been staged for this app yet. Matching packages are copied in before the agent starts.";
        body.append(none);
      }
      const title = document.createElement("h3");
      title.textContent = state.library.length + " packages and engines in your library";
      body.append(title);
      const note = document.createElement("p");
      note.className = "panel-note";
      note.textContent = "MycoMind checks this library before generating components. Each new app receives a staged copy of the TanStack starter and its vendor packages.";
      body.append(note);
      for (const item of state.library) {
        const card = document.createElement("article");
        card.className = "library-card";
        const heading = document.createElement("b");
        heading.textContent = item.name;
        const meta = document.createElement("small");
        meta.textContent = item.kind + " · " + item.category + (item.version ? " · " + item.version : "");
        const desc = document.createElement("p");
        desc.textContent = item.description || "Reusable package from the local library.";
        card.append(heading, meta, desc);
        body.append(card);
      }
      const refresh = document.createElement("button");
      refresh.className = "subtle-action";
      refresh.textContent = "Refresh library index";
      refresh.addEventListener("click", refreshLibrary);
      body.append(refresh);
    } else if (state.pane === "activity") {
      await renderActivity();
    }
  } catch (error) {
    const message = document.createElement("p");
    message.className = "panel-error";
    message.textContent = error.message || String(error);
    body.append(message);
  }
}

async function renderAgents() {
  const body = $("inspectorBody");
  body.replaceChildren();
  const heading = document.createElement("h3");
  heading.textContent = "MycoMind agent team";
  body.append(heading);
  try {
    const team = await api("/api/agents");
    const summary = document.createElement("div");
    summary.className = "agent-team-summary";
    const title = document.createElement("b");
    title.textContent = team.backend || "Native specialist agents";
    const limit = document.createElement("span");
    limit.className = "agent-team-limit";
    limit.textContent = "Up to " + team.max_concurrent_specialists + " specialists at once";
    const note = document.createElement("p");
    note.textContent = team.coordination || "";
    summary.append(title, limit, note);
    body.append(summary);
    for (const agent of team.agents || []) {
      const card = document.createElement("article");
      card.className = "library-card agent-card";
      const head = document.createElement("div");
      head.className = "agent-card-head";
      const name = document.createElement("b");
      name.textContent = agent.title;
      const status = document.createElement("span");
      status.className = "agent-available";
      status.textContent = "Available";
      head.append(name, status);
      const description = document.createElement("p");
      description.textContent = agent.description;
      card.append(head, description);
      body.append(card);
    }
    const permissions = document.createElement("p");
    permissions.className = "panel-note";
    permissions.textContent = team.permissions_note || "";
    body.append(permissions);
    const usage = document.createElement("p");
    usage.className = "panel-note";
    usage.textContent = "Specialists share the parent session's model and available tools. Delegation uses additional model capacity, so simple changes stay with the coordinator.";
    body.append(usage);
  } catch (error) {
    const problem = document.createElement("p");
    problem.className = "panel-error";
    problem.textContent = error.message || String(error);
    body.append(problem);
  }
}

async function renderApprovals() {
  const body = $("inspectorBody");
  body.replaceChildren();
  const heading = document.createElement("h3"); heading.textContent = "Approval queue"; body.append(heading);
  const note = document.createElement("p"); note.className = "panel-note";
  note.textContent = "External or consequential actions are held here until you explicitly approve them. Approval applies only to the exact project and request shown.";
  body.append(note);
  try {
    const query = state.projectId ? "&project_id=" + encodeURIComponent(state.projectId) : "";
    const [rows, toolRows] = await Promise.all([
      api("/api/approvals?status=pending" + query),
      api("/api/tool-gate/requests?status=pending"),
    ]);
    approvalQueueSignature = JSON.stringify([
      rows.map((item) => [item.id, item.status]),
      toolRows.map((item) => [item.id, item.status]),
    ]);
    if (!rows.length && !toolRows.length) {
      const empty = document.createElement("p"); empty.className = "panel-note";
      empty.textContent = "No actions are waiting for approval."; body.append(empty);
    }
    if (toolRows.length) {
      const toolHeading = document.createElement("h3"); toolHeading.textContent = "Live computer & browser actions · " + toolRows.length; body.append(toolHeading);
      const toolNote = document.createElement("p"); toolNote.className = "panel-note";
      toolNote.textContent = "These are actual GhostDesk or Playwright browser actions paused before execution. Read-only observation and navigation pass; browser text entry, form choices, clipboard reads and consequential controls wait here. Typed text is redacted in this preview. Check the Computer tab before approving coordinate-based actions.";
      body.append(toolNote);
      for (const item of toolRows) {
        const card = document.createElement("mycomind-approval-card");
        card.configure({
          title: "Computer/browser action · " + item.tool_name,
          description: "Paused before execution. Review the current computer/browser page before approving this action.",
          details: item.preview,
          timestamp: new Date(item.created_at).toLocaleString(),
          approveLabel: "Approve this action",
          rejectLabel: "Deny",
          onApprove: async () => {
            await api("/api/tool-gate/requests/" + item.id + "/approved", { method: "POST", body: {} });
            await renderApprovals();
          },
          onReject: async () => {
            await api("/api/tool-gate/requests/" + item.id + "/denied", { method: "POST", body: {} });
            await renderApprovals();
          },
        });
        card.addEventListener("approval-error", (event) => window.alert(event.detail?.message || "Could not update the approval."));
        body.append(card);
      }
    }
    if (rows.length) {
      const heading = document.createElement("h3"); heading.textContent = "Request-level approvals · " + rows.length; body.append(heading);
      for (const item of rows) {
        const card = document.createElement("article"); card.className = "library-card job-card approval-card";
        const category = document.createElement("small"); category.textContent = item.category.replaceAll("_", " ").toUpperCase();
        const reason = document.createElement("p"); reason.textContent = item.reason;
        const prompt = document.createElement("p"); prompt.textContent = item.prompt;
        const actions = document.createElement("div"); actions.className = "computer-actions";
        const approve = document.createElement("button"); approve.className = "subtle-action"; approve.textContent = "Approve & run";
        approve.addEventListener("click", async () => {
          approve.disabled = true;
          try { await api("/api/approvals/" + item.id + "/approved", { method: "POST", body: {} }); await renderApprovals(); sendPrompt(item.prompt, item.id); }
          catch (error) { approve.disabled = false; window.alert(error.message || String(error)); }
        });
        const deny = document.createElement("button"); deny.className = "subtle-action computer-stop"; deny.textContent = "Deny";
        deny.addEventListener("click", async () => { await api("/api/approvals/" + item.id + "/denied", { method: "POST", body: {} }); await renderApprovals(); });
        actions.append(approve, deny); card.append(category, reason, prompt, actions); body.append(card);
      }
    }
    const refresh = document.createElement("button"); refresh.className = "subtle-action";
    refresh.textContent = "Refresh approval queue"; refresh.addEventListener("click", renderApprovals); body.append(refresh);
  } catch (error) { const problem = document.createElement("p"); problem.className = "panel-error"; problem.textContent = error.message || String(error); body.append(problem); }
}

async function pollApprovalQueue() {
  if (state.pane !== "approvals" || approvalQueuePolling) return;
  approvalQueuePolling = true;
  try {
    const query = state.projectId ? "&project_id=" + encodeURIComponent(state.projectId) : "";
    const [rows, toolRows] = await Promise.all([
      api("/api/approvals?status=pending" + query),
      api("/api/tool-gate/requests?status=pending"),
    ]);
    const signature = JSON.stringify([
      rows.map((item) => [item.id, item.status]),
      toolRows.map((item) => [item.id, item.status]),
    ]);
    if (signature !== approvalQueueSignature) await renderApprovals();
  } catch {
    // Keep the current queue visible during transient polling failures.
  } finally {
    approvalQueuePolling = false;
  }
}

async function pollJobQueue() {
  if (state.pane !== "jobs" || jobQueuePolling) return;
  jobQueuePolling = true;
  try {
    const query = state.projectId ? "?project_id=" + encodeURIComponent(state.projectId) : "";
    const jobs = await api("/api/jobs" + query);
    const signature = JSON.stringify(jobs.map((job) => [job.id, job.status, job.phase, job.progress, job.updated_at, job.checkpoint]));
    if (signature !== jobQueueSignature) await renderJobs();
  } catch {
    // Keep the current job cards visible during transient polling failures.
  } finally {
    jobQueuePolling = false;
  }
}

async function renderJobs() {
  const body = $("inspectorBody");
  body.replaceChildren();
  const heading = document.createElement("h3");
  heading.textContent = "Task manager";
  body.append(heading);
  const note = document.createElement("p");
  note.className = "panel-note";
  note.textContent = "Live workflow stage, saved checkpoints and controls. Phase labels reflect coordinator reports; confirm actual specialist reviews in the final report. Pause is cooperative and holds at the next event boundary.";
  body.append(note);
  try {
    const query = state.projectId ? "?project_id=" + encodeURIComponent(state.projectId) : "";
    const jobs = await api("/api/jobs" + query);
    jobQueueSignature = JSON.stringify(jobs.map((job) => [job.id, job.status, job.phase, job.progress, job.updated_at, job.checkpoint]));
    if (!jobs.length) {
      const empty = document.createElement("p");
      empty.className = "panel-note";
      empty.textContent = "No jobs yet. Send a build request and it will appear here.";
      body.append(empty);
      return;
    }
    for (const job of jobs) {
      const card = document.createElement("article");
      card.className = "library-card job-card";
      const title = document.createElement("b");
      title.textContent = job.title;
      const meta = document.createElement("small");
      meta.textContent = job.status + " · " + new Date(job.created_at).toLocaleString();
      const phase = document.createElement("small");
      const phaseNames = {
        queued: "Queued", planning: "Planning", library_discovery: "Library discovery",
        implementation: "Implementation", browser_qa: "Browser / runtime QA",
        qa_review: "Independent QA review", security_review: "Security review",
        remediation: "Remediation", final_verification: "Final verification", complete: "Complete",
      };
      phase.className = "job-phase";
      phase.textContent = "Workflow: " + (phaseNames[job.phase] || job.phase || "Not started");
      const progress = document.createElement("progress");
      progress.max = 100; progress.value = job.progress || 0;
      const checkpoint = document.createElement("p");
      checkpoint.textContent = job.checkpoint || job.error || "No checkpoint recorded yet.";
      card.append(title, meta, phase, progress, checkpoint);
      if (["queued", "running", "pausing", "paused"].includes(job.status)) {
        const controls = document.createElement("div");
        controls.className = "computer-actions";
        const action = document.createElement("button");
        action.className = "subtle-action";
        action.textContent = job.status === "paused" || job.status === "pausing" ? "Resume" : "Pause";
        action.addEventListener("click", async () => {
          await api("/api/jobs/" + job.id + "/" + (action.textContent === "Resume" ? "resume" : "pause"), { method: "POST", body: {} });
          await renderJobs();
        });
        const cancel = document.createElement("button");
        cancel.className = "subtle-action computer-stop"; cancel.textContent = "Cancel";
        cancel.addEventListener("click", async () => {
          await api("/api/jobs/" + job.id + "/cancel", { method: "POST", body: {} });
          await renderJobs();
        });
        controls.append(action, cancel); card.append(controls);
      }
      body.append(card);
    }
    const refresh = document.createElement("button");
    refresh.className = "subtle-action"; refresh.textContent = "Refresh jobs";
    refresh.addEventListener("click", renderJobs); body.append(refresh);
  } catch (error) {
    const problem = document.createElement("p"); problem.className = "panel-error";
    problem.textContent = error.message || String(error); body.append(problem);
  }
}

async function renderTools() {
  const body = $("inspectorBody");
  const data = await api("/api/tools");
  const heading = document.createElement("h3");
  heading.textContent = "Tool management center";
  body.append(heading);
  const summary = document.createElement("div");
  summary.className = "tool-summary-grid";
  for (const [label, value] of [["Available", data.summary.available], ["Disabled", data.summary.disabled], ["Restricted", data.summary.blocked], ["Executions", data.summary.runs]]) {
    const tile = document.createElement("div"); tile.className = "tool-stat";
    const number = document.createElement("b"); number.textContent = String(value);
    const caption = document.createElement("small"); caption.textContent = label; tile.append(number, caption); summary.append(tile);
  }
  body.append(summary);
  const builderTitle=document.createElement("h3"); builderTitle.textContent="Build a custom tool"; body.append(builderTitle);
  const builderNote=document.createElement("p"); builderNote.className="panel-note"; builderNote.textContent="Create an agent-callable tool from tested, safe operations. No arbitrary code is accepted or executed."; body.append(builderNote);
  const builderForm=document.createElement("div"); builderForm.className="custom-tool-form";
  const toolName=document.createElement("input"); toolName.className="tool-search"; toolName.placeholder="Tool name (e.g. summarize_text)"; toolName.maxLength=48;
  const toolDescription=document.createElement("input"); toolDescription.className="tool-search"; toolDescription.placeholder="What should the tool do?"; toolDescription.maxLength=240;
  const operations=await api("/api/custom-tools/operations");
  const operation=document.createElement("select"); operation.className="tool-select";
  for(const [key,value] of Object.entries(operations.operations)){const option=document.createElement("option");option.value=key;option.textContent=key+" — "+value.description;operation.append(option);}
  const schemaPreview=document.createElement("pre"); schemaPreview.className="tool-schema-preview";
  const testArgs=document.createElement("textarea"); testArgs.className="tool-test-input"; testArgs.rows=4; testArgs.setAttribute("aria-label","Test arguments JSON");
  const updateSchema=()=>{const spec=operations.operations[operation.value];schemaPreview.textContent=JSON.stringify({input_fields:spec.fields,required:spec.required,risk:spec.risk},null,2);const defaults={text:"A sample paragraph to test this tool.",json_text:"{\"hello\":\"world\"}",csv_text:"name,score\nAda,98",limit:5};const sample={};for(const key of Object.keys(spec.fields))sample[key]=defaults[key]??"sample";testArgs.value=JSON.stringify(sample,null,2);};
  operation.addEventListener("change",updateSchema); updateSchema();
  const createButton=document.createElement("button"); createButton.className="subtle-action"; createButton.textContent="Create and test tool";
  const testOutput=document.createElement("pre"); testOutput.className="tool-test-output"; testOutput.textContent="Test results will appear here.";
  createButton.addEventListener("click",async()=>{createButton.disabled=true;createButton.textContent="Creating…";try{const spec=operations.operations[operation.value];const created=await api("/api/custom-tools",{method:"POST",body:{name:toolName.value,description:toolDescription.value,operation:operation.value,input_schema:spec.fields}});let args;try{args=JSON.parse(testArgs.value);}catch{throw new Error("Test arguments must be valid JSON.");}const tested=await api("/api/custom-tools/"+encodeURIComponent(created.name)+"/test",{method:"POST",body:{arguments:args}});testOutput.textContent=JSON.stringify({created:created.name,test:tested},null,2);const fresh=await api("/api/tools");data.tools=fresh.tools;data.summary=fresh.summary;renderList();}catch(error){testOutput.textContent="Error: "+(error.message||String(error));}finally{createButton.disabled=false;createButton.textContent="Create and test tool";}});
  builderForm.append(toolName,toolDescription,operation,schemaPreview,testArgs,createButton,testOutput);body.append(builderForm);
  const search = document.createElement("input"); search.className = "tool-search"; search.type = "search"; search.placeholder = "Search tools and descriptions…"; search.setAttribute("aria-label", "Search tools"); body.append(search);
  const filters = document.createElement("div"); filters.className = "tool-filters";
  const category = document.createElement("select"); category.className = "tool-select"; category.setAttribute("aria-label", "Filter by category");
  const all = document.createElement("option"); all.value = ""; all.textContent = "All categories"; category.append(all);
  for (const item of data.categories) { const option = document.createElement("option"); option.value = item; option.textContent = item; category.append(option); }
  const risk = document.createElement("select"); risk.className = "tool-select"; risk.setAttribute("aria-label", "Filter by risk");
  for (const [value,label] of [["","All risk levels"],["low","Low risk"],["medium","Medium risk"],["high","High risk"]]) { const option=document.createElement("option"); option.value=value; option.textContent=label; risk.append(option); }
  filters.append(category,risk); body.append(filters);
  const list = document.createElement("div"); list.className = "tool-list"; body.append(list);
  const renderList = () => {
    list.replaceChildren();
    const q=search.value.trim().toLowerCase();
    const rows=data.tools.filter(item => (!q || (item.name+" "+item.description+" "+item.category).toLowerCase().includes(q)) && (!category.value || item.category===category.value) && (!risk.value || item.risk===risk.value));
    if (!rows.length) { const empty=document.createElement("p"); empty.className="panel-note"; empty.textContent="No tools match these filters."; list.append(empty); return; }
    for (const item of rows) {
      const card=document.createElement("article"); card.className="tool-card";
      const top=document.createElement("div"); top.className="tool-card-top";
      const name=document.createElement("b"); name.textContent=item.name;
      const status=document.createElement("span"); status.className="tool-risk risk-"+item.risk; status.textContent=item.blocked?"Restricted":item.risk+" risk";
      top.append(name,status); card.append(top);
      const meta=document.createElement("small"); meta.textContent=item.category+" · "+item.run_count+" executions"+(item.last_used?" · last used "+new Date(item.last_used*1000).toLocaleString():""); card.append(meta);
      const desc=document.createElement("p"); desc.textContent=item.description || "No description provided."; card.append(desc);
      const actions=document.createElement("div"); actions.className="tool-card-actions";
      const stateLabel=document.createElement("span"); stateLabel.textContent=item.blocked?"Unavailable pending safety review":(item.enabled?"Enabled for agents":"Disabled for agents"); actions.append(stateLabel);
      if (!item.blocked) { const toggle=document.createElement("button"); toggle.className="subtle-action"; toggle.textContent=item.enabled?"Disable":"Enable"; toggle.addEventListener("click",async()=>{ toggle.disabled=true; try { await api("/api/tools/"+encodeURIComponent(item.name)+"/enabled",{method:"POST",body:{enabled:!item.enabled}}); const fresh=await api("/api/tools"); data.tools=fresh.tools; data.summary=fresh.summary; renderList(); } catch(error) { window.alert(error.message); toggle.disabled=false; } }); actions.append(toggle); }
      if(item.custom){const remove=document.createElement("button");remove.className="subtle-action";remove.textContent="Delete";remove.addEventListener("click",async()=>{if(!window.confirm("Delete custom tool "+item.name+"?"))return;try{await api("/api/custom-tools/"+encodeURIComponent(item.name),{method:"DELETE"});const fresh=await api("/api/tools");data.tools=fresh.tools;data.summary=fresh.summary;renderList();}catch(error){window.alert(error.message);}});actions.append(remove);}
      card.append(actions); list.append(card);
    }
  };
  search.addEventListener("input",renderList); category.addEventListener("change",renderList); risk.addEventListener("change",renderList); renderList();
  const note=document.createElement("p"); note.className="panel-note"; note.textContent="Changes affect new and existing agent sessions the next time they request the tool list. Restricted tools remain unavailable until separately reviewed and safely replaced."; body.append(note);
  const historyTitle=document.createElement("h3"); historyTitle.textContent="Recent tool executions"; body.append(historyTitle);
  if (!data.history.length) { const empty=document.createElement("p"); empty.className="panel-note"; empty.textContent="No executions have been recorded yet."; body.append(empty); }
  for (const entry of data.history) { const row=document.createElement("div"); row.className="tool-history-row"; const main=document.createElement("b"); main.textContent=entry.tool_name; const detail=document.createElement("small"); detail.textContent=entry.status+" · "+entry.duration_ms+" ms · "+new Date(entry.created_at*1000).toLocaleString(); row.append(main,detail); if(entry.error){const err=document.createElement("p");err.textContent=entry.error;row.append(err);} body.append(row); }
}

async function renderComputer() {
  const body = $("inspectorBody");
  body.replaceChildren();
  const title = document.createElement("h3");
  title.textContent = "GhostDesk virtual computer";
  body.append(title);
  let status;
  try {
    status = await api("/api/computer/status");
  } catch (error) {
    const problem = document.createElement("p");
    problem.className = "panel-error";
    problem.textContent = error.message || String(error);
    body.append(problem);
    return;
  }
  const statusLine = document.createElement("div");
  statusLine.className = "computer-status";
  const dot = document.createElement("i");
  dot.className = status.running && status.healthy ? "computer-dot online" : "computer-dot";
  const label = document.createElement("b");
  label.textContent = status.running ? (status.healthy ? "Desktop online" : "Starting desktop…") :
    status.state === "docker-offline" ? "Docker Desktop is offline" :
    status.state === "docker-missing" ? "Docker is not installed" : "Desktop stopped";
  statusLine.append(dot, label);
  body.append(statusLine);
  const actions = document.createElement("div");
  actions.className = "computer-actions";
  const start = document.createElement("button");
  start.className = "subtle-action";
  start.textContent = status.running ? "Refresh status" : "Start virtual computer";
  start.disabled = !status.available;
  start.addEventListener("click", async () => {
    if (status.running) {
      await renderComputer();
      return;
    }
    start.disabled = true;
    start.textContent = "Starting…";
    try {
      await api("/api/computer/start", { method: "POST", body: {} });
      await renderComputer();
    } catch (error) {
      window.alert(error.message || String(error));
      start.disabled = false;
      start.textContent = "Start virtual computer";
    }
  });
  actions.append(start);
  if (status.running) {
    const stop = document.createElement("button");
    stop.className = "subtle-action computer-stop";
    stop.textContent = "Stop";
    stop.addEventListener("click", async () => {
      stop.disabled = true;
      try { await api("/api/computer/stop", { method: "POST", body: {} }); await renderComputer(); }
      catch (error) { window.alert(error.message || String(error)); stop.disabled = false; }
    });
    actions.append(stop);
  }
  body.append(actions);
  const note = document.createElement("p");
  note.className = "panel-note";
  note.textContent = "A separate Linux desktop with Firefox, isolated in Docker. Its MCP tools are automatically attached to new MycoMind build sessions while it is running. The service is bound to this Mac only.";
  body.append(note);
  if (status.running) {
    const frame = document.createElement("iframe");
    frame.className = "computer-frame";
    frame.src = status.desktop_url;
    frame.title = "GhostDesk virtual Linux desktop";
    frame.allow = "clipboard-read; clipboard-write";
    body.append(frame);
    const link = document.createElement("a");
    link.href = status.desktop_url;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.className = "computer-link";
    link.textContent = "Open desktop in a new tab ↗";
    body.append(link);
    if (!status.healthy) {
      const hint = document.createElement("p");
      hint.className = "panel-note";
      hint.textContent = "The container is running but its health endpoint has not responded yet. Refresh this panel in a moment.";
      body.append(hint);
    }
  } else {
    const details = document.createElement("p");
    details.className = "panel-note";
    details.textContent = status.available ? "The isolated desktop uses up to 2 GB of Docker memory. Its separate home volume persists between starts; project files remain on the host and are not mounted into this computer." : (status.message || "Start Docker Desktop to continue.");
    body.append(details);
  }
}

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1024 / 1024).toFixed(1) + " MB";
}

async function renderActivity() {
  const body = $("inspectorBody");
  body.replaceChildren();
  const title = document.createElement("h3");
  title.textContent = "Build activity";
  body.append(title);
  let rows = state.activity;
  try {
    const saved = await api("/api/projects/" + encodeURIComponent(state.projectId) + "/activity");
    rows = [...saved.map((x) => ({
      kind: x.kind,
      detail: x.detail,
      time: new Date(x.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    })), ...state.activity].slice(-100);
  } catch {}
  if (!rows.length) {
    const empty = document.createElement("p");
    empty.className = "panel-note";
    empty.textContent = "Agent actions, file changes, and verification results will appear here.";
    body.append(empty);
    return;
  }
  const list = document.createElement("div");
  list.className = "activity-list";
  for (const row of rows.slice().reverse()) {
    const card = document.createElement("article");
    card.className = "activity-item";
    const head = document.createElement("div");
    head.className = "activity-head";
    const kind = document.createElement("b");
    kind.textContent = row.kind;
    const time = document.createElement("small");
    time.textContent = row.time || "";
    head.append(kind, time);
    const detail = document.createElement("p");
    detail.textContent = row.detail || "";
    card.append(head, detail);
    list.append(card);
  }
  body.append(list);
}

async function refreshLibrary() {
  try {
    const data = await api("/api/library/refresh", { method: "POST", body: {} });
    state.library = data.items || [];
    addActivity("Library refreshed", data.count + " packages and engines indexed.");
    await renderPane();
  } catch (error) {
    window.alert(error.message || String(error));
  }
}

async function startPreview() {
  if (!state.projectId) return;
  const button = $("startPreview");
  if (button) { button.disabled = true; button.textContent = "Starting…"; }
  try {
    const result = await api("/api/projects/" + encodeURIComponent(state.projectId) + "/preview", { method: "POST", body: {} });
    state.previewUrl = result.url;
    addActivity("Preview", "Local preview is available at " + result.url);
    openPane("preview");
  } catch (error) {
    if (button) { button.disabled = false; button.textContent = "Start preview"; }
    addMessage("assistant", "I couldn't start the preview: " + (error.message || error), { error: true });
  }
}

async function newConversation() {
  if (!state.projectId || state.busy) return;
  if (!window.confirm("Start a fresh agent conversation for this app? The project files will stay exactly as they are.")) return;
  try {
    await api("/api/projects/" + encodeURIComponent(state.projectId) + "/new-thread", { method: "POST", body: {} });
    addActivity("Conversation", "Started a fresh Codex context.");
    addMessage("assistant", "Fresh conversation started. The project files and reusable library packages are unchanged.");
  } catch (error) {
    window.alert(error.message || String(error));
  }
}

function resizePrompt() {
  const area = $("prompt");
  area.style.height = "auto";
  area.style.height = Math.min(area.scrollHeight, 180) + "px";
}

async function sendPrompt(text, approvalId = null) {
  const message = (text ?? $("prompt").value).trim();
  if (!message || state.busy) return;
  if (!state.projectId) {
    window.alert("Choose an application or create a new one first.");
    return;
  }
  $("prompt").value = "";
  resizePrompt();
  addMessage("user", message);
  const assistantBody = addMessage("assistant", "");
  setBusy(true);
  openPane("activity");
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project_id: state.projectId, message, ...(approvalId ? { approval_id: approvalId } : {}) }),
    });
    if (response.status === 202) {
      const payload = await response.json();
      assistantBody.textContent = "This request needs your approval before MycoMind can start it. Review the exact action in the Approvals tab.";
      addActivity("Approval required", payload.approval?.reason || "External action held for approval.");
      openPane("approvals");
      await renderApprovals();
      return;
    }
    if (!response.ok) {
      const detail = await response.json().catch(() => ({}));
      throw new Error(detail.detail || response.statusText);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split("\n\n");
      buffer = frames.pop() || "";
      for (const frame of frames) {
        let eventName = "";
        let dataText = "";
        for (const line of frame.split("\n")) {
          if (line.startsWith("event:")) eventName = line.slice(6).trim();
          else if (line.startsWith("data:")) dataText += line.slice(5).trim();
        }
        if (!dataText) continue;
        let data = {};
        try { data = JSON.parse(dataText); } catch { continue; }
        if (eventName === "token") {
          assistantBody.textContent += data.text || "";
          $("conversation").scrollTop = $("conversation").scrollHeight;
        } else if (eventName === "status") {
          addActivity("Status", data.message || "Working…");
        } else if (eventName === "activity") {
          addActivity(data.kind || "Agent", data.detail || data.result || "", data.status || "");
        } else if (eventName === "phase") {
          addActivity("Workflow", String(data.phase || "").replaceAll("_", " ").replace(/^./, (letter) => letter.toUpperCase()));
        } else if (eventName === "error") {
          assistantBody.textContent += (assistantBody.textContent ? "\n\n" : "") + (data.message || "The agent could not complete the request.");
          assistantBody.parentElement.classList.add("message-error");
        } else if (eventName === "conversation") {
          addActivity("Agent session", "Connected to the selected project.");
        } else if (eventName === "preview") {
          state.previewUrl = data.url || "";
          addActivity("Preview ready", "Live app preview: " + state.previewUrl);
          openPane("preview");
        }
      }
    }
    if (!assistantBody.textContent.trim()) assistantBody.textContent = "The agent finished without returning a summary. Check the Activity panel for details.";
    await loadProjects();
    await loadLibrary();
    if (state.pane === "activity") await renderActivity();
  } catch (error) {
    assistantBody.textContent = error.message || String(error);
    assistantBody.parentElement.classList.add("message-error");
  } finally {
    setBusy(false);
    loadHealth().catch(() => {});
    $("prompt").focus();
  }
}

$("composer").addEventListener("submit", (event) => {
  event.preventDefault();
  sendPrompt();
});
$("prompt").addEventListener("input", resizePrompt);
$("prompt").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    sendPrompt();
  }
});
$("newProject").addEventListener("click", createProject);
$("importGithub").addEventListener("click", importGithub);
$("importLocalPath").addEventListener("click", importLocalByPath);
$("localFolderPicker").addEventListener("change", (event) => {
  const files = Array.from(event.target.files || []);
  if (files.length) uploadLocalFolder(files);
});
$("newChat").addEventListener("click", newConversation);
$("computerTab")?.addEventListener("click", () => openPane("computer"));
$("openPreview").addEventListener("click", () => {
  openPane("preview");
  startPreview();
});
$("closeInspector").addEventListener("click", () => $("workspace").classList.remove("panel-open"));
document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => openPane(tab.dataset.pane)));
bindSuggestions();

async function boot() {
  try {
    if (window.innerWidth > 760) $("workspace").classList.add("panel-open");
    await loadHealth();
    await loadProjects();
    await loadLibrary();
    if (state.projectId) await selectProject(state.projectId);
    else openPane("library");
  } catch (error) {
    $("connection").classList.add("disconnected");
    $("connection").innerHTML = "<i></i> MycoMind startup issue";
    addMessage("assistant", error.message || String(error), { error: true });
  }
}

boot().finally(() => setInterval(() => {
  void pollApprovalQueue();
  void pollJobQueue();
}, 2500));
