import { dashboardStyles } from "./dashboard_styles.js";

export const dashboardTemplate = (analysisData, content) => `
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Code Context AI</title>
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <style>${dashboardStyles}</style>
        </head>

        <body>
        <div class="dashboard">

        <div class="header">

        <div class="header-main">
        <h1>Code Context AI</h1>
        <div class="last-updated">Last analysis: ${new Date().toLocaleString()}</div>
        </div>
        ${content.metricsGrid || ""}
        </div>
        
        <div class="main-content">
        <div class="bento-grid">
        <div class="bento-grid-item health-section">
        <div class="section-header">
        <div class="section-title">Project Health</div>
        <div class="section-subtitle">${
        analysisData.healthScores?.length || 0
        } projects analyzed</div>
        </div>
        <div class="health-container">
        <div class="health-grid">
        ${content.healthList || ""}
        </div>
        </div>
        </div>
                
        <div class="bento-grid-item charts-section">
        <div class="section-header">
        <div class="section-title">Project Overview</div>
        </div>

        <div class="charts-container">
        <div class="chart-wrapper">
        <div class="chart-title">Health Distribution</div>
        <div class="chartjs-container">
        <canvas id="healthChart"></canvas>
        </div>
        </div>

        <div class="chart-wrapper">
        <div class="chart-title">Issues by Priority</div>
        <div class="chartjs-container">
        <canvas id="issuesChart"></canvas>
        </div>
        </div>
        </div>
        </div>
        </div>

        <div class="bento-grid-full">
        <div class="bento-grid-item issues-section">
        <div class="section-header">
        <div class="section-title">Critical Issues</div>
        <div class="section-badge critical">${
        analysisData.systemicIssues?.length || 0
        } critical</div>
        </div>

        <div class="issues-list">
        ${content.systemicIssues || ""}
        </div>
        </div>
        </div>

        <div class="bento-grid-full">
        <div class="bento-grid-item patterns-section">
        <div class="section-header">
        <div class="section-title">Code Patterns</div>
        <div class="section-badge">${
        analysisData.patterns?.length || 0
        } detected</div>
        </div>

        <div class="patterns-list">
        ${content.patternsSection || ""}
        </div>
        </div>
        </div>

        <div class="bento-grid-equal">
        <div class="bento-grid-item actions-section">
        <div class="section-header">
        <div class="section-title">Priority Actions</div>
        </div>
        <div class="actions-container">
        <div class="actions-list">
            ${content.recommendations || ""}
        </div>
        </div>
        </div>

        <div class="bento-grid-item team-section">
        <div class="section-header">
        <div class="section-title">Development Team</div>
        </div>
        <div class="team-list">
        ${content.teamSection || ""}
        </div>
        </div>
        </div>

        <div class="bento-grid-single">
        <div class="bento-grid-item export-section">
        <div class="section-header">
        <div class="section-title">Export Report</div>
        </div>
        
        <div class="export-actions">
        <button class="export-btn primary" onclick="exportToHTML()">
            Generate HTML Report
        </button>
        </div>
        </div>
        </div>
        </div>
        </div>

        <script>
        const vscode = acquireVsCodeApi();

        function exportToHTML() {
        vscode.postMessage({ command: 'exportHTML' });
        }

        document.addEventListener('DOMContentLoaded', function() {
        ${content.chartScripts || ""}
        });
        </script>
        </body>
        </html>`;
