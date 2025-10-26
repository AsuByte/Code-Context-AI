export class IssuesList {
  static renderSystemicIssues(data) {
    if (!data.systemicIssues || data.systemicIssues.length === 0) {
      return '<div style="text-align: center; color: var(--text-secondary); padding: 20px;">No systemic issues found</div>';
    }

    const limitedIssues = data.systemicIssues.slice(0, 15);
    const totalIssues = data.systemicIssues.length;

    const showMoreMessage =
      totalIssues > 15
        ? `<div class="patterns-more">+${
            totalIssues - 15
          } more issues detected</div>`
        : "";

    return (
      limitedIssues
        .map((issue) => {
          const priorityClass =
            issue.priority === "critical"
              ? "high"
              : issue.priority === "high"
              ? "medium"
              : "low";

          return `
            <div class="issue-item ${
              issue.priority === "critical" ? "" : "warning"
            }">
                <div class="issue-header">
                    <div class="issue-title">${issue.title}</div>
                    <div class="issue-priority ${priorityClass}">${issue.priority.toUpperCase()}</div>
                </div>
                <div class="issue-projects">Affects: ${this._formatAffectedProjects(
                  issue.affectedProjects
                )}</div>
                <div class="issue-solution"><strong>Solution:</strong> ${
                  issue.solution
                }</div>
            </div>`;
        })
        .join("") + showMoreMessage
    );
  }

  static _removeDuplicateIssues(issues) {
    const categories = new Map();

    issues.forEach((issue) => {
      const category = this._categorizeIssue(issue);

      if (!categories.has(category)) {
        categories.set(category, []);
      }
      categories.get(category).push(issue);
    });

    const unique = [];
    categories.forEach((categoryIssues, category) => {
      if (category === "version-conflict" && categoryIssues.length > 1) {
        unique.push(this._createSummaryIssue(categoryIssues));
      } else {
        unique.push(categoryIssues[0]);
      }
    });

    return unique;
  }

  static _categorizeIssue(issue) {
    const title = issue.title.toLowerCase();

    if (
      title.includes("version conflict") ||
      title.includes("version mismatch")
    ) {
      return "version-conflict";
    }
    if (
      title.includes("shared dependency") ||
      title.includes("common dependency")
    ) {
      return "shared-dependency";
    }
    if (title.includes("configuration") || title.includes("config")) {
      return "configuration";
    }
    if (title.includes("duplication") || title.includes("duplicate")) {
      return "duplication";
    }

    return "other";
  }

  static _createSummaryIssue(versionIssues) {
    const dependencies = versionIssues.map((issue) => {
      const depName = issue.title.split(": ")[1] || "unknown";
      return depName;
    });

    const allProjects = [
      ...new Set(versionIssues.flatMap((i) => i.affectedProjects || [])),
    ];

    return {
      title: `Multiple Version Conflicts (${dependencies.length} dependencies)`,
      priority: "critical",
      affectedProjects: allProjects,
      solution:
        "Implement centralized dependency management with version synchronization",
      dependencies: dependencies,
    };
  }

  static _formatAffectedProjects(projects) {
    if (!projects || projects.length === 0) return "Multiple projects";
    if (projects.length <= 3) return projects.join(", ");
    return `${projects.slice(0, 3).join(", ")} +${projects.length - 3} more`;
  }

  static renderRecommendations(data) {
    const allRecommendations = [
      ...(data.healthScores || []).flatMap((h) => h.recommendations || []),
      ...(data.systemicIssues || []).map((i) => ({
        priority: i.priority,
        action: i.solution,
        reason: i.impact || `Fix ${i.title}`,
        category: "systemic",
      })),
    ];

    if (allRecommendations.length === 0) {
      return '<div style="text-align: center; color: var(--text-secondary); padding: 20px;">No recommendations available</div>';
    }

    const uniqueRecs = this._deduplicateRecommendations(allRecommendations);

    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    const sortedRecs = uniqueRecs
      .sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority])
      .slice(0, 5);

    return sortedRecs
      .map((rec) => {
        const priorityClass =
          rec.priority === "critical"
            ? "high"
            : rec.priority === "high"
            ? "medium"
            : "low";

        return `
            <div class="issue-item info">
                <div class="issue-header">
                    <div class="issue-title">${rec.action}</div>
                    <div class="issue-priority ${priorityClass}">${rec.priority.toUpperCase()}</div>
                </div>
                <div class="issue-solution"><strong>Reason:</strong> ${
                  rec.reason
                }</div>
            </div>`;
      })
      .join("");
  }

  static _deduplicateRecommendations(recommendations) {
    const seen = new Map();
    const unique = [];

    recommendations.forEach((rec) => {
      const key = `${rec.action}-${rec.reason}`
        .toLowerCase()
        .replace(/\s+/g, " ");

      if (!seen.has(key)) {
        seen.set(key, true);

        const improvedRec = this._improveRecommendation(rec);
        unique.push(improvedRec);
      }
    });

    return unique;
  }

  static _improveRecommendation(rec) {
    let improved = { ...rec };

    if (rec.action === "Synchronize versions across all projects") {
      if (rec.reason.includes("@types/node")) {
        improved.action = "Standardize Node.js type definitions";
        improved.reason =
          "Multiple versions of @types/node can cause TypeScript errors";
      } else if (rec.reason.includes("typescript")) {
        improved.action = "Align TypeScript compiler versions";
        improved.reason =
          "Inconsistent TypeScript versions may cause compilation issues";
      } else if (rec.reason.includes("eslint")) {
        improved.action = "Unify ESLint configuration versions";
        improved.reason =
          "Different ESLint versions can cause inconsistent code style enforcement";
      } else if (rec.reason.includes("webpack")) {
        improved.action = "Consolidate build tool versions";
        improved.reason =
          "Webpack version mismatches can break build processes";
      }
    }

    if (rec.action.includes("Centralize configuration")) {
      improved.action = "Create shared configuration package";
      improved.reason =
        "Reduce duplication in ESLint, TypeScript, and build configurations";
    }

    if (rec.action.includes("extracting to shared package")) {
      improved.action = "Extract common dependencies to shared package";
      improved.reason = "Reduce bundle size and maintenance overhead";
    }

    return improved;
  }
}
