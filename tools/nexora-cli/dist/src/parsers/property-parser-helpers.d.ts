/**
 * property-parser-helpers.ts
 *
 * Private parsing utilities extracted from property-parser.ts.
 * Covers: FK parsing, enum parsing, colon splitting, constraint
 * parsing, default extraction, and Zod constraint application.
 */
import type { ParsedProperty, PropertyConstraint } from "./property-parser.js";
export declare function parseForeignKey(name: string, parts: string[], _modifiers: string[]): ParsedProperty;
export declare function parseEnum(name: string, valuesStr: string, modifiers: string[], isNullable: boolean): ParsedProperty;
/** Split "Name:type:constraint" by colons while respecting parentheses depth. */
export declare function splitPropertyParts(definition: string): string[];
export declare function parseConstraints(modifiers: string[]): PropertyConstraint[];
export declare function extractDefault(modifiers: string[]): string | undefined;
export declare function applyZodConstraints(zodType: string, constraints: PropertyConstraint[], baseType: string): string;
//# sourceMappingURL=property-parser-helpers.d.ts.map