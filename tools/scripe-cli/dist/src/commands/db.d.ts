export declare function dbAddMigrationCommand(name: string, moduleNameRaw: string, providerOpt?: string): Promise<void>;
export declare function dbRemoveMigrationCommand(moduleNameRaw: string, providerOpt?: string): Promise<void>;
export declare function dbUpdateCommand(moduleNameRaw: string, providerOpt: string | undefined, migration?: string): Promise<void>;
export declare function dbUpdateAllCommand(providerOpt?: string): Promise<void>;
//# sourceMappingURL=db.d.ts.map