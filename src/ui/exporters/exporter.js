import { HTMLExporter } from "./exporter_html.js";

export class Exporter {
  constructor() {
    this._htmlExporter = new HTMLExporter();
  }

  async exportToHTML(dashboardData, context) {
    return this._htmlExporter.exportToHTML(dashboardData, context);
  }
}
