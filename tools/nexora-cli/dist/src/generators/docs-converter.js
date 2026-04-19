/**
 * NEXORA Docs Converter Engine
 *
 * Invoked from NEXORA-Frontend/scripts/docs-sync.ts (which has access to frontend TS source).
 * This file exports types and utilities reused by the CLI command wrapper.
 */
export function computeHealthScore(page, t) {
    const suggestions = [];
    let score = 0;
    // +10: has description
    const desc = page.descriptionKey ? t(page.descriptionKey) : "";
    if (desc && desc !== page.descriptionKey) {
        score += 10;
    }
    else {
        suggestions.push("Add a page description (descriptionKey)");
    }
    // Count words across paragraph sections
    const words = page.sections
        .filter((s) => s.type === "paragraph")
        .map((s) => t(s.contentKey))
        .join(" ")
        .split(/\s+/).length;
    // +15: word count >= 200
    if (words >= 200) {
        score += 15;
    }
    else {
        suggestions.push("Expand content — aim for 200+ words");
    }
    // +15: has code examples
    if (page.sections.some((s) => s.type === "code" || s.type === "tabs")) {
        score += 15;
    }
    else {
        suggestions.push("Add code examples");
    }
    // +15: has diagrams
    if (page.sections.some((s) => s.type === "flowchart")) {
        score += 15;
    }
    else {
        suggestions.push("Add a flowchart diagram");
    }
    // +10: has tables
    if (page.sections.some((s) => s.type === "table" || s.type === "api-table")) {
        score += 10;
    }
    else {
        suggestions.push("Add a reference table");
    }
    // +10: has related pages
    if (page.relatedSlugs && page.relatedSlugs.length > 0) {
        score += 10;
    }
    else {
        suggestions.push("Add related page links (relatedSlugs)");
    }
    // +10: not stale
    if (page.lastUpdated) {
        const daysSince = Math.floor((Date.now() - new Date(page.lastUpdated).getTime()) / 86400000);
        if (daysSince <= 30) {
            score += 10;
        }
        else {
            suggestions.push(`Update lastUpdated (${daysSince} days old)`);
        }
    }
    // +10: 5+ sections
    if (page.sections.length >= 5) {
        score += 10;
    }
    else {
        suggestions.push("Add more sections for depth");
    }
    // +5: has info callouts
    if (page.sections.some((s) => s.type === "info")) {
        score += 5;
    }
    else {
        suggestions.push("Add tip/note/warning callouts");
    }
    const grade = score >= 80
        ? "Excellent"
        : score >= 60
            ? "Good"
            : score >= 40
                ? "Needs Work"
                : "Poor";
    return { slug: "", score, grade, suggestions };
}
export function gradeEmoji(grade) {
    switch (grade) {
        case "Excellent": return "🟢";
        case "Good": return "🟡";
        case "Needs Work": return "🟠";
        case "Poor": return "🔴";
        default: return "⚪";
    }
}
//# sourceMappingURL=docs-converter.js.map