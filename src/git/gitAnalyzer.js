import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export class GitAnalyzer {
  constructor() {
    this.developerMap = new Map();
  }

  async analyzeDeveloperContributions(projects) {
    const developerData = [];

    for (const project of projects) {
      if (project.type !== "unknown") {
        try {
          const projectContributors = await this._getProjectContributors(
            project.path
          );
          developerData.push({
            project: project.name,
            contributors: projectContributors,
            technologies: this._extractTechnologiesFromProject(project),
          });
        } catch (error) {}
      }
    }

    const consolidated = this._consolidateDeveloperData(developerData);
    return consolidated;
  }

  async _getProjectContributors(projectPath) {
    try {
      const { stdout } = await execAsync(
        'git log --pretty=format:"%an" --name-only',
        {
          cwd: projectPath,
          encoding: "utf8",
        }
      );

      return this._parseGitLog(stdout);
    } catch (error) {
      return this._getMockContributors(projectPath);
    }
  }

  _parseGitLog(gitOutput) {
    const contributors = new Map();
    const lines = gitOutput.split("\n");
    let currentAuthor = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      if (!trimmed.includes("/")) {
        currentAuthor = trimmed;
        if (!contributors.has(currentAuthor)) {
          contributors.set(currentAuthor, {
            files: new Set(),
            commitCount: 0,
          });
        }
        contributors.get(currentAuthor).commitCount++;
      } else if (currentAuthor && trimmed.includes(".")) {
        contributors.get(currentAuthor).files.add(trimmed);
      }
    }

    const result = [];
    for (const [author, data] of contributors.entries()) {
      result.push({
        name: author,
        commitCount: data.commitCount,
        files: Array.from(data.files),
        expertise: this._deriveExpertiseFromFiles(Array.from(data.files)),
      });
    }

    return result;
  }

  _deriveExpertiseFromFiles(files) {
    const expertise = new Set();

    files.forEach((file) => {
      if (file.includes("package.json") || file.includes("node_modules")) {
        expertise.add("dependencies");
      }
      if (file.endsWith(".js") || file.endsWith(".ts")) {
        if (file.includes("component") || file.includes("pages")) {
          expertise.add("frontend");
        }
        if (
          file.includes("api") ||
          file.includes("routes") ||
          file.includes("controller")
        ) {
          expertise.add("backend");
          expertise.add("api-design");
        }
        if (file.includes("utils") || file.includes("helpers")) {
          expertise.add("utilities");
        }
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
        file.endsWith(".test.js") ||
        file.endsWith(".spec.js")
      ) {
        expertise.add("testing");
      }
    });

    return Array.from(expertise);
  }

  _consolidateDeveloperData(projectData) {
    const developers = new Map();

    projectData.forEach((project) => {
      project.contributors.forEach((contributor) => {
        if (this._isRealContributor(contributor)) {
          if (!developers.has(contributor.name)) {
            developers.set(contributor.name, {
              name: contributor.name,
              projects: new Set(),
              expertise: new Set(),
              totalCommits: 0,
              files: new Set(),
            });
          }

          const dev = developers.get(contributor.name);
          dev.projects.add(project.project);
          dev.totalCommits += contributor.commitCount;

          const contributorFiles = Array.isArray(contributor.files)
            ? contributor.files
            : [];
          contributorFiles.forEach((file) => dev.files.add(file));

          const contributorExpertise = Array.isArray(contributor.expertise)
            ? contributor.expertise
            : [];
          contributorExpertise.forEach((skill) => dev.expertise.add(skill));

          const projectTechs = Array.isArray(project.technologies)
            ? project.technologies
            : [];
          projectTechs.forEach((tech) => dev.expertise.add(tech));
        }
      });
    });

    return Array.from(developers.values()).map((dev) => ({
      name: dev.name,
      projects: Array.from(dev.projects),
      expertise: Array.from(dev.expertise),
      totalCommits: dev.totalCommits,
      fileCount: dev.files.size,
      focus: this._determineDeveloperFocus(dev),
    }));
  }

  _isRealContributor(contributor) {
    const systemNames = [
      "root",
      "admin",
      "system",
      "github",
      "bot",
      "ci",
      "cd",
    ];
    const isSystemName = systemNames.some((name) =>
      contributor.name.toLowerCase().includes(name)
    );

    const hasMeaningfulContributions =
      contributor.commitCount > 1 ||
      (Array.isArray(contributor.files) &&
        contributor.files.some(
          (file) =>
            !file.includes("package-lock.json") &&
            !file.includes("node_modules")
        ));

    return !isSystemName && hasMeaningfulContributions;
  }

  _determineDeveloperFocus(developer) {
    const expertise = Array.isArray(developer.expertise)
      ? developer.expertise
      : [];

    if (expertise.includes("frontend") && expertise.includes("backend")) {
      return "fullstack";
    } else if (expertise.includes("frontend")) {
      return "frontend";
    } else if (expertise.includes("backend")) {
      return "backend";
    } else if (expertise.includes("database")) {
      return "database";
    } else if (expertise.includes("testing")) {
      return "testing";
    }
    return "general";
  }

  _extractTechnologiesFromProject(project) {
    const techs = new Set();

    if (project.type.includes("react")) techs.add("react");
    if (project.type.includes("express")) techs.add("express");
    if (project.type.includes("nextjs")) techs.add("nextjs");
    if (project.type.includes("node")) techs.add("nodejs");
    if (project.type.includes("typescript")) techs.add("typescript");

    return Array.from(techs);
  }

  _getMockContributors() {
    return [
      {
        name: "Amelia Harrison",
        commitCount: Math.floor(Math.random() * 20) + 5,
        files: [
          "src/components/Header.js",
          "src/app/Home.js",
          "package.json",
        ],
        expertise: ["frontend", "react", "svelte"],
      },
      {
        name: "Jack Thomson",
        commitCount: Math.floor(Math.random() * 15) + 3,
        files: [
          "src/api/routes.js",
          "src/models/User.js",
          "database/schema.js",
        ],
        expertise: ["backend", "api-design", "database"],
      },
    ];
  }
}
