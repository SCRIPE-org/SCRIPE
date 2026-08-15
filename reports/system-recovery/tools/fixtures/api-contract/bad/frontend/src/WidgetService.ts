import { WIDGET_ENDPOINTS } from "./widget.endpoints";

export class WidgetService {
  constructor(private api) {}

  list() {
    return this.api.get(WIDGET_ENDPOINTS.LIST);
  }

  create(data: unknown) {
    // METHOD_MISMATCH: backend only serves GET at this path.
    return this.api.post(WIDGET_ENDPOINTS.CREATE, data);
  }

  getMissing() {
    // NO_BACKEND_ROUTE: no controller action serves this path at all.
    return this.api.get(WIDGET_ENDPOINTS.MISSING);
  }
}
