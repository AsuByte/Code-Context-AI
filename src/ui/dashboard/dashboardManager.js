import * as vscode from "vscode";
import { Exporter } from "../exporters/exporter.js";
import { dashboardTemplate } from "./dashboard_structure.js";
import { MetricsGrid } from "../sections/metrics.js";
import { HealthList } from "../sections/healths.js";
import { IssuesList } from "../sections/issues.js";
import { PatternsSection } from "../sections/patterns.js";
import { TeamSection } from "../sections/teams.js";
import { ChartRenderer } from "../sections/charts.js";

export class DashboardManager {
  constructor(context) {
    this._context = context;
    this._currentPanel = null;
    this._exporter = new Exporter();
    this._currentData = null;
  }

  showDashboard(analysisData = null) {
    const dataToShow = analysisData || this._currentData;

    if (!dataToShow) {
      vscode.window.showWarningMessage(
        "No analysis data available. Run a scan first."
      );
      return;
    }

    this._currentData = dataToShow;

    if (this._currentPanel) {
      this._currentPanel.reveal(vscode.ViewColumn.One);
      this._updateDashboard(dataToShow);
      return;
    }

    this._currentPanel = vscode.window.createWebviewPanel(
      "codeContextDashboard",
      "Code Context AI",
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
      }
    );

    this._updateDashboard(dataToShow);

    this._currentPanel.onDidDispose(
      () => {
        this._currentPanel = null;
      },
      null,
      this._context.subscriptions
    );

    this._currentPanel.webview.onDidReceiveMessage(
      async (message) => {
        if (message.command === "exportHTML") {
          await this._exporter.exportToHTML(this._currentData, this._context);
        }
      },
      undefined,
      this._context.subscriptions
    );
  }

  _updateDashboard(analysisData) {
    if (this._currentPanel && analysisData) {
      this._currentPanel.webview.html = this._getDashboardHtml(analysisData);
    }
  }

  _getDashboardHtml(analysisData) {
    const content = {
      metricsGrid: MetricsGrid.render(analysisData),
      healthList: HealthList.render(analysisData),
      systemicIssues: IssuesList.renderSystemicIssues(analysisData),
      recommendations: IssuesList.renderRecommendations(analysisData),
      patternsSection: PatternsSection.render(analysisData),
      teamSection: TeamSection.render(analysisData),
      chartScripts: ChartRenderer.renderScripts(analysisData),
    };

    return dashboardTemplate(analysisData, content);
  }

  hasAnalysisData() {
    return this._currentData !== null;
  }
}
