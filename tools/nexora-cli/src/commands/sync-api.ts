/**
 * sync-api Command (Stub)
 *
 * Will generate frontend proxy code from Swagger JSON.
 * TODO: Implement in Step 7.
 */

import { log } from "../utils/logger";

export async function syncApiCommand(
      url: string,
      options: Record<string, unknown>
): Promise<void> {
      log.header("NEXORA CLI — Sync API");
      log.warn("sync-api command is not yet implemented.");
      log.info(`Swagger URL: ${url}`);
      log.info("This command will be available in the next release.");
}
