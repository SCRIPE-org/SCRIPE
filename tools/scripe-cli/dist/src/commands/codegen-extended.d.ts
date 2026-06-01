/**
 * Extended code generation commands:
 * scripe new-dto / new-mapper / new-repository / new-service / new-seeder / new-test / new-controller / new-job / new-integration-test
 */
export declare function newDtoCommand(module: string, entity: string, opts: {
    properties?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function newMapperCommand(module: string, entity: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function newRepositoryCommand(module: string, entity: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function newServiceCommand(module: string, name: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function newSeederCommand(module: string, name: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function newTestCommand(module: string, entity: string, opts: {
    type?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function newControllerCommand(module: string, entity: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
export declare function newJobCommand(module: string, name: string, opts: {
    schedule?: string;
    dryRun?: boolean;
}): Promise<void>;
export declare function newIntegrationTestCommand(module: string, opts: {
    dryRun?: boolean;
}): Promise<void>;
//# sourceMappingURL=codegen-extended.d.ts.map