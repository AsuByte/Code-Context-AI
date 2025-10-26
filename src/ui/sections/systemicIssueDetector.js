export class SystemicIssueDetector {
  detectSystemicIssues(projects, patterns, healthScores) {
    const issues = [];

    const versionIssues = this._detectVersionMismatchIssues(patterns, projects);
    issues.push(...versionIssues);

    const dependencyIssues = this._detectDependencyIssues(patterns, projects);
    issues.push(...dependencyIssues);

    const configIssues = this._detectConfigurationIssues(patterns, projects);
    issues.push(...configIssues);

    const architectureIssues = this._detectArchitectureIssues(
      healthScores,
      projects
    );
    issues.push(...architectureIssues);

    return this._prioritizeIssues(issues);
  }

  _detectVersionMismatchIssues(patterns, projects) {
    const versionMismatches = patterns.filter(
      (p) => p.type === "version-mismatch"
    );

    return versionMismatches.map((pattern) => ({
      type: "version-mismatch",
      severity: "high",
      title: `Version Conflict: ${this._extractDependencyName(
        pattern.message
      )}`,
      description: pattern.message,
      affectedProjects: this._getAffectedProjects(pattern, projects),
      impact: "Can cause runtime errors and inconsistent behavior",
      solution: "Synchronize versions across all projects",
      effort: "low",
      priority: "critical",
    }));
  }

  _detectDependencyIssues(patterns, projects) {
    const sharedDeps = patterns.filter((p) => p.type === "shared-dependency");
    const issues = [];

    sharedDeps.forEach((pattern) => {
      const affectedCount = this._getAffectedProjects(pattern, projects).length;
      if (affectedCount >= 2) {
        issues.push({
          type: "shared-dependency",
          severity: "medium",
          title: `Shared Dependency: ${this._extractDependencyName(
            pattern.message
          )}`,
          description: `${affectedCount} projects share the same dependency`,
          affectedProjects: this._getAffectedProjects(pattern, projects),
          impact: "Logic duplication and complex maintenance",
          solution: "Consider extracting to shared package",
          effort: "medium",
          priority: "high",
        });
      }
    });

    return issues;
  }

  _detectConfigurationIssues(patterns, projects) {
    const configDuplicates = patterns.filter(
      (p) => p.type === "config-duplicate"
    );

    return configDuplicates.map((pattern) => ({
      type: "configuration-duplication",
      severity: "medium",
      title: "Configuration Duplication",
      description: pattern.message,
      affectedProjects: this._getAffectedProjects(pattern, projects),
      impact: "Inconsistencies and maintenance difficulties",
      solution: "Centralize configuration in single location",
      effort: "medium",
      priority: "medium",
    }));
  }

  _detectArchitectureIssues(healthScores) {
    const issues = [];
    const lowHealthProjects = healthScores.filter((hs) => hs.score < 60);

    if (lowHealthProjects.length >= 2) {
      issues.push({
        type: "architecture-health",
        severity: "high",
        title: "Multiple Projects with Health Issues",
        description: `${lowHealthProjects.length} projects have low health score (<60%)`,
        affectedProjects: lowHealthProjects.map((hs) => hs.project.name),
        impact: "Systemic risk for the organization",
        solution: "Review architecture and development standards",
        effort: "high",
        priority: "high",
      });
    }

    return issues;
  }

  _extractDependencyName(message) {
    const patterns = [
      /(\@?[a-z0-9][a-z0-9\-\.\_\/]+) has \d+ different versions/i,
      /projects? use (\@?[a-z0-9][a-z0-9\-\.\_\/]+)/i,
      /proyectos? (?:usan|use) (\@?[a-z0-9][a-z0-9\-\.\_\/]+)/i,
      /(\@[a-z0-9][a-z0-9\-\.\_\/]+\/[a-z0-9][a-z0-9\-\.\_]+|[a-z0-9][a-z0-9\-\.\_]+)/i,
    ];

    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match && match[1]) {
        const candidate = match[1].trim();
        if (this._isValidPackageName(candidate)) {
          return candidate;
        }
      }
    }

    if (message.includes("version-mismatch")) return "Multiple Dependencies";
    if (message.includes("shared-dependency")) return "Shared Dependencies";

    return "Multiple Dependencies";
  }

  _isValidPackageName(name) {
    if (!name || name.length < 2) return false;

    const commonWords = [
      "projects",
      "use",
      "has",
      "different",
      "versions",
      "proyectos",
    ];
    if (commonWords.includes(name.toLowerCase())) return false;

    const validPackageRegex =
      /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/;
    return validPackageRegex.test(name);
  }

  _getAffectedProjects(pattern, projects) {
    if (pattern.projects) {
      return pattern.projects.map((p) =>
        typeof p === "object" ? p.project : p
      );
    }
    if (pattern.affectedProjects) {
      return pattern.affectedProjects;
    }
    return projects.map((p) => p.name);
  }

  _prioritizeIssues(issues) {
    return issues.sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }
}
