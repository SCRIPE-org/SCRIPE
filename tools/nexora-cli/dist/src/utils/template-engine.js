/**
 * Handlebars Template Engine
 *
 * Configures Handlebars with custom helpers and loads templates
 * from the templates/ directory.
 */
import Handlebars from "handlebars";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
// Register custom helpers
Handlebars.registerHelper("eq", (a, b) => a === b);
Handlebars.registerHelper("neq", (a, b) => a !== b);
Handlebars.registerHelper("or", (...args) => {
    // Last arg is the Handlebars options object
    return args.slice(0, -1).some(Boolean);
});
Handlebars.registerHelper("and", (...args) => {
    return args.slice(0, -1).every(Boolean);
});
/** Join array items with separator */
Handlebars.registerHelper("join", (arr, sep) => {
    if (!Array.isArray(arr))
        return "";
    return arr.join(typeof sep === "string" ? sep : ", ");
});
/** Indent each line of a block */
Handlebars.registerHelper("indent", function (count, options) {
    const indent = " ".repeat(count);
    const content = options.fn(this);
    return content
        .split("\n")
        .map((line) => (line.trim() ? indent + line : line))
        .join("\n");
});
/** Lowercase first letter */
Handlebars.registerHelper("lowerFirst", (str) => {
    if (!str)
        return "";
    return str.charAt(0).toLowerCase() + str.slice(1);
});
/** Uppercase first letter */
Handlebars.registerHelper("upperFirst", (str) => {
    if (!str)
        return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
});
/** For loop (1..n) */
Handlebars.registerHelper("times", function (n, options) {
    let result = "";
    const ctx = (typeof this === "object" && this !== null ? this : {});
    for (let i = 0; i < n; i++) {
        result += options.fn({ ...ctx, index: i, first: i === 0, last: i === n - 1 });
    }
    return result;
});
/** Check if value is in array */
Handlebars.registerHelper("includes", (arr, value) => {
    if (!Array.isArray(arr))
        return false;
    return arr.includes(value);
});
/** Template cache */
const templateCache = new Map();
/**
 * Load and compile a Handlebars template from the templates directory.
 * Results are cached for performance.
 */
export function loadTemplate(templatesDir, templatePath) {
    const fullPath = join(templatesDir, templatePath);
    const cacheKey = fullPath;
    if (templateCache.has(cacheKey)) {
        return templateCache.get(cacheKey);
    }
    if (!existsSync(fullPath)) {
        throw new Error(`Template not found: ${fullPath}`);
    }
    const source = readFileSync(fullPath, "utf-8");
    const compiled = Handlebars.compile(source, { noEscape: true });
    templateCache.set(cacheKey, compiled);
    return compiled;
}
/**
 * Render a template with the given context.
 */
export function renderTemplate(templatesDir, templatePath, context) {
    const template = loadTemplate(templatesDir, templatePath);
    return template(context);
}
export { Handlebars };
//# sourceMappingURL=template-engine.js.map