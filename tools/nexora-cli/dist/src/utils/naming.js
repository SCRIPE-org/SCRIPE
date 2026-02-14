/**
 * Naming Utilities
 *
 * Converts between naming conventions used in backend (PascalCase C#)
 * and frontend (camelCase, kebab-case TypeScript/Next.js).
 */
import pluralize from "pluralize";
/** "invoiceItem" → "InvoiceItem" */
export function toPascalCase(str) {
    return str
        .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
        .replace(/^(.)/, (_, c) => c.toUpperCase());
}
/** "InvoiceItem" → "invoiceItem" */
export function toCamelCase(str) {
    const pascal = toPascalCase(str);
    return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}
/** "InvoiceItem" → "invoice-item" */
export function toKebabCase(str) {
    return str
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
        .toLowerCase();
}
/** "InvoiceItem" → "invoice_item" */
export function toSnakeCase(str) {
    return str
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/([A-Z])([A-Z][a-z])/g, "$1_$2")
        .toLowerCase();
}
/** "Invoice" → "Invoices" */
export function toPlural(str) {
    return pluralize.plural(str);
}
/** "Invoices" → "Invoice" */
export function toSingular(str) {
    return pluralize.singular(str);
}
export function createNamingContext(entityName) {
    const name = toPascalCase(entityName);
    const namePlural = toPlural(name);
    const camelName = toCamelCase(name);
    const camelNamePlural = toCamelCase(namePlural);
    const kebabName = toKebabCase(name);
    const kebabNamePlural = toKebabCase(namePlural);
    const snakeName = toSnakeCase(name);
    const snakeNamePlural = toSnakeCase(namePlural);
    return {
        name,
        namePlural,
        camelName,
        camelNamePlural,
        kebabName,
        kebabNamePlural,
        snakeName,
        snakeNamePlural,
        upperSnakeName: snakeName.toUpperCase(),
    };
}
//# sourceMappingURL=naming.js.map