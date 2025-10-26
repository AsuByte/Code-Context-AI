export class HealthList {
  static render(data) {
    if (!data.healthScores || data.healthScores.length === 0) {
      return '<div style="text-align: center; color: var(--text-secondary); padding: 20px;">No health data available</div>';
    }

    const limitedHealthScores = data.healthScores.slice(0, 15);

    const showMoreMessage =
      data.healthScores.length > 15
        ? `<div class="patterns-more">+${
            data.healthScores.length - 15
          } more projects detected</div>`
        : "";

    return (
      limitedHealthScores
        .map((health) => {
          const scoreClass = HealthList._getScoreClass(health.score);

          const filteredMetrics = health.metrics
            ? Object.entries(health.metrics).filter(
                ([key]) => key !== "teamHealth"
              )
            : [];

          const mainMetric =
            filteredMetrics.length > 0
              ? filteredMetrics.reduce((a, b) => (a[1] > b[1] ? a : b))
              : ["None", 0];

          const projectType = HealthList._detectProjectType(health.project);

          return `
            <div class="health-item">
                <div class="health-info">
                    <div class="health-icon">${
                      health.score >= 80 ? "✓" : health.score >= 60 ? "⚠" : "✗"
                    }</div>
                    <div class="health-details">
                        <div class="health-name">${
                          health.project?.name || "Unknown Project"
                        }</div>
                        <div class="health-type">${projectType} • Focus: ${HealthList._formatMetricName(
            mainMetric[0]
          )}</div>
                        <div class="metric-bar">
                            <div class="metric-fill" style="width: ${
                              health.score
                            }%"></div>
                        </div>
                    </div>
                </div>
                <div class="health-score ${scoreClass}">${health.score}%</div>
            </div>`;
        })
        .join("") + showMoreMessage
    );
  }

  static _detectProjectType(project) {
    if (!project) return "Unknown";

    const name = project.name?.toLowerCase() || "";
    const type = project.type?.toLowerCase() || "";

    if (name.includes("webpack") || name.includes("build")) return "Build Tool";
    if (name.includes("esbuild")) return "Bundler";
    if (name.includes("lsp") || name.includes("language"))
      return "Language Server";
    if (name.includes("notebook")) return "Notebook Extension";
    if (name.includes("webview")) return "Webview Extension";
    if (name.includes("theme") || name.includes("icon")) return "Theme/UI";
    if (name.includes("authentication") || name.includes("auth"))
      return "Auth Provider";
    if (name.includes("chat") || name.includes("completion")) return "AI/Chat";
    if (name.includes("test") || name.includes("mocha")) return "Testing";
    if (name.includes("wasm")) return "WASM Runtime";
    if (name.includes("jupyter")) return "Jupyter Integration";

    if (type.includes("node")) return "Node.js Project";
    if (type.includes("typescript")) return "TypeScript Library";
    if (type.includes("react")) return "React Frontend";

    return project.type || "Extension";
  }

  static _formatMetricName(metric) {
    const names = {
      dependencyHealth: "Dependencies",
      patternHealth: "Patterns",
      configurationHealth: "Configuration",
      codeQuality: "Code Quality",
      teamHealth: "Team",
      None: "General",
    };
    return names[metric] || metric;
  }

  static _getScoreClass(score) {
    if (score >= 90) return "score-excellent";
    if (score >= 75) return "score-good";
    if (score >= 60) return "score-fair";
    return "score-poor";
  }
}
