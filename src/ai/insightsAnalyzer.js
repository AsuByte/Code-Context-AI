import { GroqClient } from "./groqClient.js";

export class InsightsAnalyzer {
  constructor() {
    this.groqClient = new GroqClient();
    this.impactCache = new Map();
  }

  async analyzeChangeImpact(
    changeDescription,
    currentProjects,
    patterns,
    knowledgeGraph
  ) {
    const cacheKey = this._generateCacheKey(changeDescription, currentProjects);
    if (this.impactCache.has(cacheKey)) {
      return this.impactCache.get(cacheKey);
    }

    const impactContext = this._buildImpactContext(
      changeDescription,
      currentProjects,
      patterns,
      knowledgeGraph
    );
    const impactAnalysis = await this._getImpactAnalysis(impactContext);
    const structuredAnalysis = this._structureImpactAnalysis(
      impactAnalysis,
      changeDescription
    );

    this.impactCache.set(cacheKey, structuredAnalysis);
    return structuredAnalysis;
  }

  _buildImpactContext(changeDescription, projects, patterns, knowledgeGraph) {
    return {
      change: changeDescription,
      changeType: this._classifyChangeType(changeDescription),
      projects: projects.map((p) => ({
        name: p.name,
        type: p.type,
        dependencies: this._extractImpactDependencies(p),
        criticalComponents: this._identifyCriticalComponents(p),
        team: this._getProjectTeam(p.name, knowledgeGraph),
      })),
      relevantPatterns: this._findRelevantPatterns(patterns, changeDescription),
      organizationalContext: {
        teamCapabilities: knowledgeGraph.team || [],
        knownRisks: knowledgeGraph.risks || [],
        expertiseAreas: this._extractExpertiseAreas(knowledgeGraph),
      },
    };
  }

  _classifyChangeType(changeDescription) {
    const desc = changeDescription.toLowerCase();
    if (desc.includes("auth") || desc.includes("authentication"))
      return "security";
    if (desc.includes("database") || desc.includes("db")) return "data";
    if (desc.includes("api") || desc.includes("endpoint")) return "api";
    if (desc.includes("ui") || desc.includes("component")) return "frontend";
    if (desc.includes("dependency") || desc.includes("version"))
      return "dependencies";
    return "general";
  }

  _extractImpactDependencies(project) {
    const impactDeps = { highRisk: [], mediumRisk: [], shared: [] };

    if (project.dependencies) {
      Object.entries(project.dependencies).forEach(([name, version]) => {
        const depInfo = { name, version };

        if (
          name.includes("@supabase") ||
          name.includes("database") ||
          name.includes("auth")
        ) {
          impactDeps.highRisk.push(depInfo);
        } else if (
          name.includes("express") ||
          name.includes("react") ||
          name.includes("next")
        ) {
          impactDeps.mediumRisk.push(depInfo);
        }

        if (name.includes("@supabase")) {
          impactDeps.shared.push(depInfo);
        }
      });
    }

    return impactDeps;
  }

  _identifyCriticalComponents(project) {
    const components = [];

    if (project.type.includes("express") || project.type.includes("backend")) {
      components.push(
        "authentication",
        "database-connections",
        "api-routes",
        "middleware"
      );
    }

    if (project.type.includes("react") || project.type.includes("nextjs")) {
      components.push(
        "routing",
        "state-management",
        "api-calls",
        "authentication"
      );
    }

    return components;
  }

  _findRelevantPatterns(patterns, changeDescription) {
    const changeWords = changeDescription.toLowerCase().split(/\s+/);
    return patterns.filter((pattern) => {
      const patternText = (
        pattern.description +
        " " +
        pattern.type
      ).toLowerCase();
      return changeWords.some(
        (word) => word.length > 3 && patternText.includes(word)
      );
    });
  }

  _getProjectTeam(projectName, knowledgeGraph) {
    return (
      knowledgeGraph.team?.filter((member) =>
        member.projects?.includes(projectName)
      ) || []
    );
  }

  _extractExpertiseAreas(knowledgeGraph) {
    const expertise = new Set();
    knowledgeGraph.team?.forEach((member) => {
      if (member.expertise) {
        member.expertise.forEach((exp) => expertise.add(exp));
      }
    });
    return Array.from(expertise);
  }

  async _getImpactAnalysis(impactContext) {
    try {
      const prompt = this._buildImpactPrompt(impactContext);
      const aiResponse = await this.groqClient.analyzeImpact(prompt);
      return this._parseImpactResponse(aiResponse, impactContext);
    } catch (error) {
      return this._getMockImpactAnalysis(impactContext);
    }
  }

  _buildImpactPrompt(impactContext) {
    return `As a software architect, analyze the IMPACT of synchronizing dependencies:

    PROBLEM: ${impactContext.relevantPatterns
      .map((p) => p.description)
      .join("; ")}

    PROJECTS: 
    ${impactContext.projects
      .map(
        (p) =>
          `- ${p.name} (${p.type}) - Dependencies: ${
            Object.keys(p.dependencies || {}).length
          }`
      )
      .join("\n")}

    ANALYZE:
    1. Which projects require immediate changes?
    2. Is there a risk of breaking changes?
    3. What implementation order do you recommend?
    4. Is specific testing necessary?`;
  }

  _parseImpactResponse(aiResponse, context) {
    const lines = aiResponse.split("\n").filter((line) => line.trim());

    const affectedProjects = this._extractAffectedProjects(
      lines,
      context.projects
    );
    const risks = this._extractRisks(lines);
    const recommendations = this._extractRecommendations(lines);
    const implementationOrder = this._extractImplementationOrder(lines);

    return {
      change: context.change,
      affectedProjects,
      riskLevel: this._calculateOverallRisk(risks),
      technicalRisks: risks,
      recommendations,
      implementationOrder,
      estimatedEffort: this._estimateEffort(affectedProjects, risks),
      requiresReview: risks.some((risk) => risk.severity === "high"),
    };
  }

  _extractAffectedProjects(lines, allProjects) {
    const affected = [];
    allProjects.forEach((project) => {
      const projectLine = lines.find((line) =>
        line.toLowerCase().includes(project.name.toLowerCase())
      );
      if (projectLine) {
        const impact = projectLine.includes("high")
          ? "high"
          : projectLine.includes("medium")
          ? "medium"
          : "low";
        affected.push({
          name: project.name,
          impact,
          reason: projectLine,
        });
      }
    });
    return affected;
  }

  _extractRisks(lines) {
    const risks = [];
    const riskIndicators = ["risk", "danger", "problem", "error"];

    lines.forEach((line) => {
      if (
        riskIndicators.some((indicator) =>
          line.toLowerCase().includes(indicator)
        )
      ) {
        const severity = line.includes("high")
          ? "high"
          : line.includes("medium")
          ? "medium"
          : "low";
        risks.push({
          description: line.trim(),
          severity,
        });
      }
    });

    return risks;
  }

  _extractRecommendations(lines) {
    return lines
      .filter(
        (line) =>
          line.includes("recommendation") ||
          line.includes("recommend") ||
          line.includes("suggestion")
      )
      .map((line) =>
        line.replace(/^(recommendation|recommend|suggestion)[:\s]*/i, "").trim()
      )
      .filter((rec) => rec.length > 0);
  }

  _extractImplementationOrder(lines) {
    const order = [];
    lines.forEach((line) => {
      if (line.match(/^\d+\./)) {
        order.push(line.replace(/^\d+\.\s*/, "").trim());
      }
    });
    return order;
  }

  _calculateOverallRisk(risks) {
    if (risks.some((r) => r.severity === "high")) return "high";
    if (risks.some((r) => r.severity === "medium")) return "medium";
    return "low";
  }

  _estimateEffort(affectedProjects, risks) {
    const highImpactProjects = affectedProjects.filter(
      (p) => p.impact === "high"
    ).length;
    const highRisks = risks.filter((r) => r.severity === "high").length;

    if (highImpactProjects > 1 || highRisks > 2) return "high";
    if (highImpactProjects === 1 || highRisks > 0) return "medium";
    return "low";
  }

  _structureImpactAnalysis(impactAnalysis, changeDescription) {
    return {
      change: changeDescription,
      analysis: impactAnalysis,
      timestamp: new Date().toISOString(),
      cacheKey: this._generateCacheKey(changeDescription),
    };
  }

  _generateCacheKey(changeDescription, projects = []) {
    return `${changeDescription}-${projects.map((p) => p.name).join("-")}`;
  }

  _getMockImpactAnalysis(impactContext) {
    const highRiskProjects = impactContext.projects.filter(
      (p) => p.dependencies.highRisk && p.dependencies.highRisk.length > 0
    );

    return {
      change: impactContext.change,
      affectedProjects: highRiskProjects.map((p) => ({
        name: p.name,
        impact: "high",
        reason: "Critical dependencies detected",
      })),
      riskLevel: highRiskProjects.length > 0 ? "high" : "medium",
      technicalRisks: [
        {
          description: "Possible breaking changes in shared dependencies",
          severity: "high",
        },
      ],
      recommendations: ["Perform extensive testing before deployment"],
      implementationOrder: [
        "Projects with critical dependencies",
        "Projects with medium dependencies",
        "Remaining projects",
      ],
      estimatedEffort: highRiskProjects.length > 1 ? "high" : "medium",
      requiresReview: true,
    };
  }

  async analyzeChangeImpactLegacy(projects, patterns, knowledgeGraph) {
    return this.analyzeChangeImpact(
      "General analysis of detected patterns",
      projects,
      patterns,
      knowledgeGraph
    );
  }
}
