/**
 * Handlebars Template Engine
 *
 * Configures Handlebars with custom helpers and loads templates
 * from the templates/ directory.
 */
import Handlebars from "handlebars";
/**
 * Load and compile a Handlebars template from the templates directory.
 * Results are cached for performance.
 */
export declare function loadTemplate(templatesDir: string, templatePath: string): HandlebarsTemplateDelegate;
/**
 * Render a template with the given context.
 */
export declare function renderTemplate(templatesDir: string, templatePath: string, context: Record<string, unknown>): string;
export { Handlebars };
//# sourceMappingURL=template-engine.d.ts.map