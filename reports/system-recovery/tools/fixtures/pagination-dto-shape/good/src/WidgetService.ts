import type {
  WidgetListResponseJson,
  WidgetPagedResult,
  WidgetListResult,
  WidgetPagedWrapper,
  WidgetJson,
} from "./WidgetModel";

export class WidgetService {
  constructor(private readonly api: { get: <T>(url: string) => Promise<T> }) {}

  async getAll(url: string): Promise<WidgetListResult> {
    const response = await this.api.get<WidgetListResponseJson>(url);
    return {
      items: response.items,
      totalCount: response.totalCount,
      page: response.pageNumber,
      pageSize: response.pageSize,
    };
  }

  async getFeatured(url: string): Promise<WidgetPagedResult> {
    return this.api.get<WidgetPagedResult>(url);
  }

  async getWrapped(url: string): Promise<WidgetPagedWrapper<WidgetJson>> {
    return this.api.get<WidgetPagedWrapper<WidgetJson>>(url);
  }
}
