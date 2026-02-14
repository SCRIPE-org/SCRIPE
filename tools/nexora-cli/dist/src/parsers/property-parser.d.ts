/**
 * Property Parser
 *
 * Parses the NEXORA property definition syntax into structured data
 * that can be used by both backend and frontend generators.
 *
 * Syntax: "Name:type:constraint1:constraint2, ..."
 *
 * Examples:
 *   Title:string:required:max(200)
 *   Amount:decimal:required:min(0)
 *   Status:enum(Draft|Sent|Paid|Overdue):required:default(Draft)
 *   ClientId:FK:Client:required
 *   Notes:string?:max(1000)
 *   Tags:string[]?
 */
export interface ParsedProperty {
    /** Property name as provided: "Title" */
    name: string;
    /** C# type: "string", "decimal", "DateTime", "Guid", "int", etc. */
    csharpType: string;
    /** Whether nullable in C#: "string?" */
    isNullable: boolean;
    /** Zod type string: "z.string()", "z.number()", etc. */
    zodType: string;
    /** TypeScript type: "string", "number", "Date", "boolean", etc. */
    tsType: string;
    /** Whether required (validation) */
    isRequired: boolean;
    /** Whether it's a foreign key */
    isForeignKey: boolean;
    /** FK target entity name (e.g., "Client") */
    fkEntity?: string;
    /** Whether it's an enum */
    isEnum: boolean;
    /** Enum values (e.g., ["Draft", "Sent", "Paid"]) */
    enumValues?: string[];
    /** Whether it's an array type */
    isArray: boolean;
    /** Validation constraints */
    constraints: PropertyConstraint[];
    /** Default value */
    defaultValue?: string;
    /** Form input type hint */
    formInputType: string;
}
export interface PropertyConstraint {
    type: "max" | "min" | "maxLength" | "minLength" | "range" | "regex" | "email" | "url";
    value?: number;
    min?: number;
    max?: number;
    pattern?: string;
}
/**
 * Parse a full properties string into structured property definitions.
 *
 * @param input - The properties string, e.g.,
 *   "Title:string:required:max(200), Amount:decimal:required:min(0)"
 */
export declare function parseProperties(input: string): ParsedProperty[];
//# sourceMappingURL=property-parser.d.ts.map