import * as vscode from "vscode";
import path from "path";

export class MultiRepoScanner {
  constructor() {
    this.scannedRepos = [];
  }

  async scanCurrentWorkspace() {
    const workspaceFolders = await this._getWorkspaceFolders();

    if (workspaceFolders.length === 0) {
      throw new Error("No workspace folders found. Open a project first.");
    }

    const allProjects = [];
    for (const folder of workspaceFolders) {
      const subProjects = await this._scanSubfolders(folder.path);
      allProjects.push(...subProjects);
    }

    if (allProjects.length === 0) {
      return workspaceFolders;
    }

    return allProjects;
  }

  async _scanSubfolders(rootPath) {
    const projects = [];

    const rootType = await this._detectProjectType(rootPath);
    if (rootType !== "unknown") {
      projects.push({
        name: path.basename(rootPath),
        path: rootPath,
        type: rootType,
        isRoot: true,
      });
    }

    const subProjects = await this._findProjectFolders(rootPath);
    projects.push(...subProjects);

    return projects;
  }

  async _findProjectFolders(rootPath, maxDepth = 3) {
    const projects = [];

    async function scanDirectory(currentPath, depth) {
      if (depth > maxDepth) return;

      try {
        const files = await vscode.workspace.fs.readDirectory(
          vscode.Uri.file(currentPath)
        );

        for (const [name, type] of files) {
          if (type === vscode.FileType.Directory) {
            const folderPath = path.join(currentPath, name);

            if (this._shouldIgnoreFolder(name)) continue;

            const projectType = await this._detectProjectType(folderPath);
            if (projectType !== "unknown") {
              projects.push({
                name: name,
                path: folderPath,
                type: projectType,
                isRoot: false,
              });
            } else {
              await scanDirectory.call(this, folderPath, depth + 1);
            }
          }
        }
      } catch (error) {}
    }

    await scanDirectory.call(this, rootPath, 0);
    return projects;
  }

  _shouldIgnoreFolder(folderName) {
    const ignoreFolders = [
      "node_modules",
      ".git",
      ".vscode",
      "dist",
      "build",
      "coverage",
      ".nyc_output",
      "tmp",
      "temp",
    ];
    return ignoreFolders.includes(folderName) || folderName.startsWith(".");
  }

  async _getWorkspaceFolders() {
    const folders = vscode.workspace.workspaceFolders;

    if (!folders) {
      return [];
    }

    const mappedFolders = [];

    for (const folder of folders) {
      const type = await this._detectProjectType(folder.uri.fsPath);
      mappedFolders.push({
        name: folder.name,
        path: folder.uri.fsPath,
        type: type,
      });
    }

    return mappedFolders;
  }

  async _detectProjectType(folderPath) {
    try {
      if (await this._hasFile(folderPath, "package.json")) {
        const packageJson = await this._readPackageJson(folderPath);
        return this._analyzeProjectByContent(packageJson, folderPath);
      }

      if (await this._hasFile(folderPath, "requirements.txt")) {
        return "python-backend";
      }

      if (await this._hasFile(folderPath, "pyproject.toml")) {
        return "python-backend";
      }

      if (await this._hasFile(folderPath, "go.mod")) {
        return "go-backend";
      }

      return "unknown";
    } catch (error) {
      return "unknown";
    }
  }

  _analyzeProjectByContent(packageJson) {
    const { dependencies = {}, devDependencies = {} } = packageJson;
    const allDeps = { ...dependencies, ...devDependencies };

    const isBackend =
      allDeps.express || allDeps["@nestjs/core"] || allDeps.fastify;
    const isFrontend =
      allDeps.react || allDeps.vue || allDeps.angular || allDeps.svelte;
    const isFullstack = allDeps.next || allDeps.nuxt;

    if (isFullstack) {
      if (allDeps.next)
        return `nextjs-fullstack (v${this._cleanVersion(allDeps.next)})`;
      if (allDeps.nuxt)
        return `nuxt-fullstack (v${this._cleanVersion(allDeps.nuxt)})`;
    }

    if (isBackend && isFrontend) {
      return "fullstack-monorepo";
    }

    if (isBackend) {
      if (allDeps.express)
        return `express-backend (v${this._cleanVersion(allDeps.express)})`;
      if (allDeps["@nestjs/core"])
        return `nestjs-backend (v${this._cleanVersion(
          allDeps["@nestjs/core"]
        )})`;
      if (allDeps.fastify)
        return `fastify-backend (v${this._cleanVersion(allDeps.fastify)})`;
      return "node-backend";
    }

    if (isFrontend) {
      if (allDeps.react)
        return `react-frontend (v${this._cleanVersion(allDeps.react)})`;
      if (allDeps.vue)
        return `vue-frontend (v${this._cleanVersion(allDeps.vue)})`;
      if (allDeps.angular)
        return `angular-frontend (v${this._cleanVersion(allDeps.angular)})`;
      if (allDeps.svelte)
        return `svelte-frontend (v${this._cleanVersion(allDeps.svelte)})`;
      return "frontend";
    }

    if (allDeps.typescript) return "typescript-library";
    if (allDeps.jest || allDeps.mocha) return "testing-library";

    return "node-project";
  }

  _analyzeNodeProject(packageJson) {
    const { dependencies = {}, devDependencies = {} } = packageJson;
    const allDeps = { ...dependencies, ...devDependencies };

    if (allDeps.express)
      return `express-backend (v${this._cleanVersion(allDeps.express)})`;
    if (allDeps["@nestjs/core"])
      return `nestjs-backend (v${this._cleanVersion(allDeps["@nestjs/core"])})`;
    if (allDeps.fastify)
      return `fastify-backend (v${this._cleanVersion(allDeps.fastify)})`;
    if (allDeps.next)
      return `nextjs-fullstack (v${this._cleanVersion(allDeps.next)})`;

    if (allDeps.react)
      return `react-frontend (v${this._cleanVersion(allDeps.react)})`;
    if (allDeps.vue)
      return `vue-frontend (v${this._cleanVersion(allDeps.vue)})`;
    if (allDeps.angular)
      return `angular-frontend (v${this._cleanVersion(allDeps.angular)})`;
    if (allDeps.svelte)
      return `svelte-frontend (v${this._cleanVersion(allDeps.svelte)})`;

    if (allDeps.vite)
      return `vite-frontend (v${this._cleanVersion(allDeps.vite)})`;
    if (allDeps["react-scripts"])
      return `react-scripts (v${this._cleanVersion(allDeps["react-scripts"])})`;
    if (allDeps.webpack)
      return `webpack-build (v${this._cleanVersion(allDeps.webpack)})`;

    return "node-project";
  }

  _cleanVersion(version) {
    if (!version) return "unknown";

    const cleaned = version.replace(/[\^~><=]*/, "");
    const versions = cleaned.split(/\s*\|\|\s*/);
    return versions[0];
  }

  async _getLatestVersion(packageName) {
    try {
      const response = await fetch(
        `https://registry.npmjs.org/${packageName}/latest`
      );
      const data = await response.json();
      return data.version;
    } catch (error) {
      return null;
    }
  }

  async _getOutdatedCheck(packageJson) {
    const { dependencies = {}, devDependencies = {} } = packageJson;
    const allDeps = { ...dependencies, ...devDependencies };

    const outdated = [];

    const keyFrameworks = [
      "express",
      "next",
      "react",
      "vue",
      "angular",
      "nestjs",
      "fastify",
    ];

    for (const pkg of keyFrameworks) {
      if (allDeps[pkg]) {
        const currentVersion = this._cleanVersion(allDeps[pkg]);
        const latestVersion = await this._getLatestVersion(pkg);

        if (
          latestVersion &&
          this._isVersionOutdated(currentVersion, latestVersion)
        ) {
          outdated.push(`${pkg} (v${currentVersion} < v${latestVersion})`);
        }
      }
    }

    return outdated;
  }

  _isVersionOutdated(current, latest) {
    if (current === latest) return false;

    const currentParts = current.split(".").map(Number);
    const latestParts = latest.split(".").map(Number);

    for (
      let i = 0;
      i < Math.min(currentParts.length, latestParts.length);
      i++
    ) {
      if (currentParts[i] < latestParts[i]) {
        return true;
      }
      if (currentParts[i] > latestParts[i]) {
        return false;
      }
    }

    return false;
  }

  async _hasFile(folderPath, fileName) {
    try {
      const fileUri = vscode.Uri.file(path.join(folderPath, fileName));
      await vscode.workspace.fs.stat(fileUri);
      return true;
    } catch {
      return false;
    }
  }

  async _readPackageJson(folderPath) {
    try {
      const packageJsonUri = vscode.Uri.file(
        path.join(folderPath, "package.json")
      );
      const fileContent = await vscode.workspace.fs.readFile(packageJsonUri);
      return JSON.parse(Buffer.from(fileContent).toString("utf8"));
    } catch {
      return {};
    }
  }

  async _exploreFolderStructure(folderPath) {
    try {
      const files = await vscode.workspace.fs.readDirectory(
        vscode.Uri.file(folderPath)
      );
      const subfolders = files.filter(
        ([name, type]) => type === vscode.FileType.Directory
      );

      return subfolders.map(([name]) => name);
    } catch (error) {
      return [];
    }
  }
}
