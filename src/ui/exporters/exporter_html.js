import * as vscode from "vscode";
import * as path from "path";
import { dashboardStyles } from "../dashboard/dashboard_styles.js";
import { MetricsGrid } from "../sections/metrics.js";
import { HealthList } from "../sections/healths.js";
import { IssuesList } from "../sections/issues.js";
import { PatternsSection } from "../sections/patterns.js";
import { TeamSection } from "../sections/teams.js";

export class HTMLExporter {
  async exportToHTML(dashboardData, context) {
    try {
      const uri = await vscode.window.showSaveDialog({
        filters: { "HTML Files": ["html"] },
        defaultUri: vscode.Uri.file(
          path.join(
            context.extensionPath,
            `code-report-${new Date().toISOString().split("T")[0]}.html`
          )
        ),
      });

      if (!uri) return;

      vscode.window.showInformationMessage("Generating HTML report...");

      const htmlContent = this._generateHTML(dashboardData);
      const encoder = new TextEncoder();
      const htmlData = encoder.encode(htmlContent);

      await vscode.workspace.fs.writeFile(uri, htmlData);

      vscode.window.showInformationMessage(
        "HTML report generated successfully."
      );
    } catch (error) {
      vscode.window.showErrorMessage(`Error generating HTML: ${error.message}`);
    }
  }

  _generateHTML(data) {
    const content = {
      metricsGrid: MetricsGrid.render(data),
      healthList: HealthList.render(data),
      systemicIssues: IssuesList.renderSystemicIssues(data),
      recommendations: IssuesList.renderRecommendations(data),
      patternsSection: PatternsSection.render(data),
      teamSection: TeamSection.render(data),
    };

    const chartScripts = this._generateChartScripts(data);

    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Report - Code Context AI</title>
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
        <style>
        ${dashboardStyles}
        
        .export-buttons {
            display: flex;
            gap: 10px;
            margin-top: 30px;
            justify-content: center;
        }

        .btn {
            padding: 12px 24px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 0.9em;
            font-weight: 600;
            transition: all 0.2s ease;
        }

        .btn-primary {
            background: linear-gradient(135deg, var(--primary), var(--secondary));
            color: white;
        }

        .btn-secondary {
            background: var(--accent-bg);
            color: var(--text-primary);
            border: 1px solid var(--border-color);
        }

        @media print {
            .export-buttons {
                display: none;
            }

            .charts-container {
                display: flex;
                flex-direction: row;
                justify-content: space-between;
                align-items: flex-start;
                gap: 20px;
                height: 300px;
                min-height: 300px;
                max-height: 300px;
            }
            
            .chart-wrapper {
                display: flex;
                flex-direction: column;
                height: 280px;
                width: 48%;
                min-height: 280px;
                max-height: 28px
                page-break-inside: avoid;
                padding: 15px;
                justify-content: flex-start;
                align-items: center;
            }
            
            .chartjs-container {
                display: flex;
                height: 200px;
                min-height: 200px;
                max-height: 200px;
                width: 100%;
                justify-content: center;
                align-items: center;
            }
            
                #healthChart {
                width: 200px;
                height: 200px;
                max-width: 200px;
                max-height: 200px;
                min-width: 200px;
                min-height: 200px;
            }

                #issuesChart {
                width: 100%;
                height: 200px;
                max-height: 200px;
                max-width: 100%;

            }
            
            .chart-title {
                text-align: center;
                margin-bottom: 15px;
                font-size: 1.1em;

            }
            
            .health-item:hover,
            .pattern-card:hover {
                transform: none;

            }
            
            @page {
                size: landscape;
                margin: 1cm;

            }
            
            body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                background: white;

            }

            .bento-grid-item {
                page-break-inside: avoid;
                break-inside: avoid;

            }
            
            .main-content {
                display: block;

            }
            
            .bento-grid,
            .bento-grid-equal {
                display: block;

            }

            .charts-section {
                text-align: center;

            }

            .section-header {
                justify-content: center;

            }
        }
        </style>
        </head>
        <body>


        <div class="dashboard">
        <div class="header">
        <div class="header-main">
        <h1>Code Context AI</h1>
        <div class="last-updated">Report generated: ${new Date().toLocaleString()}</div>
        </div>
        ${content.metricsGrid}
        </div>
        
        <div class="main-content">
        <div class="bento-grid">
        <div class="bento-grid-item health-section">
        <div class="section-header">
        <div class="section-title">Project Health</div>
        <div class="section-subtitle">${
        data.healthScores?.length || 0
        } projects analyzed</div>
        </div>

        <div class="health-container">
        <div class="health-grid">
        ${content.healthList}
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
        data.systemicIssues?.length || 0
        } critical</div>
        </div>

        <div class="issues-list">
        ${content.systemicIssues}
        </div>
        </div>
        </div>

        <div class="bento-grid-full">
        <div class="bento-grid-item patterns-section">
        <div class="section-header">
        <div class="section-title">Code Patterns</div>
        <div class="section-badge">${
        data.patterns?.length || 0
        } detected</div>
        </div>
        
        <div class="patterns-list">
        ${content.patternsSection}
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
        ${content.recommendations}
        </div>
        </div>
        </div>

        <div class="bento-grid-item team-section">
        <div class="section-header">
        <div class="section-title">Development Team</div>
        </div>
        <div class="team-list">
        ${content.teamSection}
        </div>
        </div>
        </div>

        <div class="export-buttons">
        <button class="btn btn-primary" onclick="printReport()">Print Report</button>
        <button class="btn btn-secondary" onclick="exportData()">Export Data</button>
        </div>
        </div>
        </div>

    <script>
        ${chartScripts}
        
        function printReport() {
            if (healthChart) {
                healthChart.resize();
                healthChart.update('none');
            }
            if (issuesChart) {
                issuesChart.resize();
                issuesChart.update('none');
            }
            
            setTimeout(() => {
                window.print();
            }, 200);
        }
        
        function exportData() {
            const data = ${JSON.stringify(this._simplifyData(data))};
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'dashboard-data.json';
            a.click();
            URL.revokeObjectURL(url);
        }
    </script>
    </body>
    </html>`;
  }

  _generateChartScripts(data) {
    const healthScores = data.healthScores || [];
    const systemicIssues = data.systemicIssues || [];

    const healthRanges = {
      excellent: healthScores.filter((h) => h.score >= 90).length,
      good: healthScores.filter((h) => h.score >= 75 && h.score < 90).length,
      fair: healthScores.filter((h) => h.score >= 60 && h.score < 75).length,
      poor: healthScores.filter((h) => h.score < 60).length,
    };

    const issuePriorities = {
      critical: systemicIssues.filter(
        (i) => i.priority === "critical" || i.priority === "CRITICAL"
      ).length,
      high: systemicIssues.filter(
        (i) => i.priority === "high" || i.priority === "HIGH"
      ).length,
      medium: systemicIssues.filter(
        (i) => i.priority === "medium" || i.priority === "MEDIUM"
      ).length,
      low: systemicIssues.filter(
        (i) => i.priority === "low" || i.priority === "LOW"
      ).length,
    };

    return `
        let healthChart, issuesChart;
        
        function initCharts() {
            const healthCtx = document.getElementById('healthChart').getContext('2d');
            healthChart = new Chart(healthCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Excellent (≥90%)', 'Good (75-89%)', 'Fair (60-74%)', 'Poor (<60%)'],
                    datasets: [{
                        data: [${healthRanges.excellent}, ${healthRanges.good}, ${healthRanges.fair}, ${healthRanges.poor}],
                        backgroundColor: ['#98C379', '#E5C07B', '#D19A66', '#F44747'],
                        borderWidth: 1,
                        borderColor: '#252526'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '45%',
                    plugins: {
                        legend: { 
                            display: true,
                            position: 'bottom',
                            labels: {
                                color: '#888',
                                font: { size: 12 },
                                padding: 20,
                                usePointStyle: true,
                                boxWidth: 10
                            }
                        }
                    }
                }
            });

            const issuesCtx = document.getElementById('issuesChart').getContext('2d');
            issuesChart = new Chart(issuesCtx, {
                type: 'bar',
                data: {
                    labels: ['Critical', 'High', 'Medium', 'Low'],
                    datasets: [{
                        data: [${issuePriorities.critical}, ${issuePriorities.high}, ${issuePriorities.medium}, ${issuePriorities.low}],
                        backgroundColor: ['#F44747', '#E5C07B', '#569CD6', '#4EC9B0'],
                        borderWidth: 0,
                        borderRadius: 4,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: { 
                                color: '#888', 
                                font: { size: 10 },
                                stepSize: 1
                            },
                            grid: { 
                                color: '#333'
                            }
                        },
                        x: {
                            ticks: { 
                                color: '#888', 
                                font: { size: 11 }
                            },
                            grid: { 
                                display: false
                            }
                        }
                    },
                    plugins: {
                        legend: { 
                            display: false
                        }
                    }
                }
            });
        }

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initCharts);
        } else {
            initCharts();
        }
    `;
  }

  _simplifyData(data) {
    return {
      summary: {
        totalProjects: data.projects?.length || 0,
        totalPatterns: data.patterns?.length || 0,
        criticalIssues: data.criticalIssuesCount || 0,
        averageHealth: data.healthScoreAverage || 0,
        generatedAt: new Date().toISOString(),
      },
      projects: data.healthScores?.map((h) => ({
        name: h.project?.name,
        score: h.score,
        type: h.project?.type,
      })),
      issues: data.systemicIssues?.map((i) => ({
        title: i.title,
        priority: i.priority,
        affectedProjects: i.affectedProjects,
        solution: i.solution,
      })),
      patterns: data.patterns?.slice(0, 10).map((p) => ({
        type: p.type,
        projects: this._getPatternProjects(p),
      })),
    };
  }

  _getPatternProjects(pattern) {
    if (pattern.projects) {
      return pattern.projects
        .map((p) => (typeof p === "object" ? p.project : p))
        .slice(0, 2);
    }
    if (pattern.affectedProjects) {
      return pattern.affectedProjects.slice(0, 2);
    }
    return ["Multiple projects"];
  }
}
