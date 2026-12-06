const MAX_RULES = 30;
const MAX_FIELD_LENGTH = 2000;

function escapeHTML(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;"
    })[character]);
}

function parseAttributes(value) {
    const attributes = {};
    const pattern = /([a-zA-Z][\w-]*)="([^"]*)"/g;
    let match;
    while ((match = pattern.exec(value))) {
        attributes[match[1]] = match[2];
    }
    return attributes;
}

function findOpeningRule(line, rules) {
    const trimmed = line.trimStart();
    return rules.find((rule) =>
        trimmed.startsWith(rule.open) &&
        (trimmed.length === rule.open.length || /\s/.test(trimmed[rule.open.length]))
    );
}

function findClosingIndex(lines, openingIndex, rule, rules) {
    const closingMarkers = [rule.close];
    for (let index = openingIndex + 1; index < lines.length; index += 1) {
        const line = lines[index];
        if (line.trim() === closingMarkers[closingMarkers.length - 1]) {
            closingMarkers.pop();
            if (closingMarkers.length === 0) {
                return index;
            }
            continue;
        }

        const nestedRule = findOpeningRule(line, rules);
        if (nestedRule) {
            closingMarkers.push(nestedRule.close);
        }
    }
    return -1;
}

function renderLines(lines, rules, depth) {
    const output = [];
    let paragraph = [];

    const flushParagraph = () => {
        if (paragraph.length > 0) {
            output.push(`<p>${escapeHTML(paragraph.join("\n")).replace(/\n/g, "<br>")}</p>`);
            paragraph = [];
        }
    };

    for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index];
        if (line.trim() === "") {
            flushParagraph();
            continue;
        }

        const rule = depth < 8 ? findOpeningRule(line, rules) : null;
        if (!rule) {
            paragraph.push(line);
            continue;
        }

        const closingIndex = findClosingIndex(lines, index, rule, rules);
        if (closingIndex === -1) {
            paragraph.push(line);
            continue;
        }

        flushParagraph();
        const openingRemainder = line.trimStart().slice(rule.open.length);
        const attributes = parseAttributes(openingRemainder);
        const bodyLines = lines.slice(index + 1, closingIndex);
        const rawBody = bodyLines.join("\n");
        const values = {
            ...Object.fromEntries(
                Object.entries(attributes).map(([key, value]) => [key, escapeHTML(value)])
            ),
            body: renderLines(bodyLines, rules, depth + 1),
            text: escapeHTML(rawBody)
        };
        const rendered = rule.template.replace(/\{\{([a-zA-Z][\w-]*)\}\}/g, (_match, key) =>
            Object.prototype.hasOwnProperty.call(values, key) ? values[key] : ""
        );
        output.push(rendered);
        index = closingIndex;
    }

    flushParagraph();
    return output.join("\n");
}

export function renderCustomMarkup(source, rules) {
    const sortedRules = [...rules].sort((left, right) => right.open.length - left.open.length);
    return renderLines(source.split(/\r?\n/), sortedRules, 0);
}

export function validateRulePack(pack) {
    if (!pack || typeof pack !== "object" || Array.isArray(pack)) {
        throw new Error("A rule pack must be an object.");
    }
    if (typeof pack.name !== "string" || !pack.name.trim() || pack.name.length > 80) {
        throw new Error("Give the rule pack a name of 1–80 characters.");
    }
    if (typeof pack.id === "string" && pack.id.length > 120) {
        throw new Error("Rule pack IDs cannot be longer than 120 characters.");
    }
    if (!Array.isArray(pack.rules) || pack.rules.length > MAX_RULES) {
        throw new Error(`A rule pack can contain up to ${MAX_RULES} rules.`);
    }

    const opens = new Set();
    const ruleIds = new Set();
    for (const rule of pack.rules) {
        if (
            !rule ||
            typeof rule.name !== "string" ||
            !rule.name.trim() ||
            rule.name.length > 80 ||
            (typeof rule.id === "string" && rule.id.length > 120) ||
            typeof rule.open !== "string" ||
            !rule.open.trim() ||
            rule.open.length > 80 ||
            typeof rule.close !== "string" ||
            !rule.close.trim() ||
            rule.close.length > 80 ||
            typeof rule.template !== "string" ||
            !rule.template.trim() ||
            rule.template.length > MAX_FIELD_LENGTH
        ) {
            throw new Error("Each rule needs a name, opening marker, closing marker, and template.");
        }
        if (
            rule.open.includes("\n") ||
            rule.open.includes("\r") ||
            rule.close.includes("\n") ||
            rule.close.includes("\r") ||
            rule.open === rule.close
        ) {
            throw new Error(`Rule "${rule.name}" needs a one-line opening marker different from its closing marker.`);
        }
        if (opens.has(rule.open)) {
            throw new Error(`Opening marker "${rule.open}" is used by more than one rule.`);
        }
        if (typeof rule.id === "string" && rule.id && ruleIds.has(rule.id)) {
            throw new Error(`Rule ID "${rule.id}" is used more than once.`);
        }
        if (!rule.template.includes("{{body}}") && !rule.template.includes("{{text}}")) {
            throw new Error(`Rule "${rule.name}" must include {{body}} or {{text}} in its template.`);
        }
        opens.add(rule.open);
        if (typeof rule.id === "string" && rule.id) {
            ruleIds.add(rule.id);
        }
    }

    return {
        id: typeof pack.id === "string" && pack.id ? pack.id : createRulePackId(),
        name: pack.name.trim(),
        rules: pack.rules.map((rule) => ({
            id: typeof rule.id === "string" && rule.id ? rule.id : createRulePackId(),
            name: rule.name.trim(),
            open: rule.open,
            close: rule.close,
            template: rule.template
        }))
    };
}

function createRulePackId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function createStarterRulePack() {
    return {
        id: "starter-blocks",
        name: "Everyday blocks",
        rules: [
            {
                id: "starter-note",
                name: "Note",
                open: ":::note",
                close: ":::",
                template: '<aside class="wd-note"><strong>{{title}}</strong><div>{{body}}</div></aside>'
            },
            {
                id: "starter-warning",
                name: "Warning",
                open: ":::warning",
                close: ":::",
                template: '<aside class="wd-warning"><strong>{{title}}</strong><div>{{body}}</div></aside>'
            },
            {
                id: "starter-quote",
                name: "Quote",
                open: ":::quote",
                close: ":::",
                template: "<blockquote>{{body}}</blockquote>"
            }
        ]
    };
}
