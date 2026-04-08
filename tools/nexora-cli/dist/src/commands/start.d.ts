/**
 * nexora start — Start production servers
 *
 * nexora start frontend              → next start
 * nexora start frontend --published  → (same — Next.js uses .next/)
 * nexora start backend               → dotnet run --configuration Release
 * nexora start backend --published   → dotnet <Host>.dll from published output
 * nexora start all                   → both concurrently
 */
interface StartOptions {
    browser?: boolean;
    published?: boolean;
    port?: string;
}
export declare function startCommand(target: string, opts: StartOptions): Promise<void>;
export {};
//# sourceMappingURL=start.d.ts.map