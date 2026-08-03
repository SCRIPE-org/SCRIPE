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
