/**
 * Code generation commands:
 * scripe new-event / new-spec / new-validator / new-enum / new-middleware / new-hook / new-component / new-page
 */
export declare function newEventCommand(module: string, eventName: string, opts: {
    properties?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function newSpecCommand(module: string, entity: string, opts: {
    filter?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function newValidatorCommand(module: string, command: string, opts: {
    properties?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function newEnumCommand(module: string, enumName: string, valuesStr: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function newMiddlewareCommand(name: string, opts: {
    wire?: boolean;
    dryRun?: boolean;
}): Promise<void>;
export declare function newHookCommand(module: string, hookName: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function newComponentCommand(module: string, componentName: string, opts: {
    type?: "ui" | "view";
    dryRun?: boolean;
}): Promise<void>;
export declare function newPageCommand(route: string, opts: {
    permission?: string;
    dryRun?: boolean;
}): Promise<void>;
//# sourceMappingURL=codegen.d.ts.map