import * as dotenv from 'dotenv';
dotenv.config();

export class GroqClient {
  constructor() {
    this.apiKey = process.env.CODE_CONTEXT_AI;
    this.baseURL = process.env.GROQ_BASE_URL;
    this.model = process.env.GROQ_MODEL;
  }

  async analyzeImpact(prompt) {
    return this._makeAPIRequest(
      prompt,
      "software architect skilled in technical impact analysis"
    );
  }

  async predictProblems(prompt) {
    return this._makeAPIRequest(
      prompt,
      "software architect skilled in predicting technical problems",
      0.4
    );
  }

  async analyzeTradeoffs(prompt) {
    return this._makeAPIRequest(
      prompt,
      "software architect skilled in analyzing trade-offs between single-repo and multi-repo architectures"
    );
  }

  async analyzeCode(prompt) {
    return this._makeAPIRequest(
      prompt,
      "code analysis expert who detects duplication and redesign of functionality",
      0.3,
      600
    );
  }

  async _makeAPIRequest(
    prompt,
    systemRole,
    temperature = 0.3,
    maxTokens = 800
  ) {
    try {
      const requestBody = {
        model: this.model,
        messages: [
          { role: "system", content: `You are a ${systemRole}.` },
          { role: "user", content: prompt },
        ],
        temperature,
        max_tokens: maxTokens,
      };

      const response = await fetch(this.baseURL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      throw error;
    }
  }

  parseAIResponse(aiText) {
    const lines = aiText.split("\n").filter((line) => line.trim());

    const problemLine = lines.find((line) => line.includes("PROBLEM:"));
    const impactLine = lines.find((line) => line.includes("IMPACT:"));
    const solutionLine = lines.find((line) => line.includes("SOLUTION:"));

    const title = problemLine
      ? problemLine.replace("PROBLEM:", "").trim()
      : "AI Analysis";
    const reasoning = impactLine
      ? impactLine.replace("IMPACT:", "").trim()
      : "AI analysis";
    const action = solutionLine
      ? solutionLine.replace("SOLUTION:", "").trim()
      : "Review recommendation";

    const recommendations = [
      {
        type: "groq-analysis",
        title: `🤖 ${title}`,
        description: "Groq AI analysis based on code patterns",
        impact: "HIGH",
        effort: "MEDIUM",
        priority: 1,
        action: action,
        reasoning: reasoning,
        source: "Groq AI (Llama 3)",
      },
    ];

    return {
      recommendations,
      summary: {
        totalRecommendations: 1,
        highImpactItems: 1,
        quickWins: 0,
        overallPriority: "HIGH",
      },
    };
  }

  parsePredictionResponse(aiResponse, context) {
    const lines = aiResponse.split("\n").filter((line) => line.trim());

    return {
      immediateRisks: this._extractRisksByTimeframe(
        lines,
        "immediate",
        "2 weeks",
        "short term"
      ),
      shortTermRisks: this._extractRisksByTimeframe(
        lines,
        "medium term",
        "1-3 months"
      ),
      longTermRisks: this._extractRisksByTimeframe(
        lines,
        "long term",
        "6+ months"
      ),
      preventiveActions: this._extractPreventiveActions(lines),
      confidenceScore: this._calculateConfidenceScore(context),
      predictedTimeline: this._generatePredictedTimeline(context),
      rawAnalysis: aiResponse,
    };
  }

  _extractRisksByTimeframe(lines, ...timeframeKeywords) {
    const risks = [];
    let inTimeframeSection = false;
    let collectedLines = [];

    for (const line of lines) {
      const lowerLine = line.toLowerCase();

      if (timeframeKeywords.some((keyword) => lowerLine.includes(keyword))) {
        inTimeframeSection = true;
        collectedLines = [];
        continue;
      }

      if (inTimeframeSection) {
        if (this._isSectionBreak(line)) break;

        if (
          line.trim() &&
          !line.startsWith("|--") &&
          !line.startsWith("|---") &&
          !line.match(/^\|.*\|$/) &&
          line.length > 10
        ) {
          collectedLines.push(line.trim());
        }
      }
    }

    collectedLines.forEach((line) => {
      if (this._isSubstantialRiskLine(line)) {
        risks.push(this._cleanTextLine(line));
      }
    });

    return risks.slice(0, 5);
  }

  _extractPreventiveActions(lines) {
    const actions = [];
    let inActionsSection = false;

    for (const line of lines) {
      const lowerLine = line.toLowerCase();

      if (
        lowerLine.includes("preventive") ||
        lowerLine.includes("recommendation") ||
        lowerLine.includes("action")
      ) {
        inActionsSection = true;
        continue;
      }

      if (inActionsSection) {
        if (this._isSectionBreak(line)) break;
        if (this._isActionLine(line)) {
          actions.push(this._cleanActionLine(line));
        }
      }
    }

    if (actions.length === 0) {
      lines.forEach((line) => {
        if (this._isActionLine(line)) {
          actions.push(this._cleanActionLine(line));
        }
      });
    }

    return actions.slice(0, 8);
  }

  _isSectionBreak(line) {
    const lowerLine = line.toLowerCase();
    return (
      lowerLine.includes("long term") ||
      lowerLine.includes("medium term") ||
      lowerLine.includes("immediate") ||
      lowerLine.includes("preventive") ||
      lowerLine.includes("recommendation") ||
      lowerLine.includes("---") ||
      lowerLine.includes("###") ||
      lowerLine.includes("**")
    );
  }

  _isSubstantialRiskLine(line) {
    const excludedPatterns = [
      /^[\|\- ]+$/,
      /^[A-Za-z]+\s*\|/,
      /^\-+$/,
      /^\!\[/,
      /^\#/,
      /^\d+\.\s*$/,
    ];

    return (
      !excludedPatterns.some((pattern) => pattern.test(line)) &&
      line.length > 20 &&
      !line.includes("---") &&
      !line.includes("===")
    );
  }

  _isActionLine(line) {
    const actionIndicators = [
      "implement",
      "create",
      "establish",
      "document",
      "automate",
      "review",
      "improve",
      "optimize",
      "train",
      "audit",
    ];

    const cleanLine = line.toLowerCase();
    return (
      actionIndicators.some((indicator) => cleanLine.includes(indicator)) &&
      line.length > 15 &&
      !line.startsWith("|") &&
      !line.includes("---")
    );
  }

  _cleanTextLine(line) {
    return line
      .replace(/^\|\s*/, "")
      .replace(/\s*\|\s*/g, " - ")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/`(.*?)`/g, "$1")
      .replace(/\-\-\-+/g, "")
      .trim();
  }

  _cleanActionLine(line) {
    return line
      .replace(/^[\d\-•]\s*/, "")
      .replace(/^\[[x ]\]\s*/, "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .trim();
  }

  _calculateConfidenceScore(context) {
    const patterns = context.patterns || [];
    const projects = context.projects || [];

    let score = 50;
    if (patterns.length > 0) score += 20;
    if (projects.length > 1) score += 15;
    if (patterns.some((p) => p.type === "version-mismatch")) score += 15;

    return Math.min(95, score);
  }

  _generatePredictedTimeline(context) {
    const patterns = context.patterns || [];

    if (patterns.some((p) => p.type === "version-mismatch")) {
      return "2-4 weeks for critical fixes";
    }
    if (patterns.some((p) => p.type === "shared-dependency")) {
      return "1-3 months for optimization";
    }

    return "3-6 months for general improvements";
  }

  getMockAIAnalysis(context) {
    const patterns = context.patterns || [];
    const hasVersionMismatch = patterns.some(
      (p) => p.type === "version-mismatch"
    );
    const hasSharedDeps = patterns.some((p) => p.type === "shared-dependency");

    const recommendations = [];

    if (hasVersionMismatch) {
      recommendations.push({
        type: "ai-dependency-sync",
        title: "⛔ AI Priority: Fix Version Inconsistency",
        description:
          "AI detected version mismatch that could cause runtime errors",
        impact: "HIGH",
        effort: "LOW",
        priority: 1,
        action: "Synchronize dependency versions immediately",
        reasoning: "AI analysis shows this prevents production issues",
      });
    }

    if (hasSharedDeps) {
      recommendations.push({
        type: "ai-architecture",
        title: "⚠️ AI Suggestion: Optimize Shared Code",
        description: "AI identified opportunity for shared libraries",
        impact: "MEDIUM",
        effort: "HIGH",
        priority: 2,
        action: "Consider extracting shared dependencies",
        reasoning: "AI predicts 30% reduction in maintenance time",
      });
    }

    return {
      recommendations,
      summary: {
        totalRecommendations: recommendations.length,
        highImpactItems: recommendations.filter((r) => r.impact === "HIGH")
          .length,
        quickWins: recommendations.filter((r) => r.effort === "LOW").length,
        overallPriority: recommendations.some((r) => r.impact === "HIGH")
          ? "HIGH"
          : "MEDIUM",
      },
    };
  }

  buildAnalysisPrompt(context) {
    return `Analyze these code issues:
    Projects: ${context.projects.map((p) => p.name).join(", ")}
    Problems: ${context.patterns.map((p) => p.description).join("; ")}
    Give a brief recommendation.`;
  }
}
