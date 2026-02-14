/**
 * Swagger/OpenAPI Parser
 *
 * Parses an OpenAPI 3.0 JSON document and extracts:
 * - Schemas → TypeScript interfaces
 * - Endpoints → Repository method stubs
 * - DTOs → Zod validation schemas
 */
export interface SwaggerSchema {
    type?: string;
    format?: string;
    properties?: Record<string, SwaggerSchema>;
    required?: string[];
    items?: SwaggerSchema;
    enum?: string[];
    $ref?: string;
    allOf?: SwaggerSchema[];
    oneOf?: SwaggerSchema[];
    anyOf?: SwaggerSchema[];
    nullable?: boolean;
    description?: string;
}
export interface SwaggerParameter {
    name: string;
    in: "query" | "path" | "header" | "cookie";
    required?: boolean;
    schema?: SwaggerSchema;
    description?: string;
}
export interface SwaggerRequestBody {
    content?: Record<string, {
        schema?: SwaggerSchema;
    }>;
    required?: boolean;
}
export interface SwaggerResponse {
    description?: string;
    content?: Record<string, {
        schema?: SwaggerSchema;
    }>;
}
export interface SwaggerEndpoint {
    path: string;
    method: "get" | "post" | "put" | "delete" | "patch";
    operationId?: string;
    tags?: string[];
    summary?: string;
    parameters?: SwaggerParameter[];
    requestBody?: SwaggerRequestBody;
    responses?: Record<string, SwaggerResponse>;
}
export interface ParsedSchema {
    name: string;
    tsInterface: string;
    zodSchema: string;
    properties: Array<{
        name: string;
        tsType: string;
        zodType: string;
        required: boolean;
        description?: string;
    }>;
}
export interface ParsedEndpoint {
    path: string;
    method: string;
    operationId: string;
    tag: string;
    summary: string;
    queryParams: Array<{
        name: string;
        tsType: string;
        required: boolean;
    }>;
    pathParams: Array<{
        name: string;
        tsType: string;
    }>;
    requestBodyType: string | null;
    responseType: string | null;
    tsMethodSignature: string;
}
export interface SwaggerParseResult {
    schemas: ParsedSchema[];
    endpoints: ParsedEndpoint[];
    basePath: string;
}
/**
 * Parse a Swagger/OpenAPI JSON document.
 */
export declare function parseSwaggerJson(json: any): SwaggerParseResult;
//# sourceMappingURL=swagger-parser.d.ts.map