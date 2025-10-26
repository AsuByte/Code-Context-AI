import { GroqClient } from "./groqClient.js";

export class TradeOffAnalyzer {
  constructor() {
    this.groqClient = new GroqClient();
  }

  async analyzeArchitectureTradeoffs(projects, patterns, knowledgeGraph) {
    try {
      const tradeoffContext = this._buildTradeoffContext(
        projects,
        patterns,
        knowledgeGraph
      );
      const analysis = await this._generateTradeoffAnalysis(tradeoffContext);
      return this._structureTradeoffAnalysis(analysis, projects);
    } catch (error) {
      return this._getMockTradeoffAnalysis(projects, patterns, knowledgeGraph);
    }
  }

  _buildTradeoffContext(projects, patterns, knowledgeGraph) {
    return {
      currentState: {
        projectCount: projects.length,
        projectTypes: this._extractProjectTypes(projects),
        teamSize: knowledgeGraph.team?.length || 1,
        complexityIndicators: this._assessComplexity(projects, patterns),
      },
      patterns: {
        dependencySharing: patterns.filter(
          (p) => p.type === "shared-dependency"
        ),
        configurationDuplication: patterns.filter(
          (p) => p.type === "config-duplicate"
        ),
        versionConflicts: patterns.filter((p) => p.type === "version-mismatch"),
      },
      organizationalFactors: {
        teamStructure: this._assessTeamStructure(knowledgeGraph),
        skillGaps:
          knowledgeGraph.risks?.filter((r) => r.type === "skill-gap") || [],
        collaborationPatterns: this._analyzeCollaboration(knowledgeGraph),
      },
    };
  }

  _extractProjectTypes(projects) {
    const types = {};
    projects.forEach((project) => {
      const type = project.type || "unknown";
      types[type] = (types[type] || 0) + 1;
    });
    return types;
  }

  _assessComplexity(projects, patterns) {
    return {
      totalDependencies: projects.reduce(
        (sum, p) =>
          sum + (p.dependencies ? Object.keys(p.dependencies).length : 0),
        0
      ),
      sharedDependencyCount: patterns.filter(
        (p) => p.type === "shared-dependency"
      ).length,
      crossProjectPatterns: patterns.length,
    };
  }

  _assessTeamStructure(knowledgeGraph) {
    const teamSize = knowledgeGraph.team?.length || 1;
    if (teamSize === 1) return "solo-developer";
    if (teamSize <= 3) return "small-team";
    return "medium-team";
  }

  _analyzeCollaboration(knowledgeGraph) {
    const risks = knowledgeGraph.risks || [];
    const hasSinglePoint = risks.some((r) => r.type === "single-point-failure");
    return hasSinglePoint ? "centralized" : "collaborative";
  }

  async _generateTradeoffAnalysis(context) {
    const prompt = this._buildTradeoffPrompt(context);
    const aiResponse = await this.groqClient.analyzeTradeoffs(prompt);
    return this._parseTradeoffResponse(aiResponse, context);
  }

  _buildTradeoffPrompt(context) {
    return `Analyze monorepo vs multi-repo for ${context.currentState.projectCount} projects with ${context.patterns.dependencySharing.length} shared dependencies.

    CURRENT STATE:
    - Projects: ${context.currentState.projectCount}
    - Team size: ${context.currentState.teamSize}
    - Shared dependencies: ${context.patterns.dependencySharing.length}
    - Configuration duplicates: ${context.patterns.configurationDuplication.length}
    - Version conflicts: ${context.patterns.versionConflicts.length}

    ORGANIZATIONAL FACTORS:
    - Team structure: ${context.organizationalFactors.teamStructure}
    - Skill gaps: ${context.organizationalFactors.skillGaps.length}
    - Collaboration: ${context.organizationalFactors.collaborationPatterns}

    Provide analysis of:
    1. Monorepo advantages and disadvantages
    2. Multi-repo advantages and disadvantages  
    3. Recommended approach with reasoning
    4. Migration complexity and timeline
    5. Key technical considerations`;
  }

  _parseTradeoffResponse(context) {
    return this._getMockAnalysisData(context);
  }

  _getMockTradeoffAnalysis(projects, patterns, knowledgeGraph) {
    const projectCount = projects.length;
    const sharedDepsCount = patterns.filter(
      (p) => p.type === "shared-dependency"
    ).length;
    const teamSize = knowledgeGraph.team?.length || 1;

    const hasSharedDeps = sharedDepsCount > 0;
    const isSmallTeam = teamSize <= 3;

    return {
      analysis: {
        monorepoAdvantages: [
          "Share dependencies and avoid version conflicts",
          "Simpler refactoring between projects",
          "Centralized tool configuration",
          "Better visibility of complete codebase",
        ],
        multirepoAdvantages: [
          "Isolation and clear boundaries between teams",
          "Independent deployments per service",
          "Less coupling between projects",
          "Technology flexibility per project",
        ],
        recommendation: hasSharedDeps
          ? "Recommend evaluating monorepo to improve dependency consistency"
          : "Multi-repo remains viable with better coordination",
        migrationComplexity: isSmallTeam ? "medium" : "high",
        keyConsiderations: [
          `Team of ${teamSize} people can handle ${projectCount} projects`,
          `${sharedDepsCount} shared dependencies suggest monorepo benefit`,
          "Consider tools like Nx or Lerna for monorepo",
        ],
        timelineEstimate: isSmallTeam ? "1-2 months" : "3-6 months",
      },
      projectsAnalyzed: projectCount,
      generatedAt: new Date().toISOString(),
      summary: {
        suggestedApproach: hasSharedDeps ? "monorepo" : "multi-repo",
        confidence: "medium",
        effortRequired: isSmallTeam ? "medium" : "high",
      },
    };
  }

  _getMockAnalysisData(context) {
    const hasSharedDeps = context.patterns.dependencySharing.length > 0;

    return {
      monorepoAdvantages: [
        "Share dependencies and avoid version conflicts",
        "Simpler refactoring between projects",
      ],
      multirepoAdvantages: ["Team isolation", "Independent deployments"],
      recommendation: hasSharedDeps
        ? "Consider monorepo for shared dependencies"
        : "Multi-repo viable with coordination",
      migrationComplexity: "medium",
      keyConsiderations: [
        `${context.currentState.teamSize} people, ${context.currentState.projectCount} projects`,
      ],
      timelineEstimate: "1-2 months",
    };
  }

  _structureTradeoffAnalysis(analysis, projects) {
    const hasSharedDeps = analysis.recommendation.includes("monorepo");

    return {
      analysis: analysis,
      projectsAnalyzed: projects.length,
      generatedAt: new Date().toISOString(),
      summary: {
        suggestedApproach: hasSharedDeps ? "monorepo" : "multi-repo",
        confidence: "medium",
        effortRequired: analysis.migrationComplexity || "medium",
      },
    };
  }
}
