"use strict";

const signatureAccountDialog = document.querySelector("#signature-account-dialog");
const signatureLogoOpen = document.querySelector("#signature-logo-open");
const signatureAccountClose = document.querySelector("#signature-account-close");
const signatureAccountStatus = document.querySelector("#signature-account-status");
const signatureAccountUser = document.querySelector("#signature-account-user");
const signatureAccountUserName = document.querySelector("#signature-account-user-name");
const signatureAccountSignOut = document.querySelector("#signature-account-signout");
const signatureAccountName = document.querySelector("#signature-account-name");
const signatureAccountSave = document.querySelector("#signature-account-save");
const signatureAccountEditorHint = document.querySelector("#signature-account-editor-hint");
const signatureAccountList = document.querySelector("#signature-account-list");
const signatureGoogleButton = document.querySelector("#signature-google-button");
const signatureAppleButton = document.querySelector("#signature-apple-button");

const signatureAccountConfig = window.KAI_SIGNATURE_CONFIG ?? { enabled: false, apiBaseUrl: "/api" };
const configuredSignatureProviders = Array.isArray(signatureAccountConfig.providers)
  ? signatureAccountConfig.providers
  : signatureAccountConfig.enabled === true ? ["google", "apple"] : [];
const signatureServiceEnabled = signatureAccountConfig.enabled || configuredSignatureProviders.length > 0;
document.querySelector("#signature-workspace-login").hidden = !signatureServiceEnabled;
let signatureAccountSession;
let signatureAccountCsrfToken = "";
let activeSignatureEditor;
let signatureAccountBusy = false;

function openSignatureAccountDialog() {
  signatureAccountDialog.showModal();
  refreshSignatureAccount();
}
signatureLogoOpen.addEventListener("click", openSignatureAccountDialog);
signatureAccountClose.addEventListener("click", () => signatureAccountDialog.close());
signatureAccountDialog.addEventListener("click", (event) => {
  if (event.target === signatureAccountDialog) signatureAccountDialog.close();
});
signatureGoogleButton.addEventListener("click", () => startSignatureAccountSignIn("google"));
signatureAppleButton.addEventListener("click", () => startSignatureAccountSignIn("apple"));
signatureAccountSignOut.addEventListener("click", signOutSignatureAccount);
signatureAccountSave.addEventListener("click", saveAccountSignature);
window.addEventListener("kai:signature-editor-active", (event) => {
  activeSignatureEditor = event.detail?.editor;
  updateSignatureSaveState();
});
window.addEventListener("kai:signature-selected", (event) => {
  activeSignatureEditor = event.detail?.editor;
  updateSignatureSaveState();
});

if (signatureServiceEnabled) {
  signatureGoogleButton.disabled = !configuredSignatureProviders.includes("google");
  signatureAppleButton.disabled = !configuredSignatureProviders.includes("apple");
  signatureAccountStatus.textContent = "Checking your secure account session…";
  window.addEventListener("load", handleSignatureAuthReturn, { once: true });
} else {
  signatureAccountStatus.textContent =
    "Open the hosted workspace to sync saved signatures. You can also sign documents locally.";
}

function signatureAccountUrl(path) {
  const base = new URL(signatureAccountConfig.apiBaseUrl || "/api", window.location.origin);
  if (base.origin !== window.location.origin) {
    throw new Error("Signature account API must use the same origin as KAI.");
  }
  const prefix = base.pathname.replace(/\/+$/, "");
  const suffix = path.replace(/^\/+/, "");
  return new URL(`${prefix}/${suffix}`, base.origin);
}

async function signatureAccountRequest(path, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body) headers.set("Content-Type", "application/json");
  if (options.method && options.method !== "GET" && signatureAccountCsrfToken) {
    headers.set("X-CSRF-Token", signatureAccountCsrfToken);
  }
  const response = await fetch(signatureAccountUrl(path), {
    ...options,
    headers,
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error"
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401) signatureAccountSession = undefined;
    const message = typeof result?.message === "string" ? result.message.slice(0, 240) : "";
    const error = new Error(message || `Account request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return result;
}

async function refreshSignatureAccount() {
  if (!signatureServiceEnabled || signatureAccountBusy) return;
  signatureAccountBusy = true;
  setSignatureAccountStatus("Checking your secure account session…");
  try {
    let session;
    try {
      session = await signatureAccountRequest("auth/session");
    } catch (error) {
      if (error.status === 401) {
        signatureAccountSession = undefined;
        signatureAccountCsrfToken = "";
        renderSignatureAccountSignedOut();
        setSignatureAccountStatus("Sign in to sync saved signatures.");
        return;
      }
      throw error;
    }
    signatureAccountSession = session?.user ?? undefined;
    signatureAccountCsrfToken = typeof session?.csrfToken === "string" ? session.csrfToken : "";
    if (!signatureAccountSession) {
      signatureAccountCsrfToken = "";
      renderSignatureAccountSignedOut();
      setSignatureAccountStatus("Sign in to sync saved signatures.");
      return;
    }
    if (!signatureAccountCsrfToken) {
      throw new Error("The session response is missing its CSRF token.");
    }
    renderSignatureAccountSignedIn();
    try {
      await loadAccountSignatures();
    } catch (error) {
      if (error.status === 401) {
        signatureAccountSession = undefined;
        signatureAccountCsrfToken = "";
        renderSignatureAccountSignedOut();
      }
      setSignatureAccountStatus(`Could not load saved signatures: ${signatureAccountError(error)}`, true);
    }
  } catch (error) {
    signatureAccountSession = undefined;
    signatureAccountCsrfToken = "";
    renderSignatureAccountSignedOut();
    setSignatureAccountStatus(`Could not connect to the signature service: ${signatureAccountError(error)}`, true);
  } finally {
    signatureAccountBusy = false;
    updateSignatureSaveState();
  }
}

function renderSignatureAccountSignedOut() {
  signatureAccountUser.hidden = true;
  document.querySelector("#signature-workspace-login").hidden = !signatureServiceEnabled;
  signatureAccountList.replaceChildren();
  signatureAccountList.textContent = "";
  updateSignatureSaveState();
}

function renderSignatureAccountSignedIn() {
  signatureAccountUser.hidden = false;
  document.querySelector("#signature-workspace-login").hidden = true;
  const displayName = signatureAccountSession?.name || signatureAccountSession?.email || "Signed in";
  signatureAccountUserName.textContent = displayName;
  updateSignatureSaveState();
  setSignatureAccountStatus("Signed in. Saved signatures are synced through your configured backend.");
}

async function loadAccountSignatures() {
  const response = await signatureAccountRequest("signatures");
  if (!Array.isArray(response?.signatures)) {
    throw new Error("Signature service returned an invalid signature list.");
  }
  if (!response.signatures.every(isValidAccountSignature)) {
    throw new Error("Signature service returned an invalid signature entry.");
  }
  renderAccountSignatures(response.signatures);
}

function renderAccountSignatures(signatures) {
  signatureAccountList.replaceChildren();
  if (signatures.length === 0) {
    const empty = document.createElement("p");
    empty.className = "signature-account-empty";
    empty.textContent = "No saved signatures yet. Add one from a document preview.";
    signatureAccountList.append(empty);
    return;
  }

  signatures.forEach((signature) => {
    if (!isValidAccountSignature(signature)) return;
    const item = document.createElement("article");
    item.className = "signature-account-item";
    const image = document.createElement("img");
    image.src = signature.dataUrl;
    image.alt = `Saved signature: ${signature.name}`;
    image.loading = "lazy";
    const name = document.createElement("strong");
    name.textContent = signature.name;
    const actions = document.createElement("div");
    actions.className = "signature-account-item-actions";
    const useButton = document.createElement("button");
    useButton.type = "button";
    useButton.className = "signature-button";
    useButton.textContent = "Use in document";
    useButton.disabled = !hasVisibleSignatureEditor();
    useButton.addEventListener("click", () => useAccountSignature(signature));
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "signature-delete";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteAccountSignature(signature.id, item));
    actions.append(useButton, deleteButton);
    item.append(image, name, actions);
    signatureAccountList.append(item);
  });
}

function isValidAccountSignature(signature) {
  return signature && (typeof signature.id === "string" || typeof signature.id === "number")
    && typeof signature.name === "string"
    && typeof signature.dataUrl === "string"
    && /^data:image\/png;base64,/.test(signature.dataUrl)
    && signature.dataUrl.length <= 1_500_000;
}

function updateSignatureSaveState() {
  const editorIsVisible = hasVisibleSignatureEditor();
  const signature = editorIsVisible
    ? activeSignatureEditor.querySelector(".document-signature.is-selected")
    : undefined;
  const ready = Boolean(signature && signature.src.startsWith("data:image/png;base64,"));
  signatureAccountSave.disabled = signatureAccountConfig.enabled !== true
    || !signatureAccountSession || !ready || signatureAccountBusy;
  signatureAccountList.querySelectorAll(".signature-account-item-actions .signature-button")
    .forEach((button) => { button.disabled = !editorIsVisible; });
  signatureAccountEditorHint.textContent = editorIsVisible
    ? ready
      ? "Selected signature ready to save to your account."
      : "Select a drawn signature in the active document preview to save it."
    : "Open a document preview before saving or using a saved signature.";
}

function hasVisibleSignatureEditor() {
  return Boolean(activeSignatureEditor?.isConnected
    && !activeSignatureEditor.closest(".tool-panel")?.hidden);
}

async function signatureToDataUrl(signature) {
  if (signature.src.startsWith("data:image/png;base64,")) return signature.src;
  const response = await fetch(signature.src);
  if (!response.ok) throw new Error("Could not read the selected signature image.");
  const blob = await response.blob();
  if (blob.type !== "image/png" || blob.size > 1_000_000) {
    throw new Error("Selected signature must be a PNG smaller than 1 MB.");
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not prepare the signature image."));
    reader.readAsDataURL(blob);
  });
}

async function saveAccountSignature() {
  if (!signatureAccountSession || signatureAccountBusy) return;
  const signature = activeSignatureEditor?.querySelector(".document-signature.is-selected");
  if (!signature) {
    updateSignatureSaveState();
    setSignatureAccountStatus("Select a signature in the document preview before saving.", true);
    return;
  }
  const name = signatureAccountName.value.trim();
  if (!name) {
    signatureAccountName.focus();
    setSignatureAccountStatus("Enter a name for this saved signature.", true);
    return;
  }

  signatureAccountBusy = true;
  updateSignatureSaveState();
  setSignatureAccountStatus("Saving signature securely…");
  try {
    const dataUrl = await signatureToDataUrl(signature);
    await signatureAccountRequest("signatures", {
      method: "POST",
      body: JSON.stringify({ name, dataUrl })
    });
    signatureAccountName.value = "";
    await loadAccountSignatures();
    setSignatureAccountStatus("Signature saved to your account.");
  } catch (error) {
    setSignatureAccountStatus(`Could not save the signature: ${signatureAccountError(error)}`, true);
  } finally {
    signatureAccountBusy = false;
    updateSignatureSaveState();
  }
}

function useAccountSignature(signature) {
  if (!hasVisibleSignatureEditor() || !isValidAccountSignature(signature)) {
    setSignatureAccountStatus("Open a document preview before using a saved signature.", true);
    return;
  }
  window.dispatchEvent(new CustomEvent("kai:insert-signature", {
    detail: {
      editorId: activeSignatureEditor.id,
      dataUrl: signature.dataUrl,
      name: signature.name
    }
  }));
  signatureAccountDialog.close();
}

async function deleteAccountSignature(id, item) {
  if (!signatureAccountSession || signatureAccountBusy) return;
  signatureAccountBusy = true;
  setSignatureAccountStatus("Deleting saved signature…");
  try {
    await signatureAccountRequest(`signatures/${encodeURIComponent(String(id))}`, { method: "DELETE" });
    item.remove();
    if (!signatureAccountList.querySelector(".signature-account-item")) {
      renderAccountSignatures([]);
    }
    setSignatureAccountStatus("Saved signature deleted.");
  } catch (error) {
    setSignatureAccountStatus(`Could not delete the signature: ${signatureAccountError(error)}`, true);
  } finally {
    signatureAccountBusy = false;
    updateSignatureSaveState();
  }
}

function startSignatureAccountSignIn(provider) {
  if (!configuredSignatureProviders.includes(provider) || !["google", "apple"].includes(provider)) return;
  try {
    const url = signatureAccountUrl(`auth/${provider}`);
    url.searchParams.set("return_to", `${window.location.pathname}${window.location.search}${window.location.hash}`);
    window.location.assign(url);
  } catch (error) {
    setSignatureAccountStatus(`Could not start sign-in: ${signatureAccountError(error)}`, true);
  }
}

async function signOutSignatureAccount() {
  if (!signatureServiceEnabled || signatureAccountBusy) return;
  signatureAccountBusy = true;
  setSignatureAccountStatus("Signing out…");
  try {
    await signatureAccountRequest("auth/logout", { method: "POST", body: "{}" });
    signatureAccountSession = undefined;
    signatureAccountCsrfToken = "";
    renderSignatureAccountSignedOut();
    setSignatureAccountStatus("You are signed out.");
  } catch (error) {
    setSignatureAccountStatus(`Could not sign out: ${signatureAccountError(error)}`, true);
  } finally {
    signatureAccountBusy = false;
    updateSignatureSaveState();
  }
}

async function handleSignatureAuthReturn() {
  const params = new URLSearchParams(window.location.search);
  const result = params.get("signature_auth");
  if (!result) return;
  params.delete("signature_auth");
  const query = params.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
  signatureAccountDialog.showModal();
  if (result === "error") {
    setSignatureAccountStatus("Sign-in was not completed. You can try again.", true);
    return;
  }
  await refreshSignatureAccount();
}

function setSignatureAccountStatus(message, isError = false) {
  signatureAccountStatus.textContent = message;
  signatureAccountStatus.classList.toggle("is-error", isError);
}

function signatureAccountError(error) {
  return error instanceof Error ? error.message : String(error);
}
