/**
 * scripe start Start production servers
 *
 * scripe start frontend next start
 * scripe start frontend --published (same Next.js uses .next/)
 * scripe start backend dotnet run --configuration Release
 * scripe start backend --published dotnet <Host>.dll from published output
 * scripe start all both concurrently
 */
interface StartOptions {
    browser?: boolean;
    published?: boolean;
    port?: string;
}
export declare function startCommand(target: string, opts: StartOptions): Promise<void>;
export {};
//# sourceMappingURL=start.d.ts.map