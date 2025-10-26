export class PatternsSection {
  static render(data) {
    if (!data.patterns || data.patterns.length === 0) {
      return '<div class="no-patterns">No patterns detected in recent analysis</div>';
    }

    const topPatterns = data.patterns.slice(0, 12);
    const totalPatterns = data.patterns.length;

    const patternsHTML = topPatterns
      .map((pattern) => this._renderPatternCard(pattern))
      .join("");

    const showMoreMessage =
      totalPatterns > 12
        ? `<div class="patterns-more">+${
            totalPatterns - 12
          } more patterns detected</div>`
        : "";

    return patternsHTML + showMoreMessage;
  }

  static _renderPatternCard(pattern) {
    const severityInfo = PatternsSection._getSeverityInfo(pattern.type);

    return `
      <div class="pattern-card" data-severity="${severityInfo.level}">
        <div class="pattern-header">
          <div class="pattern-type">${PatternsSection._formatPatternType(
            pattern.type
          )}</div>
          <div class="pattern-severity">${severityInfo.level}</div>
        </div>
        <div class="pattern-projects">
          ${PatternsSection._renderProjects(pattern)}
        </div>
        <div class="pattern-meta">
          <span class="pattern-files">${PatternsSection._getFileCount(
            pattern
          )} files</span>
          <span class="pattern-action">${PatternsSection._getSuggestedAction(
            pattern.type
          )}</span>
        </div>
      </div>
    `;
  }

  static _renderProjects(pattern) {
    const projects = PatternsSection._getPatternProjects(pattern);
    if (projects.length === 0)
      return '<span class="no-projects">Multiple projects</span>';

    return projects
      .map(
        (project, index) => `
      <span class="project-tag">${project}</span>
      ${
        index < projects.length - 1
          ? '<span class="project-connector">↔</span>'
          : ""
      }
    `
      )
      .join("");
  }

  static _removeDuplicatePatterns(patterns) {
    const seen = new Map();
    const unique = [];

    patterns.forEach((pattern) => {
      const projects = this._getPatternProjects(pattern).join(",");
      const key = `${pattern.type}-${projects}`;
      if (!seen.has(key)) {
        seen.set(key, true);
        unique.push(pattern);
      }
    });

    return unique;
  }

  static _getSeverityInfo(type) {
    const severityMap = {
      "version-mismatch": { level: "CRITICAL", color: "#F44747", icon: "⚡" },
      "config-duplicate": { level: "HIGH", color: "#E5C07B", icon: "📋" },
      "code-duplicate": { level: "HIGH", color: "#E5C07B", icon: "📄" },
      "shared-dependency": { level: "MEDIUM", color: "#61AFEF", icon: "🔗" },
    };

    return severityMap[type] || { level: "INFO", color: "#98C379", icon: "ℹ️" };
  }

  static _formatPatternType(type) {
    const types = {
      "version-mismatch": "Version Mismatch",
      "shared-dependency": "Shared Dependency",
      "code-duplicate": "Code Duplicate",
      "config-duplicate": "Config Duplicate",
    };
    return types[type] || type;
  }

  static _getPatternProjects(pattern) {
    if (pattern.projects) {
      return pattern.projects
        .map((p) => (typeof p === "object" ? p.project : p))
        .slice(0, 2);
    }
    if (pattern.affectedProjects) {
      return pattern.affectedProjects.slice(0, 2);
    }
    return [];
  }

  static _getFileCount(pattern) {
    if (pattern.fileCount) return pattern.fileCount;
    if (pattern.files && Array.isArray(pattern.files))
      return pattern.files.length;
    return pattern.type === "config-duplicate" ? "3+" : "1+";
  }

  static _getSuggestedAction(type) {
    const actions = {
      "version-mismatch": "Sync versions",
      "config-duplicate": "Centralize config",
      "code-duplicate": "Extract shared code",
      "shared-dependency": "Review deps",
    };
    return actions[type] || "Review";
  }
}
