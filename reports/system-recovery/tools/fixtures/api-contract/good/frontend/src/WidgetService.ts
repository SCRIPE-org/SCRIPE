import { WIDGET_ENDPOINTS } from "./widget.endpoints";

export class WidgetService {
  constructor(private api) {}

  list() {
    return this.api.get(WIDGET_ENDPOINTS.LIST);
  }

  getById(id: string) {
    return this.api.get(WIDGET_ENDPOINTS.BY_ID(id));
  }
}
