export interface GadgetJson {
  id: string;
  name: string;
}

/** BUG: declares `page`, but the backend's PagedResult<T> always sends `pageNumber`. */
export interface GadgetListResponseJson {
  items: GadgetJson[];
  totalCount: number;
  page: number;
  pageSize: number;
}

/** Same bug, but with a JSDoc comment between totalCount and page — regex must still catch it. */
export interface GadgetPagedResult {
  items: GadgetJson[];
  totalCount: number;
  /** Current page index (1-based) */
  page: number;
  pageSize: number;
}

/**
 * Same bug, but only ever called through a NESTED generic wire call
 * (`.get<GadgetPagedWrapper<GadgetJson>>(url)`), exactly like the real
 * `common.interface.ts` `PagedResult<T>` / `ConnectModels.ts`
 * `PagedResultModel<T>` defect the Stage 4 audit found — the wire-usage
 * regex must resolve the outer generic name through the nesting.
 */
export interface GadgetPagedWrapper<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}
