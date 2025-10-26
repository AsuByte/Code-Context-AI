export class HealthCalculator {
  calculateHealthScore(project, patterns, allProjects) {
    const metrics = this._calculateAllMetrics(project, patterns, allProjects);
    const score = this._computeOverallScore(metrics);

    return {
      score: Math.round(score),
      grade: this._getHealthGrade(score),
      metrics: metrics,
      criticalIssues: this._getCriticalIssues(project, patterns),
      recommendations: this._getHealthRecommendations(metrics),
    };
  }

  _calculateAllMetrics(project, patterns, allProjects) {
    return {
      dependencyHealth: this._calculateDependencyHealth(project, patterns),
      patternHealth: this._calculatePatternHealth(project, patterns),
      configurationHealth: this._calculateConfigurationHealth(
        project,
        patterns
      ),
      codeQuality: this._calculateCodeQuality(project),
      teamHealth: this._calculateTeamHealth(project, allProjects),
    };
  }

  _calculateDependencyHealth(project, patterns) {
    let score = 100;

    const versionMismatches = patterns.filter(
      (p) =>
        p.type === "version-mismatch" &&
        this._isProjectAffected(p, project.name)
    );
    score -= versionMismatches.length * 15;

    if (project.dependencies) {
      const totalDeps = Object.keys(project.dependencies).length;
      if (totalDeps > 20) score -= 10;
      if (totalDeps < 3) score -= 5;
    }

    const sharedDeps = patterns.filter(
      (p) =>
        p.type === "shared-dependency" &&
        this._isProjectAffected(p, project.name)
    );
    if (sharedDeps.length > 0) score += 5;

    return Math.max(0, score);
  }

  _calculatePatternHealth(project, patterns) {
    let score = 100;
    const projectPatterns = patterns.filter((p) =>
      this._isProjectAffected(p, project.name)
    );

    projectPatterns.forEach((pattern) => {
      switch (pattern.type) {
        case "version-mismatch":
          score -= 20;
          break;
        case "config-duplicate":
          score -= 10;
          break;
        case "shared-dependency":
          score -= 5;
          break;
        case "code-duplicate":
          score -= 15;
          break;
      }
    });

    return Math.max(0, score);
  }

  _calculateConfigurationHealth(project, patterns) {
    let score = 100;

    const configDuplicates = patterns.filter(
      (p) =>
        p.type === "config-duplicate" &&
        this._isProjectAffected(p, project.name)
    );

    score -= configDuplicates.length * 12;

    if (!project.files || project.files.length === 0) {
      score -= 20;
    }

    return Math.max(0, score);
  }

  _calculateCodeQuality(project) {
    let score = 80;

    if (project.type) {
      if (project.type.includes("legacy")) score -= 20;
      if (project.type.includes("modern")) score += 10;
      if (project.type.includes("well-maintained")) score += 15;
    }

    if (project.files) {
      const totalFiles = project.files.length;
      if (totalFiles > 100) score += 5;
      if (totalFiles < 5) score -= 10;
    }

    return Math.max(0, Math.min(100, score));
  }

  _calculateTeamHealth(project, allProjects) {
    let score = 100;

    const totalDevelopers = allProjects.reduce(
      (sum, p) => sum + (p.teamSize || 1),
      0
    );
    const avgDevelopers = totalDevelopers / allProjects.length;

    if ((project.teamSize || 1) < avgDevelopers) {
      score -= 15;
    }

    return Math.max(0, score);
  }

  _computeOverallScore(metrics) {
    const weights = {
      dependencyHealth: 0.3,
      patternHealth: 0.2,
      configurationHealth: 0.1,
      codeQuality: 0.3,
      teamHealth: 0.1,
    };

    let totalScore = 0;
    let totalWeight = 0;

    for (const [metric, weight] of Object.entries(weights)) {
      totalScore += metrics[metric] * weight;
      totalWeight += weight;
    }

    return totalScore / totalWeight;
  }

  _getHealthGrade(score) {
    if (score >= 90) return { emoji: "✳️​", text: "Excellent" };
    if (score >= 75) return { emoji: "✔️​", text: "Good" };
    if (score >= 60) return { emoji: "⚠️​", text: "Fair" };
    if (score >= 40) return { emoji: "❌​", text: "Poor" };
    return { emoji: "​‼️​", text: "Critical" };
  }

  _getCriticalIssues(project, patterns) {
    const issues = [];
    const projectPatterns = patterns.filter((p) =>
      this._isProjectAffected(p, project.name)
    );

    projectPatterns.forEach((pattern) => {
      if (pattern.type === "version-mismatch") {
        issues.push({
          type: "critical",
          message: `Version conflict: ${pattern.message}`,
          impact: "high",
        });
      }

      if (
        pattern.type === "config-duplicate" &&
        projectPatterns.filter((p) => p.type === "config-duplicate").length > 1
      ) {
        issues.push({
          type: "warning",
          message: `Configuration duplication: ${pattern.message}`,
          impact: "medium",
        });
      }
    });

    if (
      !project.dependencies ||
      Object.keys(project.dependencies).length === 0
    ) {
      issues.push({
        type: "warning",
        message: "No dependencies defined",
        impact: "low",
      });
    }

    return issues.slice(0, 3);
  }

  _getHealthRecommendations(metrics) {
    const recommendations = [];

    if (metrics.dependencyHealth < 70) {
      recommendations.push({
        priority: "high",
        action: "Review and sync dependency versions",
        reason: "Dependency health is below acceptable levels",
      });
    }

    if (metrics.patternHealth < 60) {
      recommendations.push({
        priority: "high",
        action: "Address cross-project pattern issues",
        reason: "Multiple problematic patterns detected",
      });
    }

    if (metrics.configurationHealth < 50) {
      recommendations.push({
        priority: "medium",
        action: "Standardize project configuration",
        reason: "Configuration consistency needs improvement",
      });
    }

    if (metrics.teamHealth < 60) {
      recommendations.push({
        priority: "low",
        action: "Evaluate team resource allocation",
        reason: "Team health metrics indicate potential resource issues",
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  _isProjectAffected(pattern, projectName) {
    if (pattern.projects) {
      return pattern.projects.some((p) =>
        typeof p === "object" ? p.project === projectName : p === projectName
      );
    }
    if (pattern.affectedProjects) {
      return pattern.affectedProjects.includes(projectName);
    }
    return false;
  }
}
