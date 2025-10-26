import { GroqClient } from "./groqClient.js";

export class PatternPredictor {
  constructor() {
    this.groqClient = new GroqClient();
    this.predictionPatterns = {
      "version-mismatch": {
        futureRisks: [
          "compatibility-issues",
          "security-vulnerabilities",
          "deployment-failures",
        ],
        timeframe: "short-term",
        severity: "medium",
      },
      "shared-dependency": {
        futureRisks: [
          "cascading-failures",
          "technical-debt",
          "maintenance-overhead",
        ],
        timeframe: "medium-term",
        severity: "medium",
      },
      "config-duplicate": {
        futureRisks: [
          "configuration-drift",
          "inconsistent-behavior",
          "debugging-complexity",
        ],
        timeframe: "long-term",
        severity: "low",
      },
      "skill-gap": {
        futureRisks: ["knowledge-silos", "onboarding-delays", "quality-issues"],
        timeframe: "medium-term",
        severity: "high",
      },
      "single-point-failure": {
        futureRisks: ["project-blockers", "bus-factor-risk", "delivery-delays"],
        timeframe: "short-term",
        severity: "critical",
      },
    };
  }

  async predictFutureProblems(patterns, projects, knowledgeGraph) {
    const predictionContext = this._buildPredictionContext(
      patterns,
      projects,
      knowledgeGraph
    );
    const predictions = await this._generateAIPredictions(predictionContext);
    return this._structurePredictions(predictions, patterns);
  }

  _buildPredictionContext(patterns, projects, knowledgeGraph) {
    return {
      currentPatterns: patterns.map((p) => ({
        type: p.type,
        description: p.description,
        severity: p.severity || "medium",
        affectedProjects: p.projects || p.affectedProjects || [],
      })),
      projectHealth: this._assessProjectHealth(projects),
      organizationalRisks: knowledgeGraph.risks || [],
      teamCapabilities: knowledgeGraph.team || [],
      timeline: this._generateTimelineAnalysis(patterns),
    };
  }

  _assessProjectHealth(projects) {
    return projects.map((project) => ({
      name: project.name,
      type: project.type,
      healthScore: this._calculateHealthScore(project),
      riskFactors: this._identifyRiskFactors(project),
    }));
  }

  _calculateHealthScore(project) {
    let score = 100;

    if (project.dependencies) {
      const depCount = Object.keys(project.dependencies).length;
      if (depCount > 15) score -= 10;
      if (depCount < 3) score -= 5;
    }

    if (project.type.includes("monolith")) score -= 15;
    if (project.type.includes("legacy")) score -= 20;

    return Math.max(0, score);
  }

  _identifyRiskFactors(project) {
    const risks = [];

    if (project.type.includes("express") || project.type.includes("backend")) {
      risks.push("backend-complexity", "api-dependencies");
    }

    if (project.type.includes("react") || project.type.includes("nextjs")) {
      risks.push("frontend-churn", "bundle-size");
    }

    if (
      !project.dependencies ||
      Object.keys(project.dependencies).length === 0
    ) {
      risks.push("missing-dependencies");
    }

    return risks;
  }

  _generateTimelineAnalysis(patterns) {
    const timeline = {
      immediate: [],
      "short-term": [],
      "medium-term": [],
      "long-term": [],
    };

    patterns.forEach((pattern) => {
      const patternInfo = this.predictionPatterns[pattern.type];
      if (patternInfo) {
        timeline[patternInfo.timeframe].push({
          pattern: pattern.type,
          risks: patternInfo.futureRisks,
          severity: patternInfo.severity,
        });
      }
    });

    return timeline;
  }

  async _generateAIPredictions(context) {
    try {
      const prompt = this._buildPredictionPrompt(context);
      const aiResponse = await this.groqClient.predictProblems(prompt);
      return this._parsePredictionResponse(aiResponse, context);
    } catch (error) {
      return this._getMockPredictions(context);
    }
  }

  _buildPredictionPrompt(context) {
    return `As a predictive code analysis expert, predict future problems based on these patterns:

    CURRENT PATTERNS DETECTED:
    ${context.currentPatterns
      .map((p) => `- ${p.type}: ${p.description} (${p.severity} severity)`)
      .join("\n")}

    PROJECT HEALTH:
    ${context.projectHealth
      .map(
        (p) =>
          `- ${p.name}: ${
            p.healthScore
          }/100 health, risks: ${p.riskFactors.join(", ")}`
      )
      .join("\n")}

    ORGANIZATIONAL RISKS:
    ${context.organizationalRisks
      .map((r) => `- ${r.type}: ${r.message}`)
      .join("\n")}

    RISK TIMELINE:
      - Immediate: ${context.timeline.immediate
        .map((i) => i.pattern)
        .join(", ")}
      - Short term: ${context.timeline["short-term"]
        .map((i) => i.pattern)
        .join(", ")}  
      - Medium term: ${context.timeline["medium-term"]
        .map((i) => i.pattern)
        .join(", ")}
      - Long term: ${context.timeline["long-term"]
        .map((i) => i.pattern)
        .join("\n")}

    Provide specific predictions for:
      1. Imminent technical problems (next 2 weeks)
      2. Medium-term risks (1-3 months) 
      3. Long-term consequences (6+ months)
      4. Preventive recommendations`;
  }

  _parsePredictionResponse(aiResponse, context) {
    const lines = aiResponse.split("\n").filter((line) => line.trim());

    return {
      immediateRisks: this._extractTimeframeRisks(lines, "imminent", "2 weeks"),
      shortTermRisks: this._extractTimeframeRisks(
        lines,
        "short term",
        "1-3 months"
      ),
      longTermRisks: this._extractTimeframeRisks(
        lines,
        "long term",
        "6+ months"
      ),
      preventiveActions: this._extractPreventiveActions(lines),
      confidenceScore: this._calculateConfidenceScore(context),
      predictedTimeline: this._generatePredictedTimeline(context),
    };
  }

  _extractTimeframeRisks(lines, timeframe, defaultTime) {
    const risks = [];
    let inSection = false;

    for (const line of lines) {
      const lowerLine = line.toLowerCase();

      if (lowerLine.includes(timeframe) || lowerLine.includes(defaultTime)) {
        inSection = true;
        continue;
      }

      if (inSection) {
        if (line.match(/^\d+\./) || line.includes("-")) {
          risks.push(line.trim());
        } else if (line.trim() === "" && risks.length > 0) {
          break;
        }
      }
    }

    return risks;
  }

  _extractPreventiveActions(lines) {
    return lines
      .filter(
        (line) =>
          line.toLowerCase().includes("recommendation") ||
          line.toLowerCase().includes("prevent") ||
          line.toLowerCase().includes("action")
      )
      .map((line) =>
        line.replace(/^(recommendation|prevent|action)[:\s]*/i, "").trim()
      )
      .filter((action) => action.length > 0);
  }

  _calculateConfidenceScore(context) {
    const patternCount = context.currentPatterns.length;
    const projectCount = context.projectHealth.length;

    let score = Math.min(90, patternCount * 10 + projectCount * 5);

    const highSeverityPatterns = context.currentPatterns.filter(
      (p) => p.severity === "high" || p.severity === "critical"
    ).length;

    if (highSeverityPatterns > 0) score += 5;

    return Math.min(95, score);
  }

  _generatePredictedTimeline(context) {
    const timeline = [];

    context.timeline.immediate.forEach((item) => {
      timeline.push({
        timeframe: "immediate",
        issue: `${item.pattern} problem`,
        probability: "high",
        impact: item.severity,
      });
    });

    context.timeline["short-term"].forEach((item) => {
      timeline.push({
        timeframe: "short-term",
        issue: `${item.pattern} escalation`,
        probability: "medium",
        impact: item.severity,
      });
    });

    return timeline;
  }

  _getMockPredictions(context) {
    const immediateRisks = [];
    const shortTermRisks = [];
    const longTermRisks = [];

    context.currentPatterns.forEach((pattern) => {
      if (pattern.type === "version-mismatch") {
        immediateRisks.push(
          "Compatibility errors between services using different @supabase/supabase-js versions"
        );
        shortTermRisks.push(
          "Possible production failures during simultaneous deployments"
        );
      }

      if (pattern.type === "shared-dependency") {
        shortTermRisks.push(
          "Increased maintenance time from updating multiple projects"
        );
        longTermRisks.push("Accumulated technical debt from logic duplication");
      }

      if (pattern.type === "skill-gap") {
        immediateRisks.push("Difficulty resolving complex SSR problems");
        longTermRisks.push("Delays in new developments requiring SSR");
      }
    });

    return {
      immediateRisks,
      shortTermRisks,
      longTermRisks,
      preventiveActions: [
        "Establish dependency versioning standards",
        "Create documentation for common problem solutions",
        "Implement weekly technical sync meetings",
      ],
      confidenceScore: 75,
      predictedTimeline: [
        {
          timeframe: "immediate",
          issue: "Authentication inconsistencies between projects",
          probability: "high",
          impact: "medium",
        },
      ],
    };
  }

  _structurePredictions(predictions, originalPatterns) {
    return {
      predictions,
      basedOnPatterns: originalPatterns.length,
      generatedAt: new Date().toISOString(),
      summary: {
        totalRisks:
          predictions.immediateRisks.length +
          predictions.shortTermRisks.length +
          predictions.longTermRisks.length,
        highestProbability: this._findHighestProbability(predictions),
        recommendedFocus: this._getRecommendedFocus(predictions),
      },
    };
  }

  _findHighestProbability(predictions) {
    if (predictions.immediateRisks.length > 0) return "immediate";
    if (predictions.shortTermRisks.length > 0) return "short-term";
    return "long-term";
  }

  _getRecommendedFocus(predictions) {
    if (predictions.immediateRisks.length >= 2) return "risk-mitigation";
    if (predictions.longTermRisks.length > predictions.immediateRisks.length)
      return "strategic-planning";
    return "continuous-improvement";
  }
}
