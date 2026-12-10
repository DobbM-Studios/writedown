export function markdownToHTML(textoMarkdown) {
    if (typeof window.fromMD === "function") {
        return window.fromMD(textoMarkdown);
    }

    const escapeHTML = (value) => value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);

    const inline = (value) => {
        let rendered = escapeHTML(value);
        rendered = rendered.replace(/`([^`]+)`/g, "<code>$1</code>");
        rendered = rendered.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        rendered = rendered.replace(/__([^_]+)__/g, "<strong>$1</strong>");
        rendered = rendered.replace(/\*([^*]+)\*/g, "<em>$1</em>");
        rendered = rendered.replace(/_([^_]+)_/g, "<em>$1</em>");
        return rendered;
    };

    const lines = String(textoMarkdown).replace(/\r\n?/g, "\n").split("\n");
    const output = [];
    let paragraph = [];

    const flushParagraph = () => {
        if (paragraph.length) {
            output.push(`<p>${paragraph.map(inline).join("<br>")}</p>`);
            paragraph = [];
        }
    };

    lines.forEach((line) => {
        if (!line.trim()) {
            flushParagraph();
            return;
        }

        const heading = line.match(/^(#{1,6})\s+(.+)$/);
        if (heading) {
            flushParagraph();
            const level = heading[1].length;
            output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
            return;
        }

        paragraph.push(line);
    });
    flushParagraph();
    return output.join("\n");
}

window.markdownToHTML = markdownToHTML;
