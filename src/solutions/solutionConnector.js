export class SolutionConnector {
  constructor() {
    this.solutionDatabase = new Map();
  }

  async findProvenSolutions(patterns, projects) {
    const solutions = [];

    patterns.forEach((pattern) => {
      const patternSolutions = this._getSolutionsForPattern(pattern, projects);
      solutions.push(...patternSolutions);
    });

    const optimizationSolutions = this._findOptimizationOpportunities(projects);
    solutions.push(...optimizationSolutions);

    return solutions;
  }

  _getSolutionsForPattern(pattern) {
    const solutions = [];

    if (pattern.type === "version-mismatch") {
      solutions.push({
        type: "dependency-sync",
        pattern: pattern,
        title: "Synchronize Dependency Versions",
        description: `Use consistent version of ${pattern.dependency} across all projects`,
        solution: `Update all projects to use ${
          pattern.dependency
        }@${this._getRecommendedVersion(pattern)}`,
        benefit: "Prevent compatibility issues and simplify maintenance",
        priority: "high",
        affectedProjects: pattern.projects.map((p) => p.project),
      });
    }

    if (pattern.type === "shared-dependency" && pattern.projects.length >= 2) {
      solutions.push({
        type: "shared-library",
        pattern: pattern,
        title: "Create Shared Utility Library",
        description: `${pattern.dependency} is used across ${pattern.projects.length} projects`,
        solution: `Extract common ${pattern.dependency} usage into a shared package`,
        benefit: "Reduce duplication and centralize updates",
        priority: "medium",
        affectedProjects: pattern.projects.map((p) => p.project),
      });
    }

    if (
      pattern.type === "config-duplicate" &&
      pattern.file === "package.json"
    ) {
      solutions.push({
        type: "monorepo-consideration",
        pattern: pattern,
        title: "Consider Monorepo Structure",
        description:
          "Multiple projects share similar package.json configurations",
        solution: "Evaluate moving to a monorepo structure with shared tooling",
        benefit: "Simplified dependency management and shared configurations",
        priority: "low",
        affectedProjects: pattern.projects,
      });
    }

    return solutions;
  }

  _getRecommendedVersion(pattern) {
    const versions = pattern.versions || [];
    if (versions.length > 0) {
      const cleanVersions = versions.map((v) => v.replace(/[\^~]/, ""));
      return cleanVersions.sort().pop();
    }
    return "latest";
  }

  _findOptimizationOpportunities(projects) {
    const opportunities = [];
    const frontendProjects = projects.filter((p) =>
      p.type.includes("frontend")
    );
    const backendProjects = projects.filter((p) => p.type.includes("backend"));

    if (frontendProjects.length > 0 && backendProjects.length > 0) {
      opportunities.push({
        type: "shared-api-client",
        title: "Create Shared API Client",
        description:
          "Frontend and backend projects can share API communication logic",
        solution:
          "Extract API client into shared package with TypeScript types",
        benefit: "Type-safe API communication and reduced duplication",
        priority: "medium",
        affectedProjects: [
          ...frontendProjects.map((p) => p.name),
          ...backendProjects.map((p) => p.name),
        ],
      });
    }

    const hasAuthDependencies = projects.some(
      (p) => p.type.includes("supabase") || p.type.includes("auth")
    );

    if (hasAuthDependencies && projects.length >= 2) {
      opportunities.push({
        type: "shared-auth",
        title: "Centralize Authentication Logic",
        description: "Multiple projects implement similar authentication",
        solution: "Create shared authentication service or library",
        benefit: "Consistent auth experience and security improvements",
        priority: "high",
        affectedProjects: projects.map((p) => p.name),
      });
    }

    return opportunities;
  }
}
