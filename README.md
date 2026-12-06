# WriteDown

**A writing workspace with live previews.**

Write in HTML, Markdown, Dobbm Markup, plain text, or create your own syntax.

[![Live site](https://img.shields.io/badge/site-live-brightgreen)](https://dobbm-studios.github.io/WriteDown/)

## What you can do

- Write and preview side by side.
- Save documents automatically in your browser.
- Pick from twelve themes or create your own palette; adjust editor and preview settings.
- Create custom block syntax with **Syntax Studio**. Start with packs for everyday blocks, study notes, meetings, storytelling, and article layouts.
- Import and export custom rule packs.
- Optionally save documents to the cloud.

## Syntax Studio

Create a rule with an opening marker, closing marker, and HTML template. Test it in the live playground, then use its rule pack in any Custom Markup document.

The built-in **Everyday blocks** pack includes notes, warnings, and quotes:

```text
:::note title="Quick reminder"
This is the note body.
:::
```

Templates can use `{{title}}`, `{{body}}`, and `{{text}}`. Blocks can nest; quoted attributes on the opening marker are available as template values. Packs are saved in your browser and can be shared as `.writedown.json` files.

## Run locally

Install [Go](https://go.dev/dl/) and [Python](https://www.python.org/), then run these commands from the project folder:

```powershell
python build.py
python -m http.server 5500
```

Open [http://localhost:5500/web/](http://localhost:5500/web/). Use a local web server rather than opening the HTML file directly.

## License

No license has been specified for this repository.
