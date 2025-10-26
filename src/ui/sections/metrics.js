export class MetricsGrid {
  static render(data) {
    const totalProjects = data.projects?.length || 0;
    const totalPatterns = data.patterns?.length || 0;
    const criticalIssues = data.criticalIssuesCount || 0;
    const avgHealth = data.healthScoreAverage || 0;

    const getCardStyle = (value, thresholds = { warning: 1, critical: 1 }) => {
      if (value >= thresholds.critical) return "critical";
      if (value >= thresholds.warning) return "warning";
      return "success";
    };

    return `
        <div class="metrics-grid">
            <div class="metric-card">
                <div class="metric-number">${totalProjects}</div>
                <div class="metric-label">Projects Analyzed</div>
                <div class="metric-trend trend-up">+${totalProjects} total</div>
            </div>
            
            <div class="metric-card ${getCardStyle(totalPatterns, {
              warning: 5,
              critical: 10,
            })}">
                <div class="metric-number">${totalPatterns}</div>
                <div class="metric-label">Patterns Found</div>
                <div class="metric-trend">${
                  totalPatterns === 0 ? "No issues" : "Needs review"
                }</div>
            </div>
            
            <div class="metric-card ${getCardStyle(criticalIssues)}">
                <div class="metric-number">${criticalIssues}</div>
                <div class="metric-label">Critical Issues</div>
                <div class="metric-trend ${
                  criticalIssues > 0 ? "trend-down" : "trend-up"
                }">
                    ${criticalIssues === 0 ? "All clear" : "Attention needed"}
                </div>
            </div>
            
            <div class="metric-card ${getCardStyle(100 - avgHealth, {
              warning: 25,
              critical: 40,
            })}">
                <div class="metric-number">${avgHealth}%</div>
                <div class="metric-label">Average Health</div>
                <div class="metric-trend ${
                  avgHealth >= 80
                    ? "trend-up"
                    : avgHealth >= 60
                    ? ""
                    : "trend-down"
                }">
                    ${
                      avgHealth >= 80
                        ? "Excellent"
                        : avgHealth >= 60
                        ? "Good"
                        : "Needs improvement"
                    }
                </div>
            </div>
        </div>`;
  }
}
