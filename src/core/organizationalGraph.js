import * as vscode from "vscode";
import path from "path";
import { GitAnalyzer } from "../git/gitAnalyzer.js";

export class OrganizationalGraph {
  constructor() {
    this.knowledgeGraph = new Map();
  }

  async buildKnowledgeGraph(projects) {
    const gitAnalyzer = new GitAnalyzer();
    const developerData = await gitAnalyzer.analyzeDeveloperContributions(
      projects
    );
    const analysis = this._analyzeKnowledgeGaps(developerData, projects);

    return {
      team: developerData,
      risks: analysis.risks,
      recommendations: analysis.recommendations,
    };
  }

  _analyzeKnowledgeGaps(team, projects) {
    const risks = [];
    const recommendations = [];

    const teamArray = Array.isArray(team) ? team : [];
    const requiredSkills = this._getRequiredSkills(projects);
    const currentSkills = new Set(
      teamArray.flatMap((member) =>
        Array.isArray(member.expertise) ? member.expertise : []
      )
    );

    const missingSkills = requiredSkills.filter(
      (skill) => !currentSkills.has(skill)
    );

    if (missingSkills.length > 0) {
      risks.push({
        type: "skill-gap",
        missing: missingSkills,
        message: `Missing skills: ${missingSkills.join(", ")}`,
        severity: "medium",
      });

      recommendations.push({
        type: "training",
        message: `Consider learning: ${missingSkills.join(", ")}`,
      });
    }

    if (team.length === 1) {
      risks.push({
        type: "single-point-failure",
        message: "Only one team member identified",
        severity: "high",
      });

      recommendations.push({
        type: "knowledge-sharing",
        message: "Consider documenting processes and cross-training",
      });
    }

    return { risks, recommendations };
  }

  _getRequiredSkills(projects) {
    const skills = new Set();

    projects.forEach((project) => {
      if (project.type.includes("react")) skills.add("react");
      if (project.type.includes("node")) skills.add("nodejs");
      if (project.type.includes("database")) skills.add("database-design");
      if (project.type.includes("express")) skills.add("api-design");
      if (project.type.includes("nextjs")) skills.add("ssr");
      if (project.type.includes("typescript")) skills.add("typescript");
    });

    return Array.from(skills);
  }

  async suggestReviewersForProject(project) {
    if (!this.team || this.team.length === 0) {
      return [
        {
          name: "No team data",
          match: "0%",
          reason: "Run organizational analysis first",
        },
      ];
    }

    const keyFiles = await this._getProjectKeyFiles(project.path);
    const requiredExpertise = this._getExpertiseFromFiles(
      keyFiles,
      project.type
    );

    return this._suggestReviewers(project.type, keyFiles, requiredExpertise);
  }

  async _getProjectKeyFiles(projectPath) {
    try {
      const keyFiles = [];

      const filePatterns = [
        "**/*.{js,jsx,ts,tsx,json,md}",
        "src/**/*",
        "pages/**/*",
        "components/**/*",
        "app/**/*",
        "api/**/*",
        "routes/**/*",
        "models/**/*",
        "utils/**/*",
        "lib/**/*",
        "hooks/**/*",
        "styles/**/*",
      ];

      for (const pattern of filePatterns) {
        try {
          const files = await vscode.workspace.findFiles(
            new vscode.RelativePattern(projectPath, pattern),
            "**/node_modules/**"
          );

          files.forEach((file) => {
            if (
              !file.fsPath.includes("node_modules") &&
              !file.fsPath.includes(".git") &&
              this._isCodeFile(file.fsPath)
            ) {
              keyFiles.push(file.fsPath);
            }
          });
        } catch (patternError) {
          continue;
        }
      }

      const uniqueFiles = [...new Set(keyFiles)];
      return uniqueFiles.slice(0, 30);
    } catch (error) {
      return [];
    }
  }

  _isCodeFile(filePath) {
    const codeExtensions = [
      ".js",
      ".jsx",
      ".ts",
      ".tsx",
      ".py",
      ".java",
      ".go",
      ".rs",
    ];
    const configExtensions = [".json", ".lock", ".log", ".md", ".txt"];

    const extension = path.extname(filePath).toLowerCase();
    return (
      codeExtensions.includes(extension) &&
      !configExtensions.includes(extension)
    );
  }

  _suggestReviewers(projectType, keyFiles = [], requiredExpertise = []) {
    if (!this.team || this.team.length === 0) {
      return [
        {
          name: "No team data",
          match: "0%",
          reason: "Run organizational analysis first",
        },
      ];
    }

    const expertise =
      requiredExpertise.length > 0
        ? requiredExpertise
        : this._getExpertiseFromFiles(keyFiles, projectType);

    const suggestions = [];

    this.team.forEach((developer) => {
      if (this._isValidDeveloper(developer)) {
        const matchScore = this._calculateMatchScore(developer, expertise);

        if (matchScore > 0.1) {
          suggestions.push({
            name: developer.name,
            match: `${Math.round(matchScore * 100)}%`,
            reason: this._getMatchReason(developer, expertise),
            expertise: (developer.expertise || []).slice(0, 3),
            projects: developer.projects?.length || 0,
            commitCount: developer.totalCommits || 0,
          });
        }
      }
    });

    return suggestions.sort(
      (a, b) => parseFloat(b.match) - parseFloat(a.match)
    );
  }

  _isValidDeveloper(developer) {
    if (!developer || !developer.name) return false;

    const invalidNames = [
      ".gitignore",
      "package.json",
      "node_modules",
      ".env",
      ".git",
    ];
    const isInvalid = invalidNames.some((name) =>
      developer.name.toLowerCase().includes(name.toLowerCase())
    );

    return !isInvalid && developer.name.length > 1;
  }

  _getExpertiseFromFiles(keyFiles, projectType) {
    const expertise = new Set();

    keyFiles.forEach((file) => {
      if (
        file.includes("component") ||
        file.endsWith(".jsx") ||
        file.endsWith(".tsx")
      ) {
        expertise.add("frontend");
        expertise.add("react");
      }
      if (
        file.includes("api") ||
        file.includes("routes") ||
        file.includes("controller")
      ) {
        expertise.add("backend");
        expertise.add("api-design");
      }
      if (
        file.includes("database") ||
        file.includes("model") ||
        file.includes("schema")
      ) {
        expertise.add("database");
      }
      if (
        file.includes("test") ||
        file.includes(".test.") ||
        file.includes(".spec.")
      ) {
        expertise.add("testing");
      }
      if (
        file.includes("utils") ||
        file.includes("helpers") ||
        file.includes("lib")
      ) {
        expertise.add("utilities");
      }
    });

    if (projectType.includes("frontend") || projectType.includes("react")) {
      expertise.add("frontend");
    }
    if (
      projectType.includes("backend") ||
      projectType.includes("express") ||
      projectType.includes("node")
    ) {
      expertise.add("backend");
    }
    if (projectType.includes("database") || projectType.includes("supabase")) {
      expertise.add("database");
    }

    return Array.from(expertise);
  }

  _calculateMatchScore(developer, requiredExpertise) {
    if (!requiredExpertise.length) return 0.5;

    const developerSkills = new Set(developer.expertise);
    const matchingSkills = requiredExpertise.filter((skill) =>
      developerSkills.has(skill)
    );

    return matchingSkills.length / requiredExpertise.length;
  }

  _getMatchReason(developer, requiredExpertise) {
    const matchingSkills = developer.expertise.filter((skill) =>
      requiredExpertise.includes(skill)
    );

    if (matchingSkills.length > 0) {
      return `Expert in: ${matchingSkills.slice(0, 2).join(", ")}`;
    }

    return "General project knowledge";
  }

  _generateMockKnowledge(projects, patterns) {
    const mockTeam = [
      {
        name: "Fullstack Developer",
        expertise: this._deriveExpertiseFromProjects(projects),
        projects: projects.map((p) => p.name),
        skills: this._deriveSkillsFromPatterns(patterns),
      },
    ];

    return mockTeam;
  }

  _deriveExpertiseFromProjects(projects) {
    const expertise = new Set();

    projects.forEach((project) => {
      if (project.type.includes("react") || project.type.includes("nextjs")) {
        expertise.add("react");
        expertise.add("frontend");
      }
      if (
        project.type.includes("express") ||
        project.type.includes("backend")
      ) {
        expertise.add("nodejs");
        expertise.add("backend");
        expertise.add("api-design");
      }
      if (project.type.includes("supabase")) {
        expertise.add("database");
        expertise.add("auth");
      }
    });

    return Array.from(expertise);
  }

  _deriveSkillsFromPatterns(patterns) {
    const skills = new Set();

    patterns.forEach((pattern) => {
      if (pattern.type === "shared-dependency") {
        skills.add(`${pattern.dependency}-integration`);
      }
      if (pattern.type === "version-mismatch") {
        skills.add("dependency-management");
        skills.add("version-synchronization");
      }
      if (pattern.type === "cross-stack-dependency") {
        skills.add("fullstack-architecture");
      }
    });

    return Array.from(skills);
  }
}
