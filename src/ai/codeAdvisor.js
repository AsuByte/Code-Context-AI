import { GroqClient } from "./groqClient.js";
import * as fs from "fs/promises";
import * as path from "path";

export class CodeAdvisor {
  constructor() {
    this.groqClient = new GroqClient();
  }

  async analyzeProjectCode(projects, patterns) {
    const allAnalysis = [];

    for (const project of projects) {
      if (project.files && project.files.length > 0) {
        const codeFiles = this.filterCodeFiles(project.files).slice(0, 3);

        for (const filePath of codeFiles) {
          try {
            const analysis = await this.analyzeFile(
              filePath,
              projects,
              patterns,
              project.name
            );
            if (analysis && analysis.suggestions.isReinvention) {
              allAnalysis.push(analysis);
            }
          } catch (error) {}
        }
      }
    }

    return {
      reinventionsFound: allAnalysis.length,
      highPriority: allAnalysis.filter((a) => a.summary.priority === "high"),
      allAnalysis: allAnalysis,
    };
  }

  filterCodeFiles(files) {
    const codeExtensions = [
      ".js",
      ".ts",
      ".jsx",
      ".tsx",
      ".vue",
      ".py",
      ".java",
    ];
    const excludedDirs = ["node_modules", ".git", "dist", "build"];

    return files.filter((filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      const dirs = filePath.split(path.sep);

      return (
        codeExtensions.includes(ext) &&
        !excludedDirs.some((dir) => dirs.includes(dir))
      );
    });
  }

  async analyzeFile(filePath, projects, patterns, projectName) {
    try {
      const content = await fs.readFile(filePath, "utf8");

      if (content.length > 5000 || content.length < 10) {
        return null;
      }

      const analysis = await this.detectReinvention(
        content,
        projects,
        patterns
      );

      return {
        ...analysis,
        file: path.basename(filePath),
        project: projectName,
        filePath: filePath,
      };
    } catch (error) {
      return null;
    }
  }

  async detectReinvention(currentCode, projects, patterns) {
    const analysisContext = this.buildReinventionContext(
      currentCode,
      projects,
      patterns
    );
    const suggestions = await this.analyzeWithAI(analysisContext);
    return this.structureSuggestions(suggestions, currentCode);
  }

  buildReinventionContext(currentCode, projects, patterns) {
    const codeAnalysis = this.analyzeCodeStructure(currentCode);

    return {
      currentCode: {
        type: codeAnalysis.type,
        purpose: codeAnalysis.purpose,
        complexity: codeAnalysis.complexity,
        dependencies: codeAnalysis.dependencies,
        functions: codeAnalysis.functions,
        size: currentCode.length,
      },
      existingSolutions: this.findExistingSolutions(
        projects,
        patterns,
        codeAnalysis
      ),
      organizationalPatterns: this.extractOrgPatterns(patterns),
      recommendationContext: this.buildRecommendationContext(projects),
    };
  }

  analyzeCodeStructure(code) {
    return {
      type: this.analyzeCodeType(code),
      purpose: this.inferCodePurpose(code),
      complexity: this.assessComplexity(code),
      dependencies: this.extractDependencies(code),
      functions: this.extractFunctionNames(code),
    };
  }

  extractFunctionNames(code) {
    const functionPatterns = [
      /function\s+(\w+)/g,
      /const\s+(\w+)\s*=\s*\([^)]*\)\s*=>/g,
      /let\s+(\w+)\s*=\s*\([^)]*\)\s*=>/g,
      /async\s+function\s+(\w+)/g,
    ];

    const functions = [];
    functionPatterns.forEach((pattern) => {
      let match;
      while ((match = pattern.exec(code)) !== null) {
        functions.push(match[1]);
      }
    });

    return functions.slice(0, 3);
  }

  analyzeCodeType(code) {
    if (code.includes("function") && code.includes("return"))
      return "utility-function";
    if (code.includes("class") && code.includes("constructor")) return "class";
    if (code.includes("const") && code.includes("=") && code.includes("=>"))
      return "component";
    if (code.includes("app.get") || code.includes("app.post"))
      return "api-endpoint";
    if (code.includes("useState") || code.includes("useEffect"))
      return "react-hook";
    if (code.includes("router.")) return "routing";
    if (code.includes("schema") || code.includes("validate"))
      return "validation";
    return "generic-code";
  }

  inferCodePurpose(code) {
    const purposeIndicators = {
      authentication: ["auth", "login", "jwt", "token", "session", "password"],
      database: [
        "query",
        "select",
        "insert",
        "update",
        "db",
        "database",
        "model",
      ],
      api: ["fetch", "axios", "endpoint", "route", "api", "controller"],
      validation: ["validate", "schema", "zod", "yup", "validation"],
      ui: ["render", "component", "jsx", "return (<div>", "html", "css"],
      utility: ["util", "helper", "format", "parse", "transform"],
    };

    const lowerCode = code.toLowerCase();
    for (const [purpose, indicators] of Object.entries(purposeIndicators)) {
      if (indicators.some((indicator) => lowerCode.includes(indicator))) {
        return purpose;
      }
    }
    return "unknown";
  }

  assessComplexity(code) {
    const lines = code.split("\n").length;
    const functions = (
      code.match(/function|const\s+\w+\s*=\s*\(|let\s+\w+\s*=\s*\(/g) || []
    ).length;

    if (lines > 100 || functions > 5) return "high";
    if (lines > 30 || functions > 2) return "medium";
    return "low";
  }

  extractDependencies(code) {
    const dependencies = [];
    const depPatterns = [
      /from\s+['"]([^'"]+)['"]/g,
      /require\(['"]([^'"]+)['"]\)/g,
      /import.*from\s+['"]([^'"]+)['"]/g,
    ];

    depPatterns.forEach((pattern) => {
      let match;
      while ((match = pattern.exec(code)) !== null) {
        dependencies.push(match[1]);
      }
    });

    return dependencies;
  }

  findExistingSolutions(patterns, codeAnalysis) {
    const solutions = [];

    const sharedDeps = patterns.filter((p) => p.type === "shared-dependency");
    sharedDeps.forEach((dep) => {
      if (this.isRelevantDependency(dep, codeAnalysis.dependencies)) {
        solutions.push({
          type: "shared-dependency",
          description: dep.message,
          location: "multiple-projects",
          reusePotential: "high",
        });
      }
    });

    const configDups = patterns.filter((p) => p.type === "config-duplicate");
    configDups.forEach((config) => {
      solutions.push({
        type: "configuration",
        description: config.message,
        location: "cross-project",
        reusePotential: "medium",
      });
    });

    return solutions;
  }

  isRelevantDependency(dependencyPattern, currentDependencies) {
    const depName = dependencyPattern.description.toLowerCase();
    return currentDependencies.some((dep) =>
      depName.includes(dep.split("/").pop())
    );
  }

  extractOrgPatterns(patterns) {
    return patterns.map((pattern) => ({
      type: pattern.type,
      description: pattern.message,
      severity: pattern.severity || "medium",
      suggestedAction: this.getSuggestedAction(pattern.type),
    }));
  }

  getSuggestedAction(patternType) {
    const actions = {
      "shared-dependency": "Consider extracting to shared library.",
      "config-duplicate": "Centralize configuration.",
      "version-mismatch": "Synchronize versions.",
      "code-duplicate": "Extract to utilitarian function.",
    };
    return actions[patternType] || "Review implementation.";
  }

  buildRecommendationContext(projects) {
    const techStack = new Set();
    projects.forEach((project) => {
      if (project.dependencies) {
        Object.keys(project.dependencies).forEach((dep) => techStack.add(dep));
      }
    });

    return {
      availableTech: Array.from(techStack),
      projectCount: projects.length,
      projectTypes: projects.map((p) => p.type),
    };
  }

  async analyzeWithAI(context) {
    try {
      const prompt = this.buildReinventionPrompt(context);
      const aiResponse = await this.groqClient.analyzeCode(prompt);
      return this.parseAIResponse(aiResponse, context);
    } catch (error) {
      return this.getMockSuggestions(context);
    }
  }

  buildReinventionPrompt(context) {
    return `Analyze whether this code is reinventing existing functionality:

CURRENT CODE:
Type: ${context.currentCode.type}
Purpose: ${context.currentCode.purpose} 
Complexity: ${context.currentCode.complexity}
Functions: ${context.currentCode.functions.join(", ")}
Dependencies: ${context.currentCode.dependencies.join(", ")}

EXISTING SOLUTIONS:
${context.existingSolutions
  .map((sol) => `- ${sol.type}: ${sol.description}`)
  .join("\n")}

ORGANIZATIONAL PATTERNS:
${context.organizationalPatterns
  .map((p) => `- ${p.type}: ${p.description} -> ${p.suggestedAction}`)
  .join("\n")}

CONTEXT:
Technologies: ${context.recommendationContext.availableTech.join(", ")}
Projects: ${context.recommendationContext.projectCount}

Please answer briefly:
1. Reinvention? (YES/NO/POSSIBLE)
2. Specific recommendation
3. Action to be taken`;
  }

  parseAIResponse(aiResponse, context) {
    const lines = aiResponse.split("\n").filter((line) => line.trim());

    const isReinvention = this.extractReinventionFlag(lines);
    const recommendedSolution = this.extractSolution(lines);
    const specificAction = this.extractAction(lines);

    return {
      isReinvention,
      confidence: this.calculateConfidence(context),
      recommendedSolution,
      specificAction,
      existingAlternatives: this.findExistingAlternatives(context),
      estimatedSavings: this.estimateSavings(context, isReinvention),
    };
  }

  extractReinventionFlag(lines) {
    const reinventionIndicators = [
      "yes",
      "reinventing",
      "duplicating",
      "exists",
    ];
    const noReinventionIndicators = ["NO", "no", "original", "new"];

    for (const line of lines) {
      const upperLine = line.toUpperCase();
      if (reinventionIndicators.some((ind) => upperLine.includes(ind))) {
        return true;
      }
      if (noReinventionIndicators.some((ind) => upperLine.includes(ind))) {
        return false;
      }
    }
    return "possible";
  }

  extractSolution(lines) {
    const solutionLine = lines.find(
      (line) =>
        line.toLowerCase().includes("solution") ||
        line.toLowerCase().includes("recommendation") ||
        line.toLowerCase().includes("I recommend")
    );
    return solutionLine
      ? solutionLine.replace(/.*[:]\s*/, "").trim()
      : "Review existing code in the organization";
  }

  extractAction(lines) {
    const actionLine = lines.find(
      (line) =>
        line.toLowerCase().includes("action") ||
        line.toLowerCase().includes("take")
    );
    return actionLine
      ? actionLine.replace(/.*[:]\s*/, "").trim()
      : "Consult with the team";
  }

  calculateConfidence(context) {
    let score = 0;

    if (context.existingSolutions.length > 0) score += 40;
    if (context.organizationalPatterns.length > 0) score += 30;
    if (context.currentCode.complexity === "high") score += 20;
    if (context.currentCode.dependencies.length > 0) score += 10;

    return Math.min(95, score);
  }

  findExistingAlternatives(context) {
    const alternatives = [];

    if (
      context.existingSolutions.some((sol) => sol.type === "shared-dependency")
    ) {
      alternatives.push("Use existing shared dependency");
    }

    if (
      context.organizationalPatterns.some((p) => p.type === "config-duplicate")
    ) {
      alternatives.push("Reuse centralized configuration");
    }

    return alternatives;
  }

  estimateSavings(context, isReinvention) {
    if (!isReinvention) return "N/A";

    const complexityMultiplier = {
      low: 1,
      medium: 4,
      high: 8,
    };

    const hours = complexityMultiplier[context.currentCode.complexity] || 2;
    return `~${hours} hours.`;
  }

  getMockSuggestions(context) {
    const hasSharedDeps = context.existingSolutions.some(
      (sol) => sol.type === "shared-dependency"
    );

    const isComplex = context.currentCode.complexity === "high";

    return {
      isReinvention: hasSharedDeps || isComplex,
      confidence: hasSharedDeps ? 75 : isComplex ? 50 : 25,
      recommendedSolution: hasSharedDeps
        ? "Use existing shared dependencies instead of implementing new ones"
        : isComplex
        ? "Check if a similar solution exists in other projects"
        : "Code seems specific to this use case",
      specificAction: hasSharedDeps
        ? "Review existing implementations in other projects"
        : "Continue with development",
      existingAlternatives: hasSharedDeps
        ? ["Shared dependencies detected in the organization"]
        : [],
      estimatedSavings: hasSharedDeps ? "~4 hours" : "N/A",
    };
  }

  structureSuggestions(suggestions, originalCode) {
    return {
      suggestions,
      codePreview:
        originalCode.substring(0, 120) +
        (originalCode.length > 120 ? "..." : ""),
      timestamp: new Date().toISOString(),
      summary: {
        shouldReview: suggestions.isReinvention,
        priority:
          suggestions.confidence > 60
            ? "high"
            : suggestions.confidence > 30
            ? "medium"
            : "low",
        actionRequired:
          suggestions.isReinvention && suggestions.confidence > 50,
      },
    };
  }
}
