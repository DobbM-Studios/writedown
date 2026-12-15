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
        rendered = rendered.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
            '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        return rendered;
    };

    const lines = String(textoMarkdown).replace(/\r\n?/g, "\n").split("\n");
    const output = [];
    let paragraph = [];
    let listItems = [];

    const flushList = () => {
        if (listItems.length) {
            output.push(`<ul>${listItems.map((item) => `<li>${inline(item)}</li>`).join("")}</ul>`);
            listItems = [];
        }
    };

    const flushParagraph = () => {
        if (paragraph.length) {
            output.push(`<p>${paragraph.map(inline).join("<br>")}</p>`);
            paragraph = [];
        }
    };

    lines.forEach((line) => {
        if (!line.trim()) {
            flushParagraph();
            flushList();
            return;
        }

        const heading = line.match(/^(#{1,6})\s+(.+)$/);
        if (heading) {
            flushParagraph();
            flushList();
            const level = heading[1].length;
            output.push(`<h${level}>${inline(heading[2])}</h${level}>`);
            return;
        }

        if (/^([-*_])\1\1+$/.test(line.trim())) {
            flushParagraph();
            flushList();
            output.push("<hr>");
            return;
        }

        const blockquote = line.match(/^>\s?(.+)$/);
        if (blockquote) {
            flushParagraph();
            flushList();
            output.push(`<blockquote>${inline(blockquote[1])}</blockquote>`);
            return;
        }

        const listItem = line.match(/^[-*]\s+(.+)$/);
        if (listItem) {
            flushParagraph();
            listItems.push(listItem[1]);
            return;
        }

        flushList();
        paragraph.push(line);
    });
    flushList();
    flushParagraph();
    return output.join("\n");
}

window.markdownToHTML = markdownToHTML;
