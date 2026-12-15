"use strict";
(() => {
  const $ = (selector) => document.querySelector(selector);
  const authForm = $("#auth-form");
  const jobForm = $("#job-form");
  const profileForm = $("#profile-form");
  const uploadForm = $("#upload-form");
  const notice = $("#notice");
  const conversions = {
    "pdf-text": { label: "Extract PDF text", mimeTypes: ["application/pdf"] },
    "image-pdf": { label: "Convert image to PDF", mimeTypes: ["image/jpeg", "image/png"] },
    "image-png": { label: "Convert image to PNG", mimeTypes: ["image/jpeg", "image/png"] },
    "ocr-text": { label: "Recognize English text (OCR)", mimeTypes: ["application/pdf", "image/jpeg", "image/png"] }
  };
  const studioLinks = [
    ["PDF Studio", "Edit, merge and organize pages", "/tools/pdf"],
    ["Image to Document", "Convert images to PDF or Word, or review OCR text", "/tools/image-to-document"],
    ["OCR Studio", "Recognize text in scans", "/workspace/conversions/ocr-text"],
    ["JSON Compare", "Compare two JSON documents", "/tools/json-compare"],
    ...["AI Studio", "Data Studio", "Automation Studio"].map((name) => [name, "Planned"])
  ];
  const authModes = {
    login: ["Sign in", "Open your personal workspace.", "Sign in"],
    register: ["Create an account", "Use a password of at least 12 characters. We’ll send a six-digit code to verify your email.", "Send verification code"],
    verify: ["Verify your email", "Enter the six-digit code from your email in the browser where you registered.", "Verify email"],
    forgot: ["Reset your password", "Enter your account email to request a reset code.", "Send reset code"],
    reset: ["Set a new password", "Enter the code from your email and choose a new password of at least 12 characters.", "Reset password"]
  };
  const pages = [...document.querySelectorAll("[data-page]")];
  const accountPaths = new Set([
    "/workspace",
    ...pages.map((page) => "/workspace/" + page.id),
    ...Object.keys(conversions).map((kind) => "/workspace/conversions/" + kind)
  ]);
  let authMode;
  let session;
  let files = [];
  let jobs = [];
  let refreshSequence = 0;
  let pollTimer;
  const broadcast = typeof BroadcastChannel === "function" ? new BroadcastChannel("kai-account") : null;

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function report(message = "", error = false) {
    notice.textContent = message;
    notice.classList.toggle("error", error);
  }
  function navigate(path, replace = false) {
    if (window.KaiNavigation) {
      window.KaiNavigation.navigate(path, { replace });
    } else {
      window.history[replace ? "replaceState" : "pushState"](null, "", path);
      renderRoute();
    }
  }
  function accountDestination() {
    const path = location.pathname.replace(/\/$/, "");
    if (accountPaths.has(path)) return path;
    const next = new URLSearchParams(location.search).get("next");
    return accountPaths.has(next) ? next : "/workspace";
  }
  function authPath(mode) {
    const destination = accountDestination();
    return "/workspace/" + mode + (destination === "/workspace" ? "" : "?next=" + encodeURIComponent(destination));
  }
  async function request(path, method = "GET", body, extraHeaders = {}) {
    const headers = { Accept: "application/json", ...extraHeaders };
    if (method !== "GET" && session?.csrfToken) headers["X-CSRF-Token"] = session.csrfToken;
    if (body !== undefined && !(body instanceof Blob)) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(body);
    }
    const response = await fetch("/api/" + path, {
      method, headers, body, cache: "no-store", credentials: "same-origin", redirect: "error"
    });
    const payload = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 && session) clearAccount();
      const error = new Error(payload?.message || ("Request failed (" + response.status + ")."));
      error.status = response.status;
      throw error;
    }
    return payload;
  }
  function displayAuth(mode) {
    if (authMode !== mode) authForm.elements.password.value = authForm.elements.code.value = "";
    authMode = mode;
    const [title, hint, action] = authModes[mode];
    $("#auth-title").textContent = title;
    $("#auth-hint").textContent = hint;
    $("#auth-submit").textContent = action;
    const fields = authForm.elements;
    const passwordNeeded = ["login", "register", "reset"].includes(mode);
    $("#name-field").hidden = fields.name.disabled = mode !== "register";
    $("#password-field").hidden = fields.password.disabled = !passwordNeeded;
    $("#code-field").hidden = fields.code.disabled = !["verify", "reset"].includes(mode);
    fields.name.required = !fields.name.disabled;
    fields.code.required = !fields.code.disabled;
    fields.password.required = passwordNeeded;
    fields.password.autocomplete = mode === "login" ? "current-password" : "new-password";
    fields.password.minLength = mode === "login" ? 1 : 12;
    $("#password-label").textContent = mode === "reset" ? "New password" : "Password";
    const providers = $("#providers");
    providers.replaceChildren();
    if (mode === "login") {
      for (const provider of window.KAI_SIGNATURE_CONFIG?.providers || []) {
        if (!["google", "apple"].includes(provider)) continue;
        const link = node("a", provider === "google" ? "Continue with Google" : "Continue with Apple", "provider");
        link.href = "/api/auth/" + provider + "?return_to=" + encodeURIComponent(accountDestination());
        providers.append(link);
      }
    }
    const actions = {
      login: [["register", "Create account"], ["forgot", "Forgot password?"], ["verify", "Enter verification code"]],
      register: [["login", "Back to sign in"]],
      verify: [["register", "Request another code"], ["login", "Back to sign in"]],
      forgot: [["reset", "I have a reset code"], ["login", "Back to sign in"]],
      reset: [["forgot", "Request another code"], ["login", "Back to sign in"]]
    };
    $("#auth-actions").replaceChildren(...actions[mode].map(([next, label]) => {
      const link = node("a", label);
      link.href = authPath(next);
      link.addEventListener("click", () => report());
      return link;
    }));
  }
  function clearAccount() {
    ++refreshSequence;
    clearTimeout(pollTimer);
    session = undefined;
    files = [];
    jobs = [];
    $("#workspace").hidden = $("#logout").hidden = $("#admin-link").hidden = true;
    $("#auth").hidden = false;
    for (const selector of ["#recent-jobs", "#job-list", "#file-list", "#admin-metrics", "#summary"]) {
      $(selector).replaceChildren();
    }
    $("#welcome").textContent = "Your workspace";
    $("#profile-email").textContent = "";
    jobForm.elements.fileId.replaceChildren();
    for (const form of [authForm, profileForm, uploadForm, $("#delete-form")]) form.reset();
    renderRoute();
  }
  async function establishAccount() {
    const current = await request("auth/session");
    if (!current?.user || !current.csrfToken) throw new Error("A session could not be opened.");
    session = current;
    authForm.reset();
    $("#auth").hidden = true;
    $("#workspace").hidden = $("#logout").hidden = false;
    $("#admin-link").hidden = current.user.role !== "ADMIN";
    profileForm.elements.name.value = current.user.name || "";
    $("#profile-email").textContent = current.user.email || "Managed by your sign-in provider";
    $("#welcome").textContent = current.user.name ? "Welcome, " + current.user.name : "Your workspace";
    renderRoute();
    await refreshLists();
  }
  function submit(form, work) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = event.submitter || form.querySelector("button");
      if (button.disabled) return;
      button.disabled = true;
      report();
      try { await work(); }
      catch (error) { report(error.message || "Could not complete this request.", true); }
      finally {
        button.disabled = false;
        if (form === jobForm) syncSourceChoices();
      }
    });
  }
  submit(authForm, async () => {
    const mode = authMode;
    const data = Object.fromEntries(new FormData(authForm));
    if (mode !== "login" && data.password && new TextEncoder().encode(data.password).length > 72) {
      throw new Error("Use a password of at most 72 UTF-8 bytes.");
    }
    await request("auth/" + mode, "POST", data);
    if (mode === "register") {
      navigate(authPath("verify"));
      report("Check your email for your verification code.");
    } else if (mode === "forgot") {
      navigate(authPath("reset"));
      report("If this address has an eligible account, a reset code is on its way.");
    } else if (mode === "reset") {
      navigate(authPath("login"));
      report("Password reset. You can sign in now.");
      broadcast?.postMessage("changed");
    } else {
      await establishAccount();
      broadcast?.postMessage("changed");
    }
  });
  function size(bytes) {
    if (!Number.isFinite(Number(bytes))) return "Unavailable";
    const number = Number(bytes);
    if (number < 1024) return number + " B";
    if (number < 1024 * 1024) return (number / 1024).toFixed(1) + " KiB";
    if (number < 1024 ** 3) return (number / 1024 ** 2).toFixed(1) + " MiB";
    return (number / 1024 ** 3).toFixed(1) + " GiB";
  }
  function when(value) {
    const date = new Date(value);
    return Number.isNaN(date.valueOf()) ? "" : date.toLocaleString();
  }
  const active = (job) => ["queued", "running"].includes(job.status);
  function metrics(entries) {
    return entries.map(([label, value]) => {
      const card = node("div", undefined, "metric");
      card.append(node("small", label), node("strong", value ?? "Unavailable"));
      return card;
    });
  }
  function download(id) {
    const link = node("a", "Download");
    link.href = "/api/files/" + encodeURIComponent(id) + "/download";
    link.download = "";
    return link;
  }
  function action(label, handler) {
    const button = node("button", label);
    button.type = "button";
    button.addEventListener("click", async () => {
      button.disabled = true;
      try { await handler(); }
      catch (error) { report(error.message, true); }
      finally { button.disabled = false; }
    });
    return button;
  }
  function jobRow(job) {
    const row = node("article", undefined, "row");
    const copy = node("div", undefined, "row-copy");
    const title = conversions[job.kind]?.label || job.kind;
    copy.append(node("h3", job.inputName || "Removed source"), node("small", title + " · " + when(job.createdAt)));
    const state = node("div", undefined, "progress");
    const value = Math.max(0, Math.min(100, Number(job.progress) || 0));
    if (active(job) || job.status === "completed") {
      const bar = node("progress");
      bar.value = value;
      bar.max = 100;
      bar.setAttribute("aria-label", title + " progress");
      state.append(bar, node("small", value + "% · " + job.status));
    } else state.append(node("small", job.status));
    copy.append(state);
    if (job.error && job.status === "failed") copy.append(node("span", job.error, "error-text"));
    const actions = node("div", undefined, "row-actions");
    if (job.outputFileId) actions.append(download(job.outputFileId));
    const command = active(job) ? "cancel" : (["cancelled", "failed"].includes(job.status) && job.inputFileId ? "retry" : null);
    if (command) actions.append(action(command === "cancel" ? "Cancel" : "Retry", async () => {
      await request("jobs/" + encodeURIComponent(job.id) + "/" + command, "POST", {});
      report(command === "cancel" ? "Cancellation requested." : "Job queued again.");
      await refreshLists();
    }));
    row.append(copy, actions);
    return row;
  }
  function fileRow(file) {
    const row = node("article", undefined, "row");
    const copy = node("div", undefined, "row-copy");
    copy.append(node("h3", file.name), node("small", [file.mimeType, size(file.size), when(file.createdAt)].join(" · ")));
    const actions = node("div", undefined, "row-actions");
    actions.append(download(file.id), action("Delete", async () => {
      if (!window.confirm("Permanently delete “" + file.name + "” from your workspace?")) return;
      await request("files/" + encodeURIComponent(file.id), "DELETE");
      report("File deleted.");
      await refreshLists();
    }));
    row.append(copy, actions);
    return row;
  }
  function fillList(element, items, render, emptyMessage) {
    element.replaceChildren(...(items.length ? items.map(render) : [node("p", emptyMessage, "empty")]));
  }
  function syncSourceChoices() {
    const input = jobForm.elements.fileId;
    const previous = input.value;
    const supported = conversions[jobForm.elements.kind.value]?.mimeTypes || [];
    const matches = files.filter((item) => supported.includes(item.mimeType));
    input.replaceChildren(...matches.map((file) => new Option(file.name, file.id)));
    if (matches.some((file) => file.id === previous)) input.value = previous;
    if (!matches.length) input.add(new Option("Upload a compatible source file", ""));
    $("#queue-job").disabled = !matches.length;
  }
  async function refreshLists() {
    clearTimeout(pollTimer);
    const sequence = ++refreshSequence;
    if (!session) return;
    try {
      const [fileData, jobData] = await Promise.all([request("files"), request("jobs")]);
      if (sequence !== refreshSequence || !session) return;
      files = fileData.files;
      jobs = jobData.jobs;
      fillList($("#file-list"), files, fileRow, "Your uploaded files and conversion results will appear here.");
      fillList($("#recent-jobs"), jobs.slice(0, 3), jobRow, "You haven’t run a server conversion yet.");
      fillList($("#job-list"), jobs, jobRow, "Your server conversions will appear here.");
      $("#summary").replaceChildren(...metrics([
        ["Files in workspace", files.length], ["Active conversions", jobs.filter(active).length],
        ["Storage in use", size(files.reduce((total, file) => total + Number(file.size), 0))]
      ]));
      syncSourceChoices();
    } finally {
      if (session && !document.hidden && sequence === refreshSequence) {
        pollTimer = setTimeout(() => refreshLists().catch((error) => report(error.message, true)), jobs.some(active) ? 1200 : 30000);
      }
    }
  }
  async function refreshAdmin() {
    const owner = session?.user.id;
    const data = await request("admin/overview");
    if (!session || session.user.id !== owner || session.user.role !== "ADMIN") return;
    $("#admin-metrics").replaceChildren(...metrics([
      ["Registered users", data.users], ["New registrations (24h)", data.registrationsLast24Hours],
      ["Active sessions", data.activeSessions], ["Failed jobs", data.failedJobs],
      ["Stored files", size(data.storageBytes)], ["Host load (1 min)", data.cpuLoad],
      ["Host memory used", size(data.memoryUsedBytes)], ["Host memory total", size(data.memoryTotalBytes)],
      ["Application health", data.healthy ? "Healthy" : "Degraded"]
    ]));
  }
  function renderRoute() {
    const [, , page, kind] = location.pathname.split("/");
    if (!session) {
      displayAuth(Object.hasOwn(authModes, page) ? page : "login");
      document.title = authModes[authMode][0] + " · KAI Studio";
      return;
    }
    if (Object.hasOwn(authModes, page)) return navigate(accountDestination(), true);
    if (page === "admin" && session.user.role !== "ADMIN") return navigate("/workspace/dashboard", true);
    const visible = page || "dashboard";
    pages.forEach((element) => { element.hidden = element.id !== visible; });
    document.querySelectorAll("[data-view]").forEach((link) => {
      if (link.dataset.view === visible) {
        link.setAttribute("aria-current", "page");
        document.title = link.textContent + " · KAI Studio";
      } else link.removeAttribute("aria-current");
    });
    if (visible === "conversions") {
      jobForm.elements.kind.value = Object.hasOwn(conversions, kind) ? kind : "pdf-text";
      syncSourceChoices();
    }
    if (visible === "admin") refreshAdmin().catch((error) => report(error.message, true));
  }
  $("#studios").replaceChildren(...studioLinks.map(([name, description, href]) => {
    const tile = node(href ? "a" : "div", undefined, "studio-tile");
    if (href) tile.href = href;
    tile.append(node("strong", name), node("small", description));
    return tile;
  }));
  for (const [kind, { label }] of Object.entries(conversions)) jobForm.elements.kind.add(new Option(label, kind));
  jobForm.elements.kind.addEventListener("change", () => {
    navigate("/workspace/conversions/" + jobForm.elements.kind.value);
  });
  submit(jobForm, async () => {
    await request("jobs", "POST", Object.fromEntries(new FormData(jobForm)));
    navigate("/workspace/history");
    report("Conversion queued.");
    await refreshLists();
  });
  submit(uploadForm, async () => {
    const file = uploadForm.elements.source.files[0];
    if (!file?.size || file.size > 16 * 1024 * 1024) throw new Error("Choose a nonempty file up to 16 MiB.");
    const mimeType = file.type || ({ pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" })[file.name.split(".").pop().toLowerCase()];
    if (!["application/pdf", "image/png", "image/jpeg"].includes(mimeType)) throw new Error("Choose a PDF, JPEG or PNG file.");
    await request("files", "POST", file, { "Content-Type": mimeType, "X-File-Name": encodeURIComponent(file.name) });
    uploadForm.reset();
    report("File uploaded. Open New conversion to process it.");
    await refreshLists();
  });
  submit(profileForm, async () => {
    await request("profile", "PATCH", { name: profileForm.elements.name.value.trim() });
    await establishAccount();
    report("Profile saved.");
  });
  submit($("#delete-form"), async () => {
    await request("profile", "DELETE", { confirmation: $("#delete-form").elements.confirmation.value });
    clearAccount();
    broadcast?.postMessage("changed");
    report("Your account was deleted.");
  });
  $("#logout").addEventListener("click", async () => {
    try {
      await request("auth/logout", "POST", {});
      clearAccount();
      broadcast?.postMessage("changed");
      report("You are signed out.");
    } catch (error) { report(error.message, true); }
  });
  $("#refresh-admin").addEventListener("click", () => refreshAdmin().catch((error) => report(error.message, true)));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTimeout(pollTimer);
    else if (session) refreshLists().catch((error) => report(error.message, true));
  });
  async function init() {
    clearAccount();
    try { await establishAccount(); }
    catch (error) {
      if (error.status !== 401) report(error.message || "The workspace service is unavailable.", true);
    }
  }
  broadcast?.addEventListener("message", init);
  window.addEventListener("pageshow", (event) => { if (event.persisted) init(); });
  const url = new URL(location.href);
  if (url.searchParams.has("signature_auth")) {
    if (url.searchParams.get("signature_auth") === "error") report("Sign-in was not completed. Try again.", true);
    url.searchParams.delete("signature_auth");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
  if (["/studio", "/studio/", "/studio.html"].includes(location.pathname)) {
    const legacyPath = "/workspace/" + location.hash.slice(1);
    const destination = accountPaths.has(legacyPath) ? legacyPath : "/workspace";
    history.replaceState(null, "", destination + location.search);
  }
  window.KaiWorkspace = Object.freeze({ renderRoute });
  init();
})();
