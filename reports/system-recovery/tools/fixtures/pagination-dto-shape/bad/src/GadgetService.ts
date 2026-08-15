import type { GadgetListResponseJson, GadgetPagedResult, GadgetPagedWrapper } from "./GadgetModel";

export class GadgetService {
  constructor(private readonly api: { get: <T>(url: string) => Promise<T> }) {}

  async getAll(url: string) {
    const response = await this.api.get<GadgetListResponseJson>(url);
    return {
      items: response.items,
      totalCount: response.totalCount,
      page: response.page,
      pageSize: response.pageSize,
    };
  }

  async getFeatured(url: string): Promise<GadgetPagedResult> {
    return this.api.get<GadgetPagedResult>(url);
  }

  async getWrapped(url: string): Promise<GadgetPagedWrapper<GadgetJson>> {
    return this.api.get<GadgetPagedWrapper<GadgetJson>>(url);
  }
}
