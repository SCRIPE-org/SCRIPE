/**
 * codegen-helpers.ts
 *
 * Shared private helpers for codegen.ts and codegen-extended.ts.
 */
export declare function ensureDir(filePath: string): void;
export interface SimpleProperty {
    name: string;
    type: string;
    required: boolean;
}
export interface ValidationProp {
    name: string;
    rules: string[];
    required?: boolean;
    maxLength?: number;
    min?: number;
}
export declare function parseSimpleProperties(propsStr?: string): SimpleProperty[];
export declare function parseValidationProps(propsStr?: string): ValidationProp[];
//# sourceMappingURL=codegen-helpers.d.ts.map