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

/** Base type mapping */
interface TypeMapping {
      csharpType: string;
      tsType: string;
      zodType: string;
      formInputType: string;
}

const TYPE_MAP: Record<string, TypeMapping> = {
      string: {
            csharpType: "string",
            tsType: "string",
            zodType: "z.string()",
            formInputType: "text",
      },
      int: {
            csharpType: "int",
            tsType: "number",
            zodType: "z.number().int()",
            formInputType: "number",
      },
      long: {
            csharpType: "long",
            tsType: "number",
            zodType: "z.number().int()",
            formInputType: "number",
      },
      decimal: {
            csharpType: "decimal",
            tsType: "number",
            zodType: "z.number()",
            formInputType: "number",
      },
      double: {
            csharpType: "double",
            tsType: "number",
            zodType: "z.number()",
            formInputType: "number",
      },
      float: {
            csharpType: "float",
            tsType: "number",
            zodType: "z.number()",
            formInputType: "number",
      },
      bool: {
            csharpType: "bool",
            tsType: "boolean",
            zodType: "z.boolean()",
            formInputType: "switch",
      },
      boolean: {
            csharpType: "bool",
            tsType: "boolean",
            zodType: "z.boolean()",
            formInputType: "switch",
      },
      datetime: {
            csharpType: "DateTime",
            tsType: "Date",
            zodType: "z.coerce.date()",
            formInputType: "date",
      },
      guid: {
            csharpType: "Guid",
            tsType: "string",
            zodType: "z.string().uuid()",
            formInputType: "text",
      },
};

/**
 * Parse a full properties string into structured property definitions.
 *
 * @param input - The properties string, e.g.,
 *   "Title:string:required:max(200), Amount:decimal:required:min(0)"
 */
export function parseProperties(input: string): ParsedProperty[] {
      const cleaned = input
            .replace(/\n/g, "")
            .replace(/\s+/g, " ")
            .trim();

      if (!cleaned) return [];

      return cleaned
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean)
            .map(parseOneProperty);
}

/**
 * Parse a single property definition.
 *
 * Format: Name:type[:constraint1][:constraint2]...
 */
function parseOneProperty(definition: string): ParsedProperty {
      const parts = splitPropertyParts(definition);

      if (parts.length < 2) {
            throw new Error(
                  `Invalid property definition: "${definition}". Expected at least Name:Type.`
            );
      }

      const name = parts[0];
      const rawType = parts[1];
      const modifiers = parts.slice(2);

      // Detect nullable (trailing ?)
      const isNullable = rawType.endsWith("?");
      const baseType = isNullable ? rawType.slice(0, -1) : rawType;

      // Detect array (trailing [])
      const isArray = baseType.endsWith("[]");
      const elementType = isArray ? baseType.slice(0, -2) : baseType;

      // Detect FK
      if (elementType.toUpperCase() === "FK") {
            return parseForeignKey(name, parts, modifiers);
      }

      // Detect enum
      const enumMatch = elementType.match(/^enum\(([^)]+)\)$/i);
      if (enumMatch) {
            return parseEnum(name, enumMatch[1], modifiers, isNullable);
      }

      // Regular type
      const typeLower = elementType.toLowerCase();
      const mapping = TYPE_MAP[typeLower];
      if (!mapping) {
            throw new Error(
                  `Unknown type "${elementType}" in property "${name}". ` +
                  `Supported: ${Object.keys(TYPE_MAP).join(", ")}, enum(...), FK:Entity`
            );
      }

      const constraints = parseConstraints(modifiers);
      const isRequired = modifiers.some((m) => m.toLowerCase() === "required");
      const defaultValue = extractDefault(modifiers);

      let csharpType = mapping.csharpType;
      let zodType = mapping.zodType;
      let tsType = mapping.tsType;

      if (isArray) {
            csharpType = `List<${csharpType}>`;
            zodType = `z.array(${zodType})`;
            tsType = `${tsType}[]`;
      }

      if (isNullable) {
            csharpType += "?";
            zodType += ".optional().nullable()";
      } else if (!isRequired) {
            zodType += ".optional()";
      }

      // Add Zod constraints
      zodType = applyZodConstraints(zodType, constraints, typeLower);

      return {
            name,
            csharpType,
            isNullable,
            zodType,
            tsType,
            isRequired,
            isForeignKey: false,
            isEnum: false,
            isArray,
            constraints,
            defaultValue,
            formInputType: isArray ? "tags" : mapping.formInputType,
      };
}

function parseForeignKey(
      name: string,
      parts: string[],
      modifiers: string[]
): ParsedProperty {
      // Format: ClientId:FK:Client:required
      const fkEntity = parts[2];
      if (!fkEntity) {
            throw new Error(
                  `FK property "${name}" requires target entity. Format: ${name}:FK:EntityName`
            );
      }
      const remainingModifiers = parts.slice(3);
      const isRequired = remainingModifiers.some(
            (m) => m.toLowerCase() === "required"
      );
      const constraints = parseConstraints(remainingModifiers);

      return {
            name,
            csharpType: isRequired ? "Guid" : "Guid?",
            isNullable: !isRequired,
            zodType: isRequired ? 'z.string().min(1)' : 'z.string().optional()',
            tsType: "string",
            isRequired,
            isForeignKey: true,
            fkEntity,
            isEnum: false,
            isArray: false,
            constraints,
            formInputType: "select",
      };
}

function parseEnum(
      name: string,
      valuesStr: string,
      modifiers: string[],
      isNullable: boolean
): ParsedProperty {
      const enumValues = valuesStr.split("|").map((v) => v.trim());
      const isRequired = modifiers.some((m) => m.toLowerCase() === "required");
      const defaultValue = extractDefault(modifiers);

      let zodType = `z.enum([${enumValues.map((v) => `"${v}"`).join(", ")}])`;
      if (isNullable || !isRequired) {
            zodType += ".optional()";
      }

      return {
            name,
            csharpType: `${name}Status`, // Convention: PropertyNameStatus
            isNullable,
            zodType,
            tsType: enumValues.map((v) => `"${v}"`).join(" | "),
            isRequired,
            isForeignKey: false,
            isEnum: true,
            enumValues,
            isArray: false,
            constraints: parseConstraints(modifiers),
            defaultValue: defaultValue ?? enumValues[0],
            formInputType: "select",
      };
}

/**
 * Split property definition by colons, respecting parentheses.
 * "Status:enum(Draft|Sent):required:default(Draft)" →
 *   ["Status", "enum(Draft|Sent)", "required", "default(Draft)"]
 */
function splitPropertyParts(definition: string): string[] {
      const parts: string[] = [];
      let current = "";
      let depth = 0;

      for (const char of definition) {
            if (char === "(") depth++;
            if (char === ")") depth--;
            if (char === ":" && depth === 0) {
                  parts.push(current.trim());
                  current = "";
            } else {
                  current += char;
            }
      }
      if (current.trim()) {
            parts.push(current.trim());
      }

      return parts;
}

function parseConstraints(modifiers: string[]): PropertyConstraint[] {
      const constraints: PropertyConstraint[] = [];

      for (const mod of modifiers) {
            const lower = mod.toLowerCase();

            const maxMatch = lower.match(/^max\((\d+)\)$/);
            if (maxMatch) {
                  constraints.push({ type: "max", value: parseInt(maxMatch[1]) });
                  continue;
            }

            const minMatch = lower.match(/^min\((\d+)\)$/);
            if (minMatch) {
                  constraints.push({ type: "min", value: parseInt(minMatch[1]) });
                  continue;
            }

            const maxLenMatch = lower.match(/^maxlength\((\d+)\)$/);
            if (maxLenMatch) {
                  constraints.push({ type: "maxLength", value: parseInt(maxLenMatch[1]) });
                  continue;
            }

            const minLenMatch = lower.match(/^minlength\((\d+)\)$/);
            if (minLenMatch) {
                  constraints.push({ type: "minLength", value: parseInt(minLenMatch[1]) });
                  continue;
            }

            if (lower === "email") {
                  constraints.push({ type: "email" });
                  continue;
            }

            if (lower === "url") {
                  constraints.push({ type: "url" });
                  continue;
            }
      }

      return constraints;
}

function extractDefault(modifiers: string[]): string | undefined {
      for (const mod of modifiers) {
            const match = mod.match(/^default\(([^)]+)\)$/i);
            if (match) return match[1];
      }
      return undefined;
}

function applyZodConstraints(
      zodType: string,
      constraints: PropertyConstraint[],
      baseType: string
): string {
      for (const c of constraints) {
            switch (c.type) {
                  case "max":
                        if (baseType === "string") {
                              zodType = zodType.replace("z.string()", `z.string().max(${c.value})`);
                        } else {
                              zodType = zodType.replace(/z\.number\(\)/, `z.number().max(${c.value})`);
                        }
                        break;
                  case "min":
                        if (baseType === "string") {
                              zodType = zodType.replace("z.string()", `z.string().min(${c.value})`);
                        } else {
                              zodType = zodType.replace(/z\.number\(\)/, `z.number().min(${c.value})`);
                        }
                        break;
                  case "email":
                        zodType = zodType.replace("z.string()", "z.string().email()");
                        break;
                  case "url":
                        zodType = zodType.replace("z.string()", "z.string().url()");
                        break;
            }
      }
      return zodType;
}
