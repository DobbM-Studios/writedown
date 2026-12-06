# ✦ WriteDown

**A tiny writing workspace with instant previews.**

Write in HTML, Markdown, Dobbm Markup, or plain text — and watch it render beside your work.

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen?logo=github)](https://dobbm-studios.github.io/WriteDown/)
[![Go](https://img.shields.io/badge/Go-WebAssembly-00ADD8?logo=go&logoColor=white)](./src/main.go)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-F7DF1E?logo=javascript&logoColor=black)](./web/src/transformer.js)
[![License](https://img.shields.io/badge/license-not%20specified-lightgrey)](#license)

---

## Why WriteDown?

- **Write and preview side by side** — edit in a clean monospace panel and see the result live.
- **Four formats, one workspace** — HTML, Markdown, Dobbm Markup, and plain text.
- **Documents stay in your browser** — saved automatically with IndexedDB.
- **Continue without losing old work** — documents from the previous localStorage format are migrated automatically.
- **Optional cloud documents** — create an account and save selected documents to the connected cloud service.
- **Fast, dependency-free frontend** — plain HTML, CSS, JavaScript, and Go compiled to WebAssembly.

## Supported formats

| Format | What it does |
| --- | --- |
| **HTML** | Writes raw HTML directly into the live preview |
| **Markdown** | Transforms Markdown through the Go WebAssembly renderer |
| **Dobbm Markup** | Uses WriteDown's custom Dobbm Markup Go renderer |
| **Plain text** | Keeps content as plain text |

Languages are grouped in the document menu and assigned distinct colors, making it easy to find the kind of writing you need.

## How it works

```text
Editor input
    │
    ├── HTML ───────────────► Live iframe
    ├── Markdown ─► Go/WASM ─► Live iframe
    └── Dobbm Markup ───────► Live iframe

Documents ──► IndexedDB
                   │
                   └── Optional explicit save ──► Cloud account
```

The Markdown and Dobbm Markup renderers are implemented in Go and compiled into `main.wasm`. JavaScript loads the WASM module, exposes the render functions, and updates the preview as you type.

## Run locally

WriteDown needs HTTP for WebAssembly and module loading — do not open `web/index.html` with `file://`.

### 1. Build the WebAssembly module

Install [Go](https://go.dev/dl/) and [Python](https://www.python.org/), then run:

```powershell
python build.py
```

This:

- builds `src/main.go` as `main.wasm`
- copies the matching `wasm_exec.js` runtime into `wasm/`

### 2. Start a local server

From the repository root:

```powershell
python -m http.server 5500
```

Visit:

```text
http://localhost:5500/web/
```

You can also use VS Code Live Server. Live Server works on `localhost` or `127.0.0.1`; do not open the app directly from disk.

## Cloud documents

When cloud storage is configured, WriteDown can:

- create or log in to a cloud account
- list cloud documents
- open an existing cloud document
- explicitly save local documents to the cloud
- show the account's document quota

The configured Worker API is declared in `web/index.html` through `writedown-api`. Cloud sessions are short-lived browser-tab session tokens; local documents continue to live in IndexedDB.

> Cloud storage is not a replacement for local browser storage. If browser data is cleared, local documents may be lost unless they were saved to the cloud.

## Project map

```text
.
├── web/
│   ├── index.html          # App shell and cloud configuration
│   ├── styles.css          # Workspace and document UI
│   └── src/
│       ├── transformer.js  # App, editor, IndexedDB, and cloud logic
│       └── langs/          # JavaScript WASM renderer adapters
├── src/
│   ├── main.go             # WASM entry point
│   ├── markdown/           # Markdown renderer
│   └── dobbm-markup/       # Dobbm Markup renderer
├── build.py                # Builds main.wasm and copies wasm_exec.js
└── .github/workflows/
    └── deploy.yaml         # Builds and deploys to GitHub Pages
```

## Development notes

- Go `main.wasm` is generated locally and ignored by Git; CI rebuilds it before Pages deployment.
- Changes to the Go renderers require rebuilding `main.wasm`.
- The frontend uses browser APIs directly and has no npm install step.
- The private Cloudflare Worker backend is not included in this repository.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a focused branch.
3. Build and test WriteDown locally.
4. Open a pull request describing the user-facing change.

## License

No license has been specified for this repository.
