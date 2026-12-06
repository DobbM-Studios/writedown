import { markdownToHTML } from "./langs/md.js";
import { dmlToHTML } from "./langs/dml.js";

const result = document.getElementById("htmlresult");
const lang   = document.getElementById("language-select");
const input  = document.getElementById("code");
const titleInput = document.getElementById("document-title");
const menuView = document.getElementById("menu-view");
const editorView = document.getElementById("editor-view");
const editorControls = document.getElementById("editor-controls");
const documentList = document.getElementById("document-list");
const documentSearch = document.getElementById("document-search");
const documentFilter = document.getElementById("document-filter");
const documentCount = document.getElementById("document-count");
const statusMessage = document.getElementById("app-status");
const backButton = document.getElementById("back-to-menu");
const newDocumentButton = document.getElementById("new-document");
const cloudDocumentList = document.getElementById("cloud-document-list");
const cloudSummary = document.getElementById("cloud-summary");
const cloudQuota = document.getElementById("cloud-quota");
const cloudLogin = document.getElementById("cloud-login");
const cloudRegister = document.getElementById("cloud-register");
const cloudLogout = document.getElementById("cloud-logout");
const cloudAuthForm = document.getElementById("cloud-auth-form");
const cloudEmailInput = document.getElementById("cloud-email");
const cloudPasswordInput = document.getElementById("cloud-password");
const cloudAccount = document.getElementById("cloud-account");
const cloudAccountEmail = document.getElementById("cloud-account-email");
const cloudSaveButton = document.getElementById("save-to-cloud");
const refreshCloudButton = document.getElementById("refresh-cloud");

const DATABASE_NAME = "writedown";
const DATABASE_VERSION = 1;
const DOCUMENT_STORE = "documents";
const METADATA_STORE = "metadata";
const MIGRATION_KEY = "localStorageMigrationComplete";
const LEGACY_STORAGE_KEY = "writedown.documents";
const LANGUAGES = ["HTML", "Markdown", "Dobbm Markup", "Plain"];
const LANGUAGE_COLORS = {
    HTML: "#e76f51",
    Markdown: "#457b9d",
    "Dobbm Markup": "#8e6cce",
    Plain: "#2a9d8f"
};
const DEFAULT_TITLE = "Untitled document";
const configuredApiUrl = document.querySelector('meta[name="writedown-api"]')?.content.trim() || "";
const CLOUD_API_BASE_URL = getCloudApiBaseUrl(configuredApiUrl);
const CLOUD_SESSION_KEY = "writedown.cloudSession";

let database;
let documents = [];
let cloudDocuments = [];
let activeDocumentId = null;
let storageReady = false;
let saveQueue = Promise.resolve();
let cloudQuotaInfo = null;
let cloudSession = loadCloudSession();
let cloudAccessToken = cloudSession?.token || "";

function showStatus(message) {
    statusMessage.textContent = message;
    statusMessage.hidden = !message;
}

function loadCloudSession() {
    try {
        const session = JSON.parse(sessionStorage.getItem(CLOUD_SESSION_KEY) || "null");
        if (
            !session ||
            typeof session.token !== "string" ||
            typeof session.expiresAt !== "number" ||
            session.expiresAt <= Date.now()
        ) {
            sessionStorage.removeItem(CLOUD_SESSION_KEY);
            return null;
        }
        return session;
    } catch (error) {
        console.error("Could not read the cloud session:", error);
        return null;
    }
}

function getCloudApiBaseUrl(value) {
    if (!value) {
        return "";
    }

    try {
        const apiUrl = new URL(value);
        if (
            apiUrl.protocol !== "https:" ||
            apiUrl.origin !== "https://worker.writedown.workers.dev" ||
            apiUrl.username ||
            apiUrl.password ||
            apiUrl.pathname !== "/" ||
            apiUrl.search ||
            apiUrl.hash
        ) {
            throw new Error("Cloud API URL must be an HTTPS origin without credentials or a path.");
        }
        return apiUrl.origin;
    } catch (error) {
        console.error("Invalid cloud API configuration:", error);
        return "";
    }
}

function validateDocuments(value) {
    if (!Array.isArray(value)) {
        throw new Error("Saved documents must be an array.");
    }

    return value.map((doc) => {
        if (
            typeof doc.id !== "string" ||
            typeof doc.title !== "string" ||
            !LANGUAGES.includes(doc.language) ||
            typeof doc.content !== "string"
        ) {
            throw new Error("A saved document has an invalid format.");
        }
        return doc;
    });
}

function requestResult(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function transactionComplete(transaction) {
    return new Promise((resolve, reject) => {
        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error || new Error("Storage transaction was aborted."));
    });
}

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(DOCUMENT_STORE)) {
                db.createObjectStore(DOCUMENT_STORE, { keyPath: "id" });
            }
            if (!db.objectStoreNames.contains(METADATA_STORE)) {
                db.createObjectStore(METADATA_STORE, { keyPath: "key" });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        request.onblocked = () => reject(new Error("Database upgrade is blocked by another open WriteDown tab."));
    });
}

async function loadDocuments() {
    const readTransaction = database.transaction([DOCUMENT_STORE, METADATA_STORE], "readonly");
    const readComplete = transactionComplete(readTransaction);
    const savedDocumentsRequest = requestResult(readTransaction.objectStore(DOCUMENT_STORE).getAll());
    const migrationRequest = requestResult(readTransaction.objectStore(METADATA_STORE).get(MIGRATION_KEY));
    const [savedDocuments, migration] = await Promise.all([savedDocumentsRequest, migrationRequest]);
    await readComplete;

    const validatedDocuments = validateDocuments(savedDocuments);
    if (migration) {
        return validatedDocuments;
    }

    const legacyData = localStorage.getItem(LEGACY_STORAGE_KEY);
    const legacyDocuments = legacyData === null
        ? []
        : validateDocuments(JSON.parse(legacyData));
    const documentsToImport = validatedDocuments.length > 0 ? [] : legacyDocuments;

    const migrationTransaction = database.transaction([DOCUMENT_STORE, METADATA_STORE], "readwrite");
    const migrationComplete = transactionComplete(migrationTransaction);
    const documentStore = migrationTransaction.objectStore(DOCUMENT_STORE);
    documentsToImport.forEach((doc) => documentStore.put(doc));
    migrationTransaction.objectStore(METADATA_STORE).put({ key: MIGRATION_KEY, value: true });
    await migrationComplete;

    if (documentsToImport.length > 0) {
        return documentsToImport;
    }
    return validatedDocuments;
}

function writeDocument(doc) {
    const transaction = database.transaction(DOCUMENT_STORE, "readwrite");
    const complete = transactionComplete(transaction);
    transaction.objectStore(DOCUMENT_STORE).put(doc);
    return complete;
}

function saveDocument(doc) {
    const snapshot = { ...doc };
    const operation = saveQueue.catch(() => {}).then(() => writeDocument(snapshot));
    saveQueue = operation;
    return operation.then(
        () => {
            showStatus("");
            return true;
        },
        (error) => {
            console.error("Could not save document:", error);
            showStatus("Changes could not be saved to this browser. Check available storage.");
            return false;
        }
    );
}

function renderMenu() {
    documentList.replaceChildren();

    if (documents.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.className = "empty-state";
        emptyState.textContent = "No documents yet. Create one to get started.";
        documentList.append(emptyState);
        documentCount.textContent = "0 documents";
        return;
    }

    const query = documentSearch.value.trim().toLocaleLowerCase();
    const selectedLanguage = documentFilter.value;
    const matchingDocuments = documents.filter((doc) =>
        (selectedLanguage === "all" || doc.language === selectedLanguage) &&
        doc.title.toLocaleLowerCase().includes(query)
    );

    documentCount.textContent =
        `${matchingDocuments.length} ${matchingDocuments.length === 1 ? "document" : "documents"}`;

    if (matchingDocuments.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.className = "empty-state";
        emptyState.textContent = "No documents match your search. Try another title or format.";
        documentList.append(emptyState);
        return;
    }

    LANGUAGES.forEach((language) => {
        const languageDocuments = matchingDocuments.filter((doc) => doc.language === language);
        if (languageDocuments.length === 0) {
            return;
        }

        const group = document.createElement("section");
        group.className = "document-group";

        const heading = document.createElement("h3");
        heading.textContent = language;
        group.append(heading);

        const cards = document.createElement("div");
        cards.className = "document-cards";
        languageDocuments.forEach((doc) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "document-card";
            card.style.setProperty("--language-color", LANGUAGE_COLORS[language]);
            card.addEventListener("click", () => openDocument(doc.id));

            const title = document.createElement("span");
            title.className = "document-card-title";
            title.textContent = doc.title;
            card.append(title);

            const label = document.createElement("span");
            label.className = "language-label";
            label.textContent = language;
            card.append(label);
            cards.append(card);
        });

        group.append(cards);
        documentList.append(group);
    });
}

function updateQuotaLabels() {
    if (!cloudQuotaInfo) {
        cloudQuota.textContent = "";
        return;
    }
    cloudQuota.textContent =
        `${cloudQuotaInfo.used}/${cloudQuotaInfo.limit} cloud documents. ` +
        `${cloudQuotaInfo.adsUntilNextSlot} verified ad${cloudQuotaInfo.adsUntilNextSlot === 1 ? "" : "s"} until the next extra slot.`;
}

function updateCloudAuthUI() {
    const authenticated = Boolean(cloudAccessToken);
    cloudAuthForm.hidden = authenticated || !CLOUD_API_BASE_URL;
    cloudAccount.hidden = !authenticated;
    cloudAccountEmail.textContent = authenticated ? cloudSession.email : "";
}

function showCloudAuthForm() {
    cloudSession = null;
    cloudAccessToken = "";
    sessionStorage.removeItem(CLOUD_SESSION_KEY);
    updateCloudAuthUI();
}

async function authenticateCloudAccount(action) {
    if (!cloudAuthForm.reportValidity()) {
        return;
    }

    cloudLogin.disabled = true;
    cloudRegister.disabled = true;
    cloudSummary.textContent = action === "register"
        ? "Creating your account…"
        : "Logging in…";
    try {
        const response = await fetch(`${CLOUD_API_BASE_URL}/api/auth/${action}`, {
            method: "POST",
            mode: "cors",
            credentials: "omit",
            redirect: "error",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
                email: cloudEmailInput.value,
                password: cloudPasswordInput.value
            })
        });
        const payload = await readCloudResponse(response);
        if (!response.ok) {
            throw new Error(cloudErrorMessage(response, payload));
        }
        if (
            typeof payload.token !== "string" ||
            typeof payload.expiresAt !== "number" ||
            typeof payload.email !== "string"
        ) {
            throw new Error("Cloud service returned an invalid login response.");
        }

        cloudSession = payload;
        cloudAccessToken = payload.token;
        sessionStorage.setItem(CLOUD_SESSION_KEY, JSON.stringify(payload));
        cloudPasswordInput.value = "";
        updateCloudAuthUI();
        await refreshCloudDocuments();
    } catch (error) {
        console.error(`Could not ${action} to cloud storage:`, error);
        cloudSummary.textContent = error instanceof TypeError
            ? "Could not connect to cloud storage. Check that the Worker is deployed and allows this origin."
            : error.message || "Cloud account request failed.";
    } finally {
        cloudLogin.disabled = false;
        cloudRegister.disabled = false;
    }
}

async function logoutCloudAccount() {
    cloudLogout.disabled = true;
    try {
        const response = await cloudRequest("/api/auth/logout", { method: "POST" });
        const payload = await readCloudResponse(response);
        if (!response.ok) {
            throw new Error(cloudErrorMessage(response, payload));
        }
        showCloudAuthForm();
        cloudDocuments = [];
        cloudQuotaInfo = null;
        renderCloudDocuments();
        updateQuotaLabels();
        cloudSaveButton.disabled = true;
        cloudSummary.textContent = "You are logged out.";
    } catch (error) {
        console.error("Could not log out from cloud storage:", error);
        cloudSummary.textContent = error.message || "Could not log out.";
    } finally {
        cloudLogout.disabled = false;
    }
}

function renderCloudDocuments() {
    cloudDocumentList.replaceChildren();
    cloudDocuments.forEach((doc) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "document-card";
        card.style.setProperty("--language-color", LANGUAGE_COLORS[doc.language]);
        card.addEventListener("click", () => openCloudDocument(doc));

        const title = document.createElement("span");
        title.className = "document-card-title";
        title.textContent = doc.title;
        card.append(title);

        const label = document.createElement("span");
        label.className = "language-label";
        label.textContent = `${doc.language} · Cloud`;
        card.append(label);
        cloudDocumentList.append(card);
    });
}

async function cloudRequest(path, options = {}) {
    if (!CLOUD_API_BASE_URL) {
        throw new Error("Cloud storage is not configured.");
    }
    return fetch(`${CLOUD_API_BASE_URL}${path}`, {
        ...options,
        credentials: "omit",
        redirect: "error",
        mode: "cors",
        headers: {
            ...(options.body ? { "content-type": "application/json" } : {}),
            ...(cloudAccessToken ? { authorization: `Bearer ${cloudAccessToken}` } : {}),
            ...options.headers
        }
    });
}

async function readCloudResponse(response) {
    const body = await response.text();
    if (!body) {
        return {};
    }

    try {
        return JSON.parse(body);
    } catch {
        return { error: body.slice(0, 300) };
    }
}

function cloudErrorMessage(response, payload) {
    if (response.status === 401) {
        return payload.error || "Log in or create a cloud account to continue.";
    }
    if (response.status === 403 && payload.error === "Origin is not allowed.") {
        return `The Worker rejected this page origin (${location.origin}). Add this exact origin to the Worker ALLOWED_ORIGIN setting, then redeploy.`;
    }
    if (response.status === 503 && payload.error === "Document database is not configured.") {
        return "The Worker has no D1 database binding. Bind your database using the variable name DB.";
    }
    if (response.status >= 500) {
        return `Cloud Worker error (${response.status}): ${payload.error || "Internal server error"}. Check the Worker logs for details.`;
    }
    return payload.error || `Cloud service returned ${response.status}.`;
}

async function refreshCloudDocuments() {
    if (!CLOUD_API_BASE_URL) {
        cloudSummary.textContent = "Cloud storage is not configured.";
        cloudSaveButton.disabled = true;
        return;
    }

    cloudSummary.textContent = "Loading cloud documents…";
    updateCloudAuthUI();
    try {
        const response = await cloudRequest("/api/documents");
        const payload = await readCloudResponse(response);
        if (response.status === 401 || response.status === 403) {
            if (response.status === 401) {
                showCloudAuthForm();
            }
            updateCloudAuthUI();
            throw new Error(cloudErrorMessage(response, payload));
        }
        if (!response.ok) {
            throw new Error(cloudErrorMessage(response, payload));
        }
        if (
            !Array.isArray(payload.documents) ||
            !payload.documents.every((doc) =>
                doc &&
                typeof doc.id === "string" &&
                typeof doc.title === "string" &&
                LANGUAGES.includes(doc.language) &&
                typeof doc.content === "string"
            ) ||
            !payload.quota ||
            !Number.isInteger(payload.quota.used) ||
            !Number.isInteger(payload.quota.limit) ||
            !Number.isInteger(payload.quota.adsUntilNextSlot)
        ) {
            throw new Error("Cloud service returned an invalid response.");
        }
        cloudDocuments = payload.documents;
        cloudQuotaInfo = payload.quota;
        cloudSummary.textContent = `${cloudQuotaInfo.used} of ${cloudQuotaInfo.limit} cloud documents used.`;
        renderCloudDocuments();
        updateQuotaLabels();
        cloudSaveButton.disabled = false;
        updateCloudAuthUI();
    } catch (error) {
        console.error("Could not load cloud documents:", error);
        cloudDocuments = [];
        renderCloudDocuments();
        if (error instanceof TypeError) {
            cloudSummary.textContent =
                "Could not connect to the cloud service. Check that the updated Worker is deployed and allows this origin.";
            updateCloudAuthUI();
        } else {
            cloudSummary.textContent = error.message || "Cloud documents could not be loaded.";
        }
        cloudSaveButton.disabled = true;
    }
}

async function openCloudDocument(cloudDocument) {
    let localDocument = documents.find((doc) => doc.id === cloudDocument.id);
    if (localDocument) {
        Object.assign(localDocument, cloudDocument);
    } else {
        localDocument = { ...cloudDocument };
        documents.unshift(localDocument);
    }
    try {
        await writeDocument(localDocument);
        openDocument(localDocument.id);
    } catch (error) {
        console.error("Could not cache cloud document locally:", error);
        showStatus("The cloud document could not be cached in this browser.");
    }
}

async function saveActiveDocumentToCloud() {
    const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
    if (!activeDocument || !CLOUD_API_BASE_URL) {
        return;
    }

    cloudSaveButton.disabled = true;
    try {
        const response = await cloudRequest(`/api/documents/${encodeURIComponent(activeDocument.id)}`, {
            method: "PUT",
            body: JSON.stringify({
                title: activeDocument.title,
                language: activeDocument.language,
                content: activeDocument.content
            })
        });
        const payload = await readCloudResponse(response);
        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                if (response.status === 401) {
                    showCloudAuthForm();
                }
                cloudSummary.textContent = cloudErrorMessage(response, payload);
                updateCloudAuthUI();
            }
            if (payload.quota) {
                cloudQuotaInfo = payload.quota;
                updateQuotaLabels();
            }
            throw new Error(cloudErrorMessage(response, payload));
        }
        showStatus("Saved to cloud.");
        await refreshCloudDocuments();
    } catch (error) {
        console.error("Could not save document to cloud:", error);
        const message = error instanceof TypeError
            ? "Could not connect to cloud storage. Ensure the updated Worker is deployed and allows this origin."
            : error.message || "The document could not be saved to cloud storage.";
        showStatus(message);
        if (error instanceof TypeError) {
            updateCloudAuthUI();
        }
    } finally {
        cloudSaveButton.disabled = !CLOUD_API_BASE_URL;
    }
}

function openDocument(id) {
    const doc = documents.find((item) => item.id === id);
    if (!doc) {
        showStatus("That document could not be found.");
        return;
    }

    activeDocumentId = id;
    titleInput.value = doc.title;
    lang.value = doc.language;
    input.value = doc.content;
    menuView.hidden = true;
    editorView.hidden = false;
    editorControls.hidden = false;
    backButton.hidden = false;
    update();
    titleInput.focus();
}

function createDocument() {
    if (!storageReady) {
        return;
    }

    const doc = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
        title: DEFAULT_TITLE,
        language: lang.value || "HTML",
        content: ""
    };
    writeDocument(doc).then(() => {
        documents.unshift(doc);
        openDocument(doc.id);
    }).catch((error) => {
        console.error("Could not create document:", error);
        showStatus("The document could not be created. Check available browser storage.");
    });
}

function closeDocument() {
    activeDocumentId = null;
    editorView.hidden = true;
    menuView.hidden = false;
    editorControls.hidden = true;
    backButton.hidden = true;
    renderMenu();
}

export function fromPLAIN(t) {
    result.srcdoc = "<pre>" + t + "</pre>";
}

export function fromMARKDOWN(t) {
    result.srcdoc = markdownToHTML(t);   
}

export function fromHTML(t) {
    result.srcdoc = t;
}

export function fromDOBBMML(t) {
    result.srcdoc = dmlToHTML(t);   
}


function update() {
    const val = input.value;

    switch (lang.value) {
        case "Markdown":
            fromMARKDOWN(val);
            break;
        case "HTML":
            fromHTML(val);
            break;
        case "Dobbm Markup":
            fromDOBBMML(val);
            break;
        case "Plain":
            fromPLAIN(val);
            break;
    }

    const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
    if (activeDocument) {
        activeDocument.content = val;
        activeDocument.language = lang.value;
        activeDocument.title = titleInput.value.trim() || DEFAULT_TITLE;
        saveDocument(activeDocument);
    }
}

newDocumentButton.addEventListener("click", createDocument);
documentSearch.addEventListener("input", renderMenu);
documentFilter.addEventListener("change", renderMenu);
backButton.addEventListener("click", closeDocument);
input.addEventListener("input", update);
lang.addEventListener("change", update);
titleInput.addEventListener("input", update);
cloudSaveButton.addEventListener("click", saveActiveDocumentToCloud);
refreshCloudButton.addEventListener("click", refreshCloudDocuments);
cloudLogin.addEventListener("click", () => authenticateCloudAccount("login"));
cloudRegister.addEventListener("click", () => authenticateCloudAccount("register"));
cloudLogout.addEventListener("click", logoutCloudAccount);
cloudAuthForm.addEventListener("submit", (event) => {
    event.preventDefault();
    authenticateCloudAccount("login");
});
titleInput.addEventListener("blur", () => {
    if (titleInput.value.trim() === "") {
        titleInput.value = DEFAULT_TITLE;
        update();
    }
});

window.wasmDone.then(() => {
    update();
});

newDocumentButton.disabled = true;
async function initialize() {
    try {
        database = await openDatabase();
        documents = await loadDocuments();
        storageReady = true;
        newDocumentButton.disabled = false;
        renderMenu();
        updateCloudAuthUI();
        await refreshCloudDocuments();
    } catch (error) {
        console.error("Could not initialize document storage:", error);
        showStatus("Documents could not be loaded from browser storage. Check storage permissions and reload to try again.");
    }
}

initialize();
