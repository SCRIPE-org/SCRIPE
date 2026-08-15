export interface WidgetJson {
  id: string;
  name: string;
}

/** Correctly-named wire shape — matches backend PagedResult<T>. */
export interface WidgetListResponseJson {
  items: WidgetJson[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

/** Same adjacency, but with a JSDoc comment between totalCount and pageNumber. */
export interface WidgetPagedResult {
  items: WidgetJson[];
  totalCount: number;
  /** Current page index (1-based) */
  pageNumber: number;
  pageSize: number;
}

/**
 * Internal/output contract (never passed to api.<verb><T>) — legitimately uses
 * `page` as ITS OWN field name and must never be flagged, no matter what it's
 * named or how it's shaped, because it is not a wire type.
 */
export interface WidgetListResult {
  items: WidgetJson[];
  totalCount: number;
  page: number;
  pageSize: number;
}

/**
 * Correctly-named generic wrapper, called through a NESTED generic wire call
 * (`.get<WidgetPagedWrapper<WidgetJson>>(url)`) — proves the wire-usage regex
 * resolving the outer name through nesting doesn't itself cause false
 * positives on a type that is actually named correctly.
 */
export interface WidgetPagedWrapper<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}
