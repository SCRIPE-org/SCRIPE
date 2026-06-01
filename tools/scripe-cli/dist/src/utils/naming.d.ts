/**
 * Naming Utilities
 *
 * Converts between naming conventions used in backend (PascalCase C#)
 * and frontend (camelCase, kebab-case TypeScript/Next.js).
 */
/** "invoiceItem" → "InvoiceItem" */
export declare function toPascalCase(str: string): string;
/** "InvoiceItem" → "invoiceItem" */
export declare function toCamelCase(str: string): string;
/** "InvoiceItem" → "invoice-item" */
export declare function toKebabCase(str: string): string;
/** "InvoiceItem" → "invoice_item" */
export declare function toSnakeCase(str: string): string;
/** "Invoice" → "Invoices" */
export declare function toPlural(str: string): string;
/** "Invoices" → "Invoice" */
export declare function toSingular(str: string): string;
/**
 * Generate all naming variants for a given entity name.
 * Used as template context in Handlebars.
 */
export interface NamingContext {
    /** Original PascalCase: "Invoice" */
    name: string;
    /** Plural PascalCase: "Invoices" */
    namePlural: string;
    /** camelCase: "invoice" */
    camelName: string;
    /** Plural camelCase: "invoices" */
    camelNamePlural: string;
    /** kebab-case: "invoice" */
    kebabName: string;
    /** Plural kebab-case: "invoices" */
    kebabNamePlural: string;
    /** snake_case: "invoice" */
    snakeName: string;
    /** Plural snake_case: "invoices" */
    snakeNamePlural: string;
    /** UPPER_SNAKE_CASE: "INVOICE" */
    upperSnakeName: string;
}
export declare function createNamingContext(entityName: string): NamingContext;
//# sourceMappingURL=naming.d.ts.map