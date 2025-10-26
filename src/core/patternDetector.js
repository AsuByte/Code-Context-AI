import * as vscode from "vscode";
import path from "path";

export class PatternDetector {
  constructor() {
    this.duplicatePatterns = [];
  }

  async findDuplicateCode(projects) {
    const configDuplicates = await this._findConfigDuplicates(projects);
    const dependencyPatterns = await this._analyzeDependencies(projects);

    const allPatterns = [...configDuplicates, ...dependencyPatterns];
    return allPatterns;
  }

  async _findConfigDuplicates(projects) {
    const patterns = [];

    const configFiles = [
      "package.json",
      ".env",
      "docker-compose.yml",
      "tsconfig.json",
    ];

    for (const configFile of configFiles) {
      const fileContents = [];

      for (const project of projects) {
        if (await this._fileExists(project.path, configFile)) {
          const content = await this._readFile(project.path, configFile);
          fileContents.push({
            project: project.name,
            content: content,
            file: configFile,
          });
        }
      }

      if (fileContents.length >= 2) {
        patterns.push({
          type: "config-duplicate",
          file: configFile,
          projects: fileContents.map((f) => f.project),
          message: `${fileContents.length} projects share ${configFile}`,
        });
      }
    }

    return patterns;
  }

  async _analyzeDependencies(projects) {
    const patterns = [];
    const dependencyMap = new Map();

    for (const project of projects) {
      if (
        project.type !== "unknown" &&
        !project.type.includes("node-project")
      ) {
        try {
          const packageJson = await this._readPackageJson(project.path);
          const deps = {
            ...packageJson.dependencies,
            ...packageJson.devDependencies,
          };

          for (const [dep, version] of Object.entries(deps)) {
            if (!dependencyMap.has(dep)) {
              dependencyMap.set(dep, []);
            }
            dependencyMap.get(dep).push({
              project: project.name,
              version: version,
              type: project.type,
            });
          }
        } catch (error) {}
      }
    }

    for (const [dep, usages] of dependencyMap.entries()) {
      if (usages.length >= 2) {
        patterns.push({
          type: "shared-dependency",
          dependency: dep,
          projects: usages,
          message: `${usages.length} projects use ${dep}`,
        });

        const versions = [...new Set(usages.map((u) => u.version))];
        if (versions.length > 1) {
          patterns.push({
            type: "version-mismatch",
            dependency: dep,
            versions: versions,
            projects: usages,
            message: `${dep} has ${
              versions.length
            } different versions (${versions.join(", ")})`,
          });
        }

        const stacks = [...new Set(usages.map((u) => u.type))];
        if (
          stacks.length > 1 &&
          stacks.some((s) => s.includes("frontend")) &&
          stacks.some((s) => s.includes("backend"))
        ) {
          patterns.push({
            type: "cross-stack-dependency",
            dependency: dep,
            stacks: stacks,
            message: `${dep} used in both frontend and backend`,
          });
        }
      }
    }

    return patterns;
  }

  async _fileExists(folderPath, fileName) {
    try {
      const fileUri = vscode.Uri.file(path.join(folderPath, fileName));
      await vscode.workspace.fs.stat(fileUri);
      return true;
    } catch {
      return false;
    }
  }

  async _readFile(folderPath, fileName) {
    try {
      const fileUri = vscode.Uri.file(path.join(folderPath, fileName));
      const content = await vscode.workspace.fs.readFile(fileUri);
      return Buffer.from(content).toString("utf8");
    } catch {
      return null;
    }
  }

  async _readPackageJson(folderPath) {
    try {
      const content = await this._readFile(folderPath, "package.json");
      return JSON.parse(content);
    } catch {
      return {};
    }
  }
}
