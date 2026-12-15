import { markdownToHTML } from "./langs/md.js";
import { dmlToHTML } from "./langs/dml.js";
import {
    createStarterRulePacks,
    renderCustomMarkup,
    validateRulePack
} from "./custom_markup.js";

const result = document.getElementById("htmlresult");
const lang   = document.getElementById("language-select");
const input  = document.getElementById("code");
const titleInput = document.getElementById("document-title");
const menuView = document.getElementById("menu-view");
const editorView = document.getElementById("editor-view");
const editorControls = document.getElementById("editor-controls");
const documentList = document.getElementById("document-list");
const customMarkupPackControl = document.getElementById("custom-markup-pack-control");
const customMarkupPackSelect = document.getElementById("custom-markup-pack");
const documentSearch = document.getElementById("document-search");
const documentFilter = document.getElementById("document-filter");
const documentSort = document.getElementById("document-sort");
const documentCount = document.getElementById("document-count");
const documentViewGrid = document.getElementById("document-view-grid");
const documentViewList = document.getElementById("document-view-list");
const copyDocumentButton = document.getElementById("copy-document");
const downloadDocumentButton = document.getElementById("download-document");
const focusPreviewButton = document.getElementById("focus-preview");
const wordCount = document.getElementById("word-count");
const characterCount = document.getElementById("character-count");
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
const syntaxStudio = document.getElementById("syntax-studio");
const openSyntaxStudioButton = document.getElementById("open-syntax-studio");
const closeSyntaxStudioButton = document.getElementById("close-syntax-studio");
const syntaxPackSelect = document.getElementById("syntax-pack-select");
const syntaxPackNameInput = document.getElementById("syntax-pack-name");
const syntaxRuleList = document.getElementById("syntax-rule-list");
const syntaxRuleNameInput = document.getElementById("syntax-rule-name");
const syntaxRuleOpenInput = document.getElementById("syntax-rule-open");
const syntaxRuleCloseInput = document.getElementById("syntax-rule-close");
const syntaxRuleTemplateInput = document.getElementById("syntax-rule-template");
const syntaxPlaygroundInput = document.getElementById("syntax-playground-input");
const syntaxPlaygroundPreview = document.getElementById("syntax-playground-preview");
const syntaxStudioStatus = document.getElementById("syntax-studio-status");
const importSyntaxPackInput = document.getElementById("import-syntax-pack");
const customizePanel = document.getElementById("customize-panel");
const openCustomizeButton = document.getElementById("open-customize");
const closeCustomizeButton = document.getElementById("close-customize");
const themeOptions = document.getElementById("theme-options");
const currentThemeLabel = document.getElementById("current-theme-label");
const editorFontSizeInput = document.getElementById("editor-font-size");
const editorFontSizeValue = document.getElementById("editor-font-size-value");
const editorSplitInput = document.getElementById("editor-split");
const editorSplitValue = document.getElementById("editor-split-value");
const previewWidthSelect = document.getElementById("preview-width");
const customizeStatus = document.getElementById("customize-status");
const customizeTabs = [...document.querySelectorAll(".customize-tab")];
const appTour = document.getElementById("app-tour");
const tourHighlight = document.getElementById("tour-highlight");
const tourTooltip = document.getElementById("tour-tooltip");
const tourTitle = document.getElementById("tour-title");
const tourDescription = document.getElementById("tour-description");
const tourStepLabel = document.getElementById("tour-step-label");
const tourProgress = document.getElementById("tour-progress");
const tourNext = document.getElementById("tour-next");
const tourSkip = document.getElementById("tour-skip");
const startTourButton = document.getElementById("start-tour");

const DATABASE_NAME = "writedown";
const DATABASE_VERSION = 1;
const DOCUMENT_STORE = "documents";
const METADATA_STORE = "metadata";
const MIGRATION_KEY = "localStorageMigrationComplete";
const LEGACY_STORAGE_KEY = "writedown.documents";
const CUSTOMIZATION_KEY = "customizationSettings";
const STARTER_MARKUP_PACKS_SEEDED_KEY = "starterMarkupPacksSeeded";
const TOUR_SEEN_KEY = "writedown.tourSeen";
const DEFAULT_CUSTOMIZATION = {
    theme: "paper",
    editorFontSize: 15,
    editorSplit: 50,
    previewWidth: "wide",
    customColors: {
        paper: "#f5f6f2",
        surface: "#ffffff",
        ink: "#1f2933",
        accent: "#b9ef66"
    }
};
const THEMES = [
    { id: "paper", name: "Paper", description: "Warm, bright, and easygoing", colors: ["#f5f6f2", "#ffffff", "#1f2933", "#b9ef66"] },
    { id: "midnight", name: "Midnight", description: "Soft contrast for late sessions", colors: ["#171b25", "#222837", "#e8eaf0", "#c0e987"] },
    { id: "meadow", name: "Meadow", description: "A calm green-tinted workspace", colors: ["#edf3e9", "#fafff7", "#24352e", "#a7d69a"] },
    { id: "lavender", name: "Lavender", description: "A gentle violet palette", colors: ["#f2eff7", "#fdfbff", "#302b3d", "#c8b6ee"] },
    { id: "dracula", name: "Dracula", description: "Violet accents, deep background", colors: ["#191a21", "#282a36", "#f8f8f2", "#bd93f9"] },
    { id: "solar", name: "Solar", description: "Golden warmth and earthy contrast", colors: ["#fdf6e3", "#eee8d5", "#586e75", "#b58900"] },
    { id: "ocean", name: "Ocean", description: "Deep blue with bright highlights", colors: ["#0b1f33", "#123352", "#dff3ff", "#4cc9f0"] },
    { id: "rosewater", name: "Rosewater", description: "Soft blush with warm neutrals", colors: ["#fff1f2", "#fffaf7", "#43323a", "#e98c9a"] },
    { id: "nord", name: "Nord", description: "Cool arctic blues and slate", colors: ["#2e3440", "#3b4252", "#eceff4", "#88c0d0"] },
    { id: "gruvbox", name: "Gruvbox", description: "Warm paper and autumn colors", colors: ["#282828", "#3c3836", "#ebdbb2", "#fabd2f"] },
    { id: "mint", name: "Mint", description: "Fresh, bright, and minimal", colors: ["#e8f7f1", "#f7fffb", "#20463a", "#43b98b"] },
    { id: "cobalt", name: "Cobalt", description: "Inky blue with electric accents", colors: ["#101b38", "#1a2c55", "#e7efff", "#75a7ff"] },
    { id: "custom", name: "Custom", description: "Your colors, your workspace", colors: ["#f5f6f2", "#ffffff", "#1f2933", "#b9ef66"] }
];
const LANGUAGES = ["HTML", "Markdown", "Dobbm Markup", "Plain"];
const LOCAL_LANGUAGES = [...LANGUAGES, "Custom Markup"];
const MARKUP_PACKS_KEY = "customMarkupPacks";
const LANGUAGE_COLORS = {
    HTML: "#e76f51",
    Markdown: "#457b9d",
    "Dobbm Markup": "#8e6cce",
    Plain: "#2a9d8f",
    "Custom Markup": "#b9ef66"
};
const DEFAULT_TITLE = "Untitled document";
const CUSTOM_MARKUP_PREVIEW_STYLES = `<style>
    body { font: 16px/1.55 system-ui, sans-serif; color: #1f2933; }
    .wd-note, .wd-warning { margin: 1em 0; padding: 1em 1.1em; border: 1px solid #d5d9df; border-left: 5px solid #78a84d; border-radius: 6px; background: #f5f8ef; }
    .wd-note strong, .wd-warning strong { display: block; margin-bottom: .35em; }
    .wd-warning { border-left-color: #d99843; background: #fff8e9; }
    .wd-term, .wd-example, .wd-decision, .wd-action, .wd-risk, .wd-character, .wd-draft-note, .wd-summary { margin: 1em 0; padding: 1em; border: 1px solid #d5d9df; border-radius: 6px; background: #f7f8fa; }
    .wd-term strong, .wd-example strong, .wd-decision strong, .wd-action strong, .wd-risk strong, .wd-character strong, .wd-draft-note strong, .wd-summary strong { display: block; margin-bottom: .4em; }
    .wd-flashcard { margin: 1em 0; padding: .8em 1em; border: 1px solid #d5d9df; border-radius: 6px; background: #f4f7ff; }
    .wd-flashcard summary { font-weight: 700; cursor: pointer; }
    .wd-formula { margin: 1em 0; padding: 1em; border-radius: 6px; background: #f4f7ff; font-family: ui-monospace, monospace; }
    .wd-formula figcaption, .wd-caption figcaption, .wd-pullquote cite, .wd-dialogue cite { display: block; margin-top: .5em; color: #667085; font-size: .85em; }
    .wd-agenda, .wd-scene, .wd-caption { margin: 1em 0; padding: 1em; border-left: 4px solid #9bc6ff; background: #f5f8fc; }
    .wd-scene-label { margin-top: 0; color: #667085; font-size: .78em; font-weight: 700; text-transform: uppercase; }
    .wd-dialogue, .wd-pullquote { margin: 1em 0; padding: .7em 1em; border-left: 3px solid #9bc6ff; color: #344054; }
    .wd-lede { font-size: 1.2em; font-weight: 600; }
    blockquote { margin: 1em 0; padding-left: 1em; border-left: 3px solid #9bc6ff; color: #667085; }
</style>`;
const configuredApiUrl = document.querySelector('meta[name="writedown-api"]')?.content.trim() || "";
const CLOUD_API_BASE_URL = getCloudApiBaseUrl(configuredApiUrl);
const CLOUD_SESSION_KEY = "writedown.cloudSession";

let database;
let documents = [];
let customMarkupPacks = [];
let cloudDocuments = [];
let activeDocumentId = null;
let selectedSyntaxRuleId = null;
let selectedSyntaxPackId = null;
let customization = {
    ...DEFAULT_CUSTOMIZATION,
    customColors: { ...DEFAULT_CUSTOMIZATION.customColors }
};
let storageReady = false;
let saveQueue = Promise.resolve();
let cloudQuotaInfo = null;
let cloudSession = loadCloudSession();
let cloudAccessToken = cloudSession?.token || "";
let documentView = "grid";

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
            !LOCAL_LANGUAGES.includes(doc.language) ||
            typeof doc.content !== "string"
        ) {
            throw new Error("A saved document has an invalid format.");
        }
        return {
            ...doc,
            updatedAt: typeof doc.updatedAt === "number" ? doc.updatedAt : 0
        };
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

function validateCustomization(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return {
            ...DEFAULT_CUSTOMIZATION,
            customColors: { ...DEFAULT_CUSTOMIZATION.customColors }
        };
    }

    const savedColors = value.customColors && typeof value.customColors === "object"
        ? value.customColors
        : {};
    const customColors = {};
    Object.keys(DEFAULT_CUSTOMIZATION.customColors).forEach((key) => {
        const color = savedColors[key];
        customColors[key] = typeof color === "string" && /^#[\da-f]{6}$/i.test(color)
            ? color
            : DEFAULT_CUSTOMIZATION.customColors[key];
    });

    return {
        theme: THEMES.some((theme) => theme.id === value.theme)
            ? value.theme
            : DEFAULT_CUSTOMIZATION.theme,
        editorFontSize: Number.isInteger(value.editorFontSize) && value.editorFontSize >= 12 && value.editorFontSize <= 24
            ? value.editorFontSize
            : DEFAULT_CUSTOMIZATION.editorFontSize,
        editorSplit: Number.isInteger(value.editorSplit) && value.editorSplit >= 35 && value.editorSplit <= 65
            ? value.editorSplit
            : DEFAULT_CUSTOMIZATION.editorSplit,
        previewWidth: ["wide", "reading", "narrow"].includes(value.previewWidth)
            ? value.previewWidth
            : DEFAULT_CUSTOMIZATION.previewWidth,
        customColors
    };
}

async function loadCustomization() {
    const transaction = database.transaction(METADATA_STORE, "readonly");
    const complete = transactionComplete(transaction);
    const stored = await requestResult(
        transaction.objectStore(METADATA_STORE).get(CUSTOMIZATION_KEY)
    );
    await complete;
    return validateCustomization(stored?.value);
}

function applyCustomization(syncControls = true) {
    const theme = THEMES.find((item) => item.id === customization.theme) || THEMES[0];
    document.body.dataset.theme = theme.id;
    ["--paper", "--white", "--ink", "--accent"].forEach((property) => {
        document.body.style.removeProperty(property);
    });
    if (theme.id === "custom") {
        document.body.style.setProperty("--paper", customization.customColors.paper);
        document.body.style.setProperty("--white", customization.customColors.surface);
        document.body.style.setProperty("--ink", customization.customColors.ink);
        document.body.style.setProperty("--accent", customization.customColors.accent);
    }
    document.documentElement.style.setProperty("--editor-font-size", `${customization.editorFontSize}px`);
    document.documentElement.style.setProperty("--editor-split", `${customization.editorSplit}%`);
    document.documentElement.style.setProperty(
        "--preview-max-width",
        { wide: "100%", reading: "820px", narrow: "620px" }[customization.previewWidth]
    );

    if (syncControls) {
        editorFontSizeInput.value = String(customization.editorFontSize);
        editorFontSizeValue.value = `${customization.editorFontSize} px`;
        editorSplitInput.value = String(customization.editorSplit);
        editorSplitValue.value = `${customization.editorSplit} / ${100 - customization.editorSplit}`;
        previewWidthSelect.value = customization.previewWidth;
        Object.entries(customization.customColors).forEach(([key, color]) => {
            document.getElementById(`custom-color-${key}`).value = color;
        });
    } else {
        editorFontSizeValue.value = `${customization.editorFontSize} px`;
        editorSplitValue.value = `${customization.editorSplit} / ${100 - customization.editorSplit}`;
    }
    currentThemeLabel.textContent = theme.name;
    themeOptions.querySelectorAll(".theme-option").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.themeId === theme.id));
        const selectedTheme = THEMES.find((item) => item.id === button.dataset.themeId);
        const colors = selectedTheme.id === "custom"
            ? Object.values(customization.customColors)
            : selectedTheme.colors;
        const swatch = button.querySelector(".theme-swatch");
        swatch.style.backgroundColor = colors[0];
        swatch.querySelectorAll("span").forEach((chip, index) => {
            chip.style.backgroundColor = colors[index + 1];
        });
    });
}

function renderThemeOptions() {
    themeOptions.replaceChildren();
    THEMES.forEach((theme) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "theme-option";
        button.dataset.themeId = theme.id;
        button.setAttribute("aria-pressed", "false");

        const swatch = document.createElement("span");
        swatch.className = "theme-swatch";
        const colors = theme.id === "custom"
            ? Object.values(customization.customColors)
            : theme.colors;
        swatch.style.backgroundColor = colors[0];
        colors.slice(1).forEach((color) => {
            const colorChip = document.createElement("span");
            colorChip.style.backgroundColor = color;
            swatch.append(colorChip);
        });

        const copy = document.createElement("span");
        copy.className = "theme-option-copy";
        const name = document.createElement("strong");
        name.textContent = theme.name;
        const description = document.createElement("small");
        description.textContent = theme.description;
        copy.append(name, description);
        button.append(swatch, copy);
        button.addEventListener("click", () => {
            customization.theme = theme.id;
            applyCustomization();
            saveCustomization();
        });
        themeOptions.append(button);
    });
    applyCustomization();
}

async function saveCustomization() {
    try {
        const transaction = database.transaction(METADATA_STORE, "readwrite");
        const complete = transactionComplete(transaction);
        transaction.objectStore(METADATA_STORE).put({
            key: CUSTOMIZATION_KEY,
            value: { ...customization }
        });
        await complete;
        customizeStatus.textContent = "Preferences saved in this browser.";
    } catch (error) {
        console.error("Could not save customization preferences:", error);
        customizeStatus.textContent = "Preferences could not be saved. Check browser storage.";
    }
}

function openCustomizePanel() {
    if (!storageReady) {
        return;
    }
    customizePanel.showModal();
}

function selectCustomizeTab(tab) {
    customizeTabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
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

async function loadCustomMarkupPacks() {
    const transaction = database.transaction(METADATA_STORE, "readonly");
    const complete = transactionComplete(transaction);
    const storedPacks = await requestResult(
        transaction.objectStore(METADATA_STORE).get(MARKUP_PACKS_KEY)
    );
    const seedMarker = await requestResult(
        transaction.objectStore(METADATA_STORE).get(STARTER_MARKUP_PACKS_SEEDED_KEY)
    );
    await complete;

    if (!storedPacks) {
        const starterPacks = createStarterRulePacks().map(validateRulePack);
        await saveCustomMarkupPacks(starterPacks);
        return starterPacks;
    }

    if (
        !Array.isArray(storedPacks.value) ||
        storedPacks.value.length === 0 ||
        storedPacks.value.length > 50
    ) {
        throw new Error("Saved custom markup packs are empty or invalid.");
    }
    const packs = storedPacks.value.map(validateRulePack);
    const ids = new Set(packs.map((pack) => pack.id));
    if (ids.size !== packs.length) {
        throw new Error("Saved custom markup packs contain duplicate IDs.");
    }

    if (seedMarker?.value !== true) {
        const additionalPacks = createStarterRulePacks()
            .filter((starterPack) => !ids.has(starterPack.id))
            .slice(0, Math.max(0, 50 - packs.length))
            .map(validateRulePack);
        if (additionalPacks.length > 0) {
            const seededPacks = [...packs, ...additionalPacks];
            await saveCustomMarkupPacks(seededPacks);
            return seededPacks;
        }
        await markStarterMarkupPacksSeeded();
    }

    return packs;
}

async function markStarterMarkupPacksSeeded() {
    const transaction = database.transaction(METADATA_STORE, "readwrite");
    const complete = transactionComplete(transaction);
    transaction.objectStore(METADATA_STORE).put({
        key: STARTER_MARKUP_PACKS_SEEDED_KEY,
        value: true
    });
    await complete;
}

async function saveCustomMarkupPacks(packs) {
    if (!Array.isArray(packs) || packs.length === 0 || packs.length > 50) {
        throw new Error("Keep between 1 and 50 custom markup packs.");
    }
    const validatedPacks = packs.map(validateRulePack);
    const ids = new Set(validatedPacks.map((pack) => pack.id));
    if (ids.size !== validatedPacks.length) {
        throw new Error("Custom markup pack IDs must be unique.");
    }

    const transaction = database.transaction(METADATA_STORE, "readwrite");
    const complete = transactionComplete(transaction);
    const metadataStore = transaction.objectStore(METADATA_STORE);
    metadataStore.put({
        key: MARKUP_PACKS_KEY,
        value: validatedPacks
    });
    metadataStore.put({
        key: STARTER_MARKUP_PACKS_SEEDED_KEY,
        value: true
    });
    await complete;
    customMarkupPacks = validatedPacks;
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

function createLocalId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function findCustomMarkupPack(id) {
    return customMarkupPacks.find((pack) => pack.id === id) || null;
}

function renderCustomMarkupPackOptions(select, selectedId) {
    select.replaceChildren();
    customMarkupPacks.forEach((pack) => {
        const option = document.createElement("option");
        option.value = pack.id;
        option.textContent = pack.name;
        select.append(option);
    });

    if (customMarkupPacks.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Create a pack in Syntax Studio";
        select.append(option);
        select.disabled = true;
        return;
    }

    select.disabled = false;
    select.value = findCustomMarkupPack(selectedId)
        ? selectedId
        : customMarkupPacks[0].id;
}

function syncCustomMarkupPackSelect() {
    const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
    const preferredId = activeDocument?.rulePackId || customMarkupPackSelect.value;
    renderCustomMarkupPackOptions(customMarkupPackSelect, preferredId);
    customMarkupPackControl.hidden = lang.value !== "Custom Markup";
}

function getSelectedStudioPack() {
    return findCustomMarkupPack(selectedSyntaxPackId);
}

function getStudioDraftPack() {
    const pack = getSelectedStudioPack();
    if (!pack) {
        return null;
    }

    const draft = {
        ...pack,
        name: syntaxPackNameInput.value,
        rules: pack.rules.map((rule) => ({ ...rule }))
    };
    const selectedRule = draft.rules.find((rule) => rule.id === selectedSyntaxRuleId);
    if (selectedRule) {
        selectedRule.name = syntaxRuleNameInput.value;
        selectedRule.open = syntaxRuleOpenInput.value;
        selectedRule.close = syntaxRuleCloseInput.value;
        selectedRule.template = syntaxRuleTemplateInput.value;
    }
    return draft;
}

function keepStudioDraftInMemory() {
    const pack = getSelectedStudioPack();
    const draft = getStudioDraftPack();
    if (pack && draft) {
        Object.assign(pack, draft);
    }
}

function renderSyntaxRuleList() {
    syntaxRuleList.replaceChildren();
    const pack = getSelectedStudioPack();
    if (!pack) {
        return;
    }

    pack.rules.forEach((rule) => {
        const item = document.createElement("div");
        item.className = "syntax-rule-item";
        item.setAttribute("role", "listitem");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "syntax-rule-button";
        button.textContent = rule.name;
        button.setAttribute("aria-current", rule.id === selectedSyntaxRuleId ? "true" : "false");
        button.addEventListener("click", () => {
            keepStudioDraftInMemory();
            selectedSyntaxRuleId = rule.id;
            renderSyntaxRuleEditor();
        });
        item.append(button);
        syntaxRuleList.append(item);
    });
}

function renderSyntaxRuleEditor() {
    const pack = getSelectedStudioPack();
    const rule = pack?.rules.find((item) => item.id === selectedSyntaxRuleId);
    const disabled = !rule;
    [
        syntaxRuleNameInput,
        syntaxRuleOpenInput,
        syntaxRuleCloseInput,
        syntaxRuleTemplateInput,
        document.getElementById("delete-syntax-rule")
    ].forEach((control) => {
        control.disabled = disabled;
    });

    if (rule) {
        syntaxRuleNameInput.value = rule.name;
        syntaxRuleOpenInput.value = rule.open;
        syntaxRuleCloseInput.value = rule.close;
        syntaxRuleTemplateInput.value = rule.template;
    } else {
        syntaxRuleNameInput.value = "";
        syntaxRuleOpenInput.value = "";
        syntaxRuleCloseInput.value = "";
        syntaxRuleTemplateInput.value = "";
    }
    renderSyntaxRuleList();
    updateSyntaxPlayground();
}

function loadSyntaxPackIntoStudio(packId) {
    const pack = findCustomMarkupPack(packId);
    if (!pack) {
        return;
    }
    selectedSyntaxPackId = pack.id;
    syntaxPackSelect.value = pack.id;
    syntaxPackNameInput.value = pack.name;
    selectedSyntaxRuleId = pack.rules[0]?.id || null;
    syntaxStudioStatus.textContent = "";
    renderSyntaxRuleEditor();
}

function renderSyntaxStudioPacks(selectedId) {
    renderCustomMarkupPackOptions(syntaxPackSelect, selectedId);
    const pack = findCustomMarkupPack(syntaxPackSelect.value);
    if (pack) {
        loadSyntaxPackIntoStudio(pack.id);
    }
}

function updateSyntaxPlayground() {
    const pack = getStudioDraftPack();
    if (!pack) {
        syntaxPlaygroundPreview.srcdoc = "";
        return;
    }

    try {
        syntaxPlaygroundPreview.srcdoc =
            CUSTOM_MARKUP_PREVIEW_STYLES + renderCustomMarkup(syntaxPlaygroundInput.value, pack.rules);
    } catch (error) {
        console.error("Could not render the custom markup playground:", error);
        syntaxPlaygroundPreview.srcdoc = "<p>Preview could not be rendered.</p>";
    }
}

function openSyntaxStudio() {
    if (!storageReady) {
        return;
    }
    const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
    const activeDocumentPackId = activeDocument?.language === "Custom Markup"
        ? activeDocument.rulePackId
        : "";
    renderSyntaxStudioPacks(activeDocumentPackId || selectedSyntaxPackId || customMarkupPacks[0]?.id);
    syntaxStudio.showModal();
}

function addSyntaxRule() {
    keepStudioDraftInMemory();
    const pack = getSelectedStudioPack();
    if (!pack) {
        syntaxStudioStatus.textContent = "Create or import a rule pack first.";
        return;
    }
    if (pack.rules.length >= 30) {
        syntaxStudioStatus.textContent = "A pack can contain up to 30 rules.";
        return;
    }
    let ruleNumber = 1;
    while (pack.rules.some((rule) => rule.open === `:::custom-${ruleNumber}`)) {
        ruleNumber += 1;
    }
    const marker = `:::custom-${ruleNumber}`;
    const rule = {
        id: createLocalId(),
        name: "New rule",
        open: marker,
        close: ":::",
        template: '<aside class="custom-block">{{body}}</aside>'
    };
    pack.rules.push(rule);
    selectedSyntaxRuleId = rule.id;
    renderSyntaxRuleEditor();
    syntaxRuleNameInput.focus();
}

async function saveSyntaxPack() {
    const draft = getStudioDraftPack();
    if (!draft) {
        syntaxStudioStatus.textContent = "Select a rule pack to save.";
        return;
    }
    try {
        const validatedPack = validateRulePack(draft);
        const packs = customMarkupPacks.map((pack) =>
            pack.id === validatedPack.id ? validatedPack : pack
        );
        await saveCustomMarkupPacks(packs);
        renderSyntaxStudioPacks(validatedPack.id);
        syncCustomMarkupPackSelect();
        const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
        if (activeDocument?.language === "Custom Markup") {
            update();
        }
        syntaxStudioStatus.textContent = "Rule pack saved in this browser.";
    } catch (error) {
        console.error("Could not save the custom markup pack:", error);
        syntaxStudioStatus.textContent = error.message || "The rule pack could not be saved.";
    }
}

function createSyntaxPack() {
    keepStudioDraftInMemory();
    const pack = {
        id: createLocalId(),
        name: "My rule pack",
        rules: []
    };
    customMarkupPacks.push(pack);
    selectedSyntaxPackId = pack.id;
    renderSyntaxStudioPacks(pack.id);
    syntaxStudioStatus.textContent = "New pack is a draft. Save it to keep it in this browser.";
    syntaxPackNameInput.focus();
    syntaxPackNameInput.select();
}

async function deleteSyntaxPack() {
    const pack = getSelectedStudioPack();
    if (!pack) {
        return;
    }
    if (customMarkupPacks.length === 1) {
        syntaxStudioStatus.textContent = "Keep at least one rule pack. Create another before deleting this one.";
        return;
    }
    if (!window.confirm(`Delete the "${pack.name}" rule pack?`)) {
        return;
    }

    const remainingPacks = customMarkupPacks.filter((item) => item.id !== pack.id);
    const fallbackPack = remainingPacks[0];
    const changedDocuments = documents
        .filter((doc) => doc.rulePackId === pack.id)
        .map((doc) => ({ ...doc, rulePackId: fallbackPack.id }));
    try {
        const validatedPacks = remainingPacks.map(validateRulePack);
        const transaction = database.transaction([METADATA_STORE, DOCUMENT_STORE], "readwrite");
        const complete = transactionComplete(transaction);
        transaction.objectStore(METADATA_STORE).put({
            key: MARKUP_PACKS_KEY,
            value: validatedPacks
        });
        const documentStore = transaction.objectStore(DOCUMENT_STORE);
        changedDocuments.forEach((doc) => documentStore.put(doc));
        await complete;
        customMarkupPacks = validatedPacks;
        changedDocuments.forEach((updatedDocument) => {
            const existingDocument = documents.find((doc) => doc.id === updatedDocument.id);
            Object.assign(existingDocument, updatedDocument);
        });
        renderSyntaxStudioPacks(fallbackPack.id);
        syncCustomMarkupPackSelect();
        if (changedDocuments.some((doc) => doc.id === activeDocumentId)) {
            update();
        }
        syntaxStudioStatus.textContent = `Deleted "${pack.name}". Documents using it now use "${fallbackPack.name}".`;
    } catch (error) {
        console.error("Could not delete the custom markup pack:", error);
        syntaxStudioStatus.textContent = error.message || "The rule pack could not be deleted.";
    }
}

function deleteSyntaxRule() {
    keepStudioDraftInMemory();
    const pack = getSelectedStudioPack();
    if (!pack || !selectedSyntaxRuleId) {
        return;
    }
    pack.rules = pack.rules.filter((rule) => rule.id !== selectedSyntaxRuleId);
    selectedSyntaxRuleId = pack.rules[0]?.id || null;
    renderSyntaxRuleEditor();
    syntaxStudioStatus.textContent = "Rule removed from this draft. Save the pack to keep the change.";
}

function exportSyntaxPack() {
    const pack = getStudioDraftPack();
    if (!pack) {
        syntaxStudioStatus.textContent = "Select a rule pack to export.";
        return;
    }
    try {
        const validatedPack = validateRulePack(pack);
        const file = new Blob(
            [JSON.stringify({ format: "writedown-syntax-pack", version: 1, pack: validatedPack }, null, 2)],
            { type: "application/json" }
        );
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${validatedPack.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "syntax-pack"}.writedown.json`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 0);
        syntaxStudioStatus.textContent = "Rule pack exported.";
    } catch (error) {
        syntaxStudioStatus.textContent = error.message || "The rule pack could not be exported.";
    }
}

async function importSyntaxPack(file) {
    if (!file) {
        return;
    }
    try {
        if (file.size > 100_000) {
            throw new Error("Syntax pack files must be smaller than 100 KB.");
        }
        const payload = JSON.parse(await file.text());
        if (
            !payload ||
            payload.format !== "writedown-syntax-pack" ||
            payload.version !== 1
        ) {
            throw new Error("This file is not a supported WriteDown syntax pack.");
        }
        const imported = validateRulePack({
            ...payload.pack,
            id: createLocalId(),
            rules: payload.pack?.rules?.map((rule) => ({ ...rule, id: createLocalId() }))
        });
        if (customMarkupPacks.length >= 50) {
            throw new Error("You already have the maximum of 50 rule packs.");
        }
        const packs = [...customMarkupPacks, imported];
        await saveCustomMarkupPacks(packs);
        selectedSyntaxPackId = imported.id;
        renderSyntaxStudioPacks(imported.id);
        syncCustomMarkupPackSelect();
        syntaxStudioStatus.textContent = `Imported "${imported.name}".`;
    } catch (error) {
        console.error("Could not import the custom markup pack:", error);
        syntaxStudioStatus.textContent = error.message || "The selected file could not be imported.";
    } finally {
        importSyntaxPackInput.value = "";
    }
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
    matchingDocuments.sort((left, right) => {
        if (documentSort.value === "title") {
            return left.title.localeCompare(right.title);
        }
        if (documentSort.value === "format") {
            return left.language.localeCompare(right.language) || left.title.localeCompare(right.title);
        }
        return (right.updatedAt || 0) - (left.updatedAt || 0);
    });

    documentCount.textContent =
        `${matchingDocuments.length} ${matchingDocuments.length === 1 ? "document" : "documents"}`;

    if (matchingDocuments.length === 0) {
        const emptyState = document.createElement("p");
        emptyState.className = "empty-state";
        emptyState.textContent = "No documents match your search. Try another title or format.";
        documentList.append(emptyState);
        return;
    }

    const cards = document.createElement("div");
    cards.className = `document-cards ${documentView === "list" ? "document-cards-list" : ""}`;
    matchingDocuments.forEach((doc) => {
        const card = document.createElement("article");
        card.className = "document-card";
        card.style.setProperty("--language-color", LANGUAGE_COLORS[doc.language]);

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "document-open-button";
        openButton.addEventListener("click", () => openDocument(doc.id));

        const title = document.createElement("strong");
        title.className = "document-card-title";
        title.textContent = doc.title;
        openButton.append(title);

        const label = document.createElement("span");
        label.className = "language-label";
        label.textContent = doc.language;
        openButton.append(label);
        card.append(openButton);

        const actions = document.createElement("div");
        actions.className = "document-card-actions";

        const duplicateButton = document.createElement("button");
        duplicateButton.type = "button";
        duplicateButton.className = "card-action";
        duplicateButton.textContent = "Duplicate";
        duplicateButton.addEventListener("click", () => duplicateDocument(doc.id));

        const downloadButton = document.createElement("button");
        downloadButton.type = "button";
        downloadButton.className = "card-action";
        downloadButton.textContent = "Export";
        downloadButton.addEventListener("click", () => downloadDocument(doc));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "card-action card-action-danger";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteDocument(doc.id));

        actions.append(duplicateButton, downloadButton, deleteButton);
        card.append(actions);
        cards.append(card);
    });
    documentList.append(cards);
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
        window.setTimeout(() => startTour(), 700);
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
    if (activeDocument.language === "Custom Markup") {
        showStatus("Custom Markup documents can only be saved in this browser right now.");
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
        cloudSaveButton.disabled = !CLOUD_API_BASE_URL || activeDocument.language === "Custom Markup";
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
    if (doc.language === "Custom Markup") {
        doc.rulePackId = findCustomMarkupPack(doc.rulePackId)?.id || customMarkupPacks[0]?.id || "";
    }
    input.value = doc.content;
    menuView.hidden = true;
    editorView.hidden = false;
    editorControls.hidden = false;
    backButton.hidden = false;
    syncCustomMarkupPackSelect();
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
        content: "",
        rulePackId: customMarkupPacks[0]?.id || "",
        updatedAt: Date.now()
    };
    writeDocument(doc).then(() => {
        documents.unshift(doc);
        openDocument(doc.id);
    }).catch((error) => {
        console.error("Could not create document:", error);
        showStatus("The document could not be created. Check available browser storage.");
    });
}

async function duplicateDocument(id) {
    const source = documents.find((doc) => doc.id === id);
    if (!source) {
        showStatus("That document could not be found.");
        return;
    }

    const copy = {
        ...source,
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
        title: `${source.title} (copy)`.slice(0, 120),
        updatedAt: Date.now()
    };
    try {
        await writeDocument(copy);
        documents.unshift(copy);
        renderMenu();
        showStatus("Document duplicated.");
    } catch (error) {
        console.error("Could not duplicate document:", error);
        showStatus("The document could not be duplicated.");
    }
}

async function deleteDocument(id) {
    const source = documents.find((doc) => doc.id === id);
    if (!source || !window.confirm(`Delete "${source.title}"? This cannot be undone.`)) {
        return;
    }

    try {
        const transaction = database.transaction(DOCUMENT_STORE, "readwrite");
        const complete = transactionComplete(transaction);
        transaction.objectStore(DOCUMENT_STORE).delete(id);
        await complete;
        documents = documents.filter((doc) => doc.id !== id);
        renderMenu();
        showStatus("Document deleted.");
    } catch (error) {
        console.error("Could not delete document:", error);
        showStatus("The document could not be deleted.");
    }
}

function getDownloadExtension(language) {
    return {
        HTML: "html",
        Markdown: "md",
        "Dobbm Markup": "dml",
        Plain: "txt",
        "Custom Markup": "wdml"
    }[language] || "txt";
}

function downloadDocument(doc = documents.find((item) => item.id === activeDocumentId)) {
    if (!doc) {
        return;
    }
    const blob = new Blob([doc.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeTitle = (doc.title || DEFAULT_TITLE).replace(/[<>:"/\\|?*\x00-\x1F]/g, "-");
    link.href = url;
    link.download = `${safeTitle}.${getDownloadExtension(doc.language)}`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showStatus("Document downloaded.");
}

async function copyDocument() {
    const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
    if (!activeDocument) {
        return;
    }
    try {
        await navigator.clipboard.writeText(activeDocument.content);
        showStatus("Document copied to the clipboard.");
    } catch (error) {
        input.select();
        const copied = document.execCommand("copy");
        input.setSelectionRange(input.selectionStart, input.selectionStart);
        showStatus(copied ? "Document copied to the clipboard." : "The clipboard is unavailable.");
    }
}

function closeDocument() {
    activeDocumentId = null;
    editorView.hidden = true;
    menuView.hidden = false;
    editorControls.hidden = true;
    backButton.hidden = true;
    renderMenu();
}

function escapePreviewText(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

let previewRefreshId = 0;

function replacePreviewDocument(documentHTML) {
    if (previewRefreshId) {
        cancelAnimationFrame(previewRefreshId);
    }
    previewRefreshId = requestAnimationFrame(() => {
        result.srcdoc = documentHTML;
        previewRefreshId = 0;
    });
}

function setPreviewDocument(bodyHTML) {
    replacePreviewDocument(`<!doctype html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        html, body { min-height: 100%; }
        body {
            margin: 0;
            padding: 18px;
            color: #1f2933;
            font: 16px/1.55 Inter, "Segoe UI", Arial, sans-serif;
            background: #ffffff;
            overflow-wrap: anywhere;
        }
        img, table { max-width: 100%; }
        table { border-collapse: collapse; }
        pre { white-space: pre-wrap; }
    </style>
</head>
<body>${bodyHTML}</body>
</html>`);
}

export function fromPLAIN(t) {
    setPreviewDocument(`<pre>${escapePreviewText(t)}</pre>`);
}

export function fromMARKDOWN(t) {
    setPreviewDocument(markdownToHTML(t));
}

export function fromHTML(t) {
    if (/^\s*(<!doctype html|<html[\s>])/i.test(t)) {
        replacePreviewDocument(t);
    } else {
        setPreviewDocument(t);
    }
}

export function fromDOBBMML(t) {
    setPreviewDocument(dmlToHTML(t));
}

function fromCustomMarkup(text, packId) {
    const pack = findCustomMarkupPack(packId);
    if (!pack) {
        setPreviewDocument("<p>Select or create a custom markup rule pack in Syntax Studio.</p>");
        return;
    }
    setPreviewDocument(CUSTOM_MARKUP_PREVIEW_STYLES + renderCustomMarkup(text, pack.rules));
}

function update() {
    const val = input.value;
    const trimmedText = val.trim();
    const words = trimmedText ? trimmedText.split(/\s+/).length : 0;
    wordCount.textContent = `${words} ${words === 1 ? "word" : "words"}`;
    characterCount.textContent = `${val.length} ${val.length === 1 ? "character" : "characters"}`;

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
        case "Custom Markup":
            fromCustomMarkup(val, customMarkupPackSelect.value);
            break;
    }

    const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
    if (activeDocument) {
        activeDocument.content = val;
        activeDocument.language = lang.value;
        activeDocument.title = titleInput.value.trim() || DEFAULT_TITLE;
        activeDocument.updatedAt = Date.now();
        if (lang.value === "Custom Markup") {
            activeDocument.rulePackId = customMarkupPackSelect.value;
        }
        saveDocument(activeDocument);
    }
    cloudSaveButton.disabled = !CLOUD_API_BASE_URL || lang.value === "Custom Markup";
}

newDocumentButton.addEventListener("click", createDocument);
openSyntaxStudioButton.addEventListener("click", openSyntaxStudio);
closeSyntaxStudioButton.addEventListener("click", () => syntaxStudio.close());
documentSearch.addEventListener("input", renderMenu);
documentFilter.addEventListener("change", renderMenu);
documentSort.addEventListener("change", renderMenu);
documentViewGrid.addEventListener("click", () => {
    documentView = "grid";
    documentViewGrid.setAttribute("aria-pressed", "true");
    documentViewList.setAttribute("aria-pressed", "false");
    renderMenu();
});
documentViewList.addEventListener("click", () => {
    documentView = "list";
    documentViewGrid.setAttribute("aria-pressed", "false");
    documentViewList.setAttribute("aria-pressed", "true");
    renderMenu();
});
backButton.addEventListener("click", closeDocument);
input.addEventListener("input", update);
lang.addEventListener("change", () => {
    syncCustomMarkupPackSelect();
    update();
});
customMarkupPackSelect.addEventListener("change", update);
titleInput.addEventListener("input", update);
copyDocumentButton.addEventListener("click", copyDocument);
downloadDocumentButton.addEventListener("click", () => downloadDocument());
focusPreviewButton.addEventListener("click", () => {
    const focused = editorView.classList.toggle("preview-focused");
    focusPreviewButton.textContent = focused ? "Show editor" : "Focus preview";
    focusPreviewButton.setAttribute("aria-pressed", String(focused));
});
cloudSaveButton.addEventListener("click", saveActiveDocumentToCloud);
refreshCloudButton.addEventListener("click", refreshCloudDocuments);
refreshCloudButton.addEventListener("click", (event) => event.stopPropagation());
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

document.addEventListener("keydown", (event) => {
    if (!(event.ctrlKey || event.metaKey)) {
        if (event.key === "Escape" && editorView.classList.contains("preview-focused")) {
            editorView.classList.remove("preview-focused");
            focusPreviewButton.textContent = "Focus preview";
            focusPreviewButton.setAttribute("aria-pressed", "false");
        }
        return;
    }

    if (event.key.toLocaleLowerCase() === "n") {
        event.preventDefault();
        createDocument();
    } else if (event.key.toLocaleLowerCase() === "s") {
        event.preventDefault();
        const activeDocument = documents.find((doc) => doc.id === activeDocumentId);
        if (activeDocument) {
            saveDocument(activeDocument);
            showStatus("Document saved in this browser.");
        }
    } else if (event.key.toLocaleLowerCase() === "p" && !event.shiftKey) {
        event.preventDefault();
        window.print();
    } else if (event.key.toLocaleLowerCase() === "e") {
        event.preventDefault();
        downloadDocument();
    }
});

document.getElementById("new-syntax-pack").addEventListener("click", createSyntaxPack);
document.getElementById("delete-syntax-pack").addEventListener("click", deleteSyntaxPack);
document.getElementById("new-syntax-rule").addEventListener("click", addSyntaxRule);
document.getElementById("delete-syntax-rule").addEventListener("click", deleteSyntaxRule);
document.getElementById("save-syntax-pack").addEventListener("click", saveSyntaxPack);
document.getElementById("export-syntax-pack").addEventListener("click", exportSyntaxPack);
syntaxPackSelect.addEventListener("change", () => {
    keepStudioDraftInMemory();
    loadSyntaxPackIntoStudio(syntaxPackSelect.value);
});
importSyntaxPackInput.addEventListener("change", () => importSyntaxPack(importSyntaxPackInput.files[0]));
openCustomizeButton.addEventListener("click", openCustomizePanel);
closeCustomizeButton.addEventListener("click", () => customizePanel.close());
customizeTabs.forEach((tab) => tab.addEventListener("click", () => selectCustomizeTab(tab)));
editorFontSizeInput.addEventListener("input", () => {
    customization.editorFontSize = Number(editorFontSizeInput.value);
    applyCustomization();
});
editorFontSizeInput.addEventListener("change", saveCustomization);
editorSplitInput.addEventListener("input", () => {
    customization.editorSplit = Number(editorSplitInput.value);
    applyCustomization();
});
editorSplitInput.addEventListener("change", saveCustomization);
previewWidthSelect.addEventListener("change", () => {
    customization.previewWidth = previewWidthSelect.value;
    applyCustomization();
    saveCustomization();
});
document.getElementById("reset-customize").addEventListener("click", () => {
    customization = {
        ...DEFAULT_CUSTOMIZATION,
        customColors: { ...DEFAULT_CUSTOMIZATION.customColors }
    };
    applyCustomization();
    saveCustomization();
});
Object.keys(DEFAULT_CUSTOMIZATION.customColors).forEach((key) => {
    const colorInput = document.getElementById(`custom-color-${key}`);
    colorInput.addEventListener("input", () => {
        customization.customColors = {
            ...customization.customColors,
            [key]: colorInput.value
        };
        customization.theme = "custom";
        applyCustomization(false);
    });
    colorInput.addEventListener("change", saveCustomization);
});
customizePanel.addEventListener("click", (event) => {
    if (event.target === customizePanel) {
        customizePanel.close();
    }
});
[
    syntaxPackNameInput,
    syntaxRuleNameInput,
    syntaxRuleOpenInput,
    syntaxRuleCloseInput,
    syntaxRuleTemplateInput,
    syntaxPlaygroundInput
].forEach((control) => control.addEventListener("input", updateSyntaxPlayground));
syntaxStudio.addEventListener("click", (event) => {
    if (event.target === syntaxStudio) {
        syntaxStudio.close();
    }
});

let currentTourStep = 0;
let activeTourSteps = [];

function getTourSteps() {
    if (!editorView.hidden) {
        return [
            {
                target: "#document-title",
                title: "Name your document",
                description: "Give it a clear title. It saves automatically in this browser."
            },
            {
                target: "#language-select",
                title: "Choose a format",
                description: "Switch between HTML, Markdown, Dobbm Markup, plain text, and custom markup."
            },
            {
                target: ".editor-layout",
                title: "Write and preview",
                description: "Write on the left and see the rendered result update on the right."
            }
        ];
    }

    return [
        {
            target: "#new-document",
            title: "Start a document",
            description: "Create a new blank document and begin writing."
        },
        {
            target: "#document-search",
            title: "Find it quickly",
            description: "Search by title or filter the list by format."
        },
        {
            target: "#open-customize",
            title: "Make it yours",
            description: "Choose a theme or adjust the editor and preview."
        }
    ];
}

function positionTourStep() {
    const step = activeTourSteps[currentTourStep];
    if (!step) {
        return;
    }

    const target = document.querySelector(step.target);
    if (!target) {
        return;
    }

    target.scrollIntoView({ block: "center", behavior: "smooth" });
    const rect = target.getBoundingClientRect();
    const padding = 7;
    tourHighlight.style.left = `${Math.max(8, rect.left - padding)}px`;
    tourHighlight.style.top = `${Math.max(8, rect.top - padding)}px`;
    tourHighlight.style.width = `${rect.width + padding * 2}px`;
    tourHighlight.style.height = `${rect.height + padding * 2}px`;

    tourTitle.textContent = step.title;
    tourDescription.textContent = step.description;
    tourStepLabel.textContent = "Quick tour";
    tourProgress.textContent = `${currentTourStep + 1} / ${activeTourSteps.length}`;
    tourNext.textContent = currentTourStep === activeTourSteps.length - 1 ? "Done" : "Next";

    const tooltipWidth = tourTooltip.offsetWidth || 330;
    const tooltipHeight = tourTooltip.offsetHeight || 180;
    let left = rect.left;
    let top = rect.bottom + 18;

    if (top + tooltipHeight > window.innerHeight - 12) {
        top = rect.top - tooltipHeight - 18;
    }
    if (left + tooltipWidth > window.innerWidth - 12) {
        left = window.innerWidth - tooltipWidth - 12;
    }
    left = Math.max(12, left);
    top = Math.max(12, top);

    tourTooltip.style.left = `${left}px`;
    tourTooltip.style.top = `${top}px`;
}

function startTour(force = false) {
    if (!force) {
        try {
            if (localStorage.getItem(TOUR_SEEN_KEY) === "true") {
                return;
            }
        } catch (error) {
            console.error("Could not read the tour preference:", error);
        }
    }

    activeTourSteps = getTourSteps();
    currentTourStep = 0;
    appTour.hidden = false;
    positionTourStep();
}

function closeTour() {
    appTour.hidden = true;
    try {
        localStorage.setItem(TOUR_SEEN_KEY, "true");
    } catch (error) {
        console.error("Could not save the tour preference:", error);
    }
}

startTourButton.addEventListener("click", () => startTour(true));
tourSkip.addEventListener("click", closeTour);
tourNext.addEventListener("click", () => {
    if (currentTourStep === activeTourSteps.length - 1) {
        closeTour();
        return;
    }
    currentTourStep += 1;
    positionTourStep();
});
window.addEventListener("resize", () => {
    if (!appTour.hidden) {
        positionTourStep();
    }
});

window.wasmDone.then(() => {
    update();
});

newDocumentButton.disabled = true;
openSyntaxStudioButton.disabled = true;
openCustomizeButton.disabled = true;
async function initialize() {
    try {
        database = await openDatabase();
        documents = await loadDocuments();
        customization = await loadCustomization();
        renderThemeOptions();
        try {
            customMarkupPacks = await loadCustomMarkupPacks();
        } catch (error) {
            console.error("Could not load custom markup packs:", error);
            customMarkupPacks = [];
            showStatus("Custom markup packs could not be loaded. Create a new pack in Syntax Studio to replace them.");
        }
        storageReady = true;
        newDocumentButton.disabled = false;
        openSyntaxStudioButton.disabled = false;
        openCustomizeButton.disabled = false;
        renderMenu();
        renderSyntaxStudioPacks(customMarkupPacks[0]?.id);
        syncCustomMarkupPackSelect();
        updateCloudAuthUI();
        await refreshCloudDocuments();
    } catch (error) {
        console.error("Could not initialize document storage:", error);
        showStatus("Documents could not be loaded from browser storage. Check storage permissions and reload to try again.");
    }
}

initialize();
