export function dmlToHTML(textoMarkdown) {
    if (typeof window.fromDML === "function") {
        return window.fromDML(textoMarkdown);
    }

    const escaped = String(textoMarkdown)
        .replace(/[&<>"']/g, (character) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#39;"
        })[character]);
    return `<pre>${escaped}</pre>`;
}

window.dmlToHTML = dmlToHTML;
