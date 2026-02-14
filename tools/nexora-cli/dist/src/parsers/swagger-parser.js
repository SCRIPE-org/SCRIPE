/**
 * Swagger/OpenAPI Parser
 *
 * Parses an OpenAPI 3.0 JSON document and extracts:
 * - Schemas → TypeScript interfaces
 * - Endpoints → Repository method stubs
 * - DTOs → Zod validation schemas
 */
/**
 * Parse a Swagger/OpenAPI JSON document.
 */
export function parseSwaggerJson(json) {
    const schemas = parseSchemas(json.components?.schemas ?? {}, json);
    const endpoints = parseEndpoints(json.paths ?? {}, json);
    const basePath = json.servers?.[0]?.url ?? "";
    return { schemas, endpoints, basePath };
}
function resolveRef(ref, doc) {
    // "#/components/schemas/MyType" → doc.components.schemas.MyType
    const parts = ref.replace("#/", "").split("/");
    let result = doc;
    for (const part of parts) {
        result = result?.[part];
    }
    return result ?? {};
}
function refToName(ref) {
    return ref.split("/").pop() ?? "unknown";
}
function schemaToTsType(schema, doc) {
    if (schema.$ref) {
        return refToName(schema.$ref);
    }
    if (schema.enum) {
        return schema.enum.map((e) => `"${e}"`).join(" | ");
    }
    switch (schema.type) {
        case "string":
            if (schema.format === "date-time")
                return "Date";
            if (schema.format === "uuid")
                return "string";
            return "string";
        case "integer":
        case "number":
            return "number";
        case "boolean":
            return "boolean";
        case "array":
            if (schema.items) {
                return `${schemaToTsType(schema.items, doc)}[]`;
            }
            return "unknown[]";
        case "object":
            if (schema.properties) {
                const props = Object.entries(schema.properties)
                    .map(([key, val]) => `  ${key}: ${schemaToTsType(val, doc)}`)
                    .join(";\n");
                return `{\n${props}\n}`;
            }
            return "Record<string, unknown>";
        default:
            return "unknown";
    }
}
function schemaToZodType(schema, doc) {
    if (schema.$ref) {
        const name = refToName(schema.$ref);
        return `${name}Schema`;
    }
    if (schema.enum) {
        return `z.enum([${schema.enum.map((e) => `"${e}"`).join(", ")}])`;
    }
    switch (schema.type) {
        case "string":
            if (schema.format === "date-time")
                return "z.coerce.date()";
            if (schema.format === "uuid")
                return "z.string().uuid()";
            if (schema.format === "email")
                return "z.string().email()";
            return "z.string()";
        case "integer":
            return "z.number().int()";
        case "number":
            return "z.number()";
        case "boolean":
            return "z.boolean()";
        case "array":
            if (schema.items) {
                return `z.array(${schemaToZodType(schema.items, doc)})`;
            }
            return "z.array(z.unknown())";
        default:
            return "z.unknown()";
    }
}
function parseSchemas(schemas, doc) {
    const result = [];
    for (const [name, schema] of Object.entries(schemas)) {
        // Skip generic wrapper types
        if (name.includes("PagedResult") || name.includes("Result`1"))
            continue;
        const resolvedSchema = schema.allOf
            ? mergeAllOf(schema.allOf, doc)
            : schema;
        const required = new Set(resolvedSchema.required ?? []);
        const properties = Object.entries(resolvedSchema.properties ?? {}).map(([propName, propSchema]) => ({
            name: propName,
            tsType: schemaToTsType(propSchema, doc),
            zodType: schemaToZodType(propSchema, doc),
            required: required.has(propName),
            description: propSchema.description,
        }));
        // Generate TypeScript interface
        const tsProps = properties
            .map((p) => `  ${p.name}${p.required ? "" : "?"}: ${p.tsType};`)
            .join("\n");
        const tsInterface = `export interface ${name} {\n${tsProps}\n}`;
        // Generate Zod schema
        const zodProps = properties
            .map((p) => {
            let zodLine = `  ${p.name}: ${p.zodType}`;
            if (!p.required)
                zodLine += ".optional()";
            return zodLine + ",";
        })
            .join("\n");
        const zodSchema = `export const ${name}Schema = z.object({\n${zodProps}\n});`;
        result.push({ name, tsInterface, zodSchema, properties });
    }
    return result;
}
function mergeAllOf(schemas, doc) {
    const merged = { type: "object", properties: {}, required: [] };
    for (const schema of schemas) {
        const resolved = schema.$ref ? resolveRef(schema.$ref, doc) : schema;
        if (resolved.properties) {
            merged.properties = { ...merged.properties, ...resolved.properties };
        }
        if (resolved.required) {
            merged.required = [...(merged.required ?? []), ...resolved.required];
        }
    }
    return merged;
}
function parseEndpoints(paths, doc) {
    const endpoints = [];
    for (const [path, methods] of Object.entries(paths)) {
        for (const [method, details] of Object.entries(methods)) {
            if (!["get", "post", "put", "delete", "patch"].includes(method))
                continue;
            const operation = details;
            const tag = operation.tags?.[0] ?? "General";
            // Parse parameters
            const params = (operation.parameters ?? []);
            const queryParams = params
                .filter((p) => p.in === "query")
                .map((p) => ({
                name: p.name,
                tsType: p.schema ? schemaToTsType(p.schema, doc) : "string",
                required: p.required ?? false,
            }));
            const pathParams = params
                .filter((p) => p.in === "path")
                .map((p) => ({
                name: p.name,
                tsType: p.schema ? schemaToTsType(p.schema, doc) : "string",
            }));
            // Parse request body
            let requestBodyType = null;
            if (operation.requestBody?.content?.["application/json"]?.schema) {
                const bodySchema = operation.requestBody.content["application/json"].schema;
                requestBodyType = bodySchema.$ref
                    ? refToName(bodySchema.$ref)
                    : schemaToTsType(bodySchema, doc);
            }
            // Parse response type from 200/201
            let responseType = null;
            const successResponse = operation.responses?.["200"] ?? operation.responses?.["201"];
            if (successResponse?.content?.["application/json"]?.schema) {
                const respSchema = successResponse.content["application/json"].schema;
                responseType = respSchema.$ref
                    ? refToName(respSchema.$ref)
                    : schemaToTsType(respSchema, doc);
            }
            // Build method signature
            const operationId = operation.operationId ??
                `${method}${path.replace(/\//g, "_").replace(/[{}]/g, "")}`;
            const sigParams = [];
            for (const pp of pathParams) {
                sigParams.push(`${pp.name}: ${pp.tsType}`);
            }
            if (requestBodyType) {
                sigParams.push(`data: ${requestBodyType}`);
            }
            if (queryParams.length > 0) {
                const queryObj = queryParams
                    .map((q) => `${q.name}${q.required ? "" : "?"}: ${q.tsType}`)
                    .join("; ");
                sigParams.push(`params: { ${queryObj} }`);
            }
            const returnType = responseType ? `Promise<${responseType}>` : "Promise<void>";
            const tsMethodSignature = `${operationId}(${sigParams.join(", ")}): ${returnType}`;
            endpoints.push({
                path,
                method,
                operationId,
                tag,
                summary: operation.summary ?? "",
                queryParams,
                pathParams,
                requestBodyType,
                responseType,
                tsMethodSignature,
            });
        }
    }
    return endpoints;
}
//# sourceMappingURL=swagger-parser.js.map