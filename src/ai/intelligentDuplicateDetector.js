import { GroqClient } from "./groqClient.js";
import * as fs from "fs/promises";
import * as path from "path";

export class IntelligentDuplicateDetector {
  constructor() {
    this.groqClient = new GroqClient();
    this.similarityThreshold = 0.7;
  }

  async findIntelligentDuplicates(projects) {
    const allDuplicates = [];

    const filesByCategory = this._categorizeProjectFiles(projects);

    for (const [category, fileGroups] of Object.entries(filesByCategory)) {
      const categoryDuplicates = await this._findCategoryDuplicates(
        fileGroups,
        category
      );
      allDuplicates.push(...categoryDuplicates);
    }

    const crossCategoryDuplicates = await this._findCrossCategoryDuplicates(
      filesByCategory
    );
    allDuplicates.push(...crossCategoryDuplicates);

    return this._consolidateDuplicates(allDuplicates);
  }

  _categorizeProjectFiles(projects) {
    const categories = {
      authentication: [],
      database: [],
      "api-routes": [],
      validation: [],
      utilities: [],
      components: [],
      config: [],
    };

    projects.forEach((project) => {
      if (project.files) {
        project.files.forEach((filePath) => {
          const category = this._categorizeFile(filePath, project.name);
          if (category && categories[category]) {
            categories[category].push({
              filePath,
              project: project.name,
              projectType: project.type,
            });
          }
        });
      }
    });

    return Object.fromEntries(
      Object.entries(categories).filter(([_, files]) => files.length > 0)
    );
  }

  _categorizeFile(filePath) {
    const filename = path.basename(filePath).toLowerCase();
    const dirs = filePath.toLowerCase().split(path.sep);

    if (
      filename.includes("auth") ||
      filename.includes("login") ||
      dirs.some((d) => d.includes("auth"))
    ) {
      return "authentication";
    }
    if (
      filename.includes("model") ||
      filename.includes("schema") ||
      dirs.some((d) => d.includes("database"))
    ) {
      return "database";
    }
    if (
      filename.includes("route") ||
      filename.includes("controller") ||
      dirs.some((d) => d.includes("api"))
    ) {
      return "api-routes";
    }
    if (
      filename.includes("validat") ||
      filename.includes("schema") ||
      filename.includes("zod")
    ) {
      return "validation";
    }
    if (
      filename.includes("util") ||
      filename.includes("helper") ||
      filename.includes("common")
    ) {
      return "utilities";
    }
    if (
      filename.includes("component") ||
      filename.includes("ui") ||
      dirs.some((d) => d.includes("component"))
    ) {
      return "components";
    }
    if (
      filename.includes("config") ||
      filename.includes("setting") ||
      filename.includes(".env")
    ) {
      return "config";
    }

    return null;
  }

  async _findCategoryDuplicates(fileGroups, category) {
    const duplicates = [];

    for (let i = 0; i < fileGroups.length; i++) {
      for (let j = i + 1; j < fileGroups.length; j++) {
        const fileA = fileGroups[i];
        const fileB = fileGroups[j];

        if (fileA.project !== fileB.project) {
          const similarity = await this._compareFilesIntelligently(
            fileA,
            fileB,
            category
          );

          if (similarity >= this.similarityThreshold) {
            duplicates.push({
              type: "intelligent-duplicate",
              category,
              similarity: Math.round(similarity * 100),
              files: [fileA, fileB],
              description: `Similar ${category} code found in ${fileA.project} and ${fileB.project}`,
              suggestion: this._getDuplicateSuggestion(category, similarity),
            });
          }
        }
      }
    }

    return duplicates;
  }

  async _compareFilesIntelligently(fileA, fileB, category) {
    try {
      const [contentA, contentB] = await Promise.all([
        this._readFileSafely(fileA.filePath),
        this._readFileSafely(fileB.filePath),
      ]);

      if (!contentA || !contentB) return 0;

      const structuralSimilarity = this._analyzeStructuralSimilarity(
        contentA,
        contentB,
        category
      );
      const semanticSimilarity = await this._analyzeSemanticSimilarity(
        contentA,
        contentB,
        category
      );

      return structuralSimilarity * 0.4 + semanticSimilarity * 0.6;
    } catch (error) {
      return 0;
    }
  }

  _analyzeStructuralSimilarity(contentA, contentB, category) {
    const featuresA = this._extractStructuralFeatures(contentA, category);
    const featuresB = this._extractStructuralFeatures(contentB, category);

    let matchCount = 0;
    const totalFeatures = Math.max(featuresA.length, featuresB.length);

    featuresA.forEach((featureA) => {
      if (
        featuresB.some((featureB) => this._featuresMatch(featureA, featureB))
      ) {
        matchCount++;
      }
    });

    return totalFeatures > 0 ? matchCount / totalFeatures : 0;
  }

  _extractStructuralFeatures(content, category) {
    const features = [];

    switch (category) {
      case "authentication":
        features.push(...this._extractAuthFeatures(content));
        break;
      case "database":
        features.push(...this._extractDatabaseFeatures(content));
        break;
      case "validation":
        features.push(...this._extractValidationFeatures(content));
        break;
      case "api-routes":
        features.push(...this._extractApiFeatures(content));
        break;
      default:
        features.push(...this._extractGenericFeatures(content));
    }

    return features;
  }

  _extractAuthFeatures(content) {
    const features = [];
    const authPatterns = [
      /jwt|token/i,
      /login|signin/i,
      /password|credential/i,
      /session|cookie/i,
      /authenticate|auth/i,
    ];

    authPatterns.forEach((pattern) => {
      if (pattern.test(content)) features.push(pattern.toString());
    });

    const authFunctions = (
      content.match(/function\s+\w*auth|const\s+\w*auth\s*=/gi) || []
    ).length;
    features.push(`auth_functions:${authFunctions}`);

    return features;
  }

  _extractDatabaseFeatures(content) {
    const features = [];
    const dbPatterns = [
      /query|select|insert|update|delete/i,
      /model|schema|table/i,
      /where|filter|find/i,
      /create|save|update/i,
    ];

    dbPatterns.forEach((pattern) => {
      if (pattern.test(content)) features.push(pattern.toString());
    });

    return features;
  }

  _extractValidationFeatures(content) {
    const features = [];
    const validationPatterns = [
      /validate|validation/i,
      /schema|zod|yup/i,
      /required|optional/i,
      /string|number|boolean/i,
    ];

    validationPatterns.forEach((pattern) => {
      if (pattern.test(content)) features.push(pattern.toString());
    });

    return features;
  }

  _extractApiFeatures(content) {
    const features = [];
    const apiPatterns = [
      /app\.(get|post|put|delete)/gi,
      /route|endpoint/i,
      /req\.(body|params|query)/i,
      /res\.(send|json|status)/i,
    ];

    apiPatterns.forEach((pattern) => {
      const matches = content.match(pattern) || [];
      features.push(`${pattern.toString()}:${matches.length}`);
    });

    return features;
  }

  _extractGenericFeatures(content) {
    const features = [];

    const functionCount = (
      content.match(/function|const\s+\w+\s*=\s*\(|=>/g) || []
    ).length;
    features.push(`functions:${functionCount}`);

    const importCount = (content.match(/import|require/g) || []).length;
    features.push(`imports:${importCount}`);

    const classCount = (content.match(/class\s+\w+/g) || []).length;
    features.push(`classes:${classCount}`);

    return features;
  }

  _featuresMatch(featureA, featureB) {
    return (
      featureA === featureB ||
      featureA.includes(featureB) ||
      featureB.includes(featureA)
    );
  }

  async _analyzeSemanticSimilarity(contentA, contentB, category) {
    try {
      const prompt = this._buildSemanticPrompt(contentA, contentB, category);
      const aiResponse = await this.groqClient.analyzeCode(prompt);
      return this._parseSimilarityScore(aiResponse);
    } catch (error) {
      return 0.5;
    }
  }

  _buildSemanticPrompt(contentA, contentB, category) {
    const sampleA = contentA.substring(0, 500);
    const sampleB = contentB.substring(0, 500);

    return `Compare these two code fragments from ${category}:

    CODE A: ${sampleA}
    CODE B: ${sampleB}

    How similar is the functionality and purpose? Respond only with a number between 0 and 100 where:
    0 = Completely different
    50 = Somewhat similar  
    80 = Very similar
    100 = Exactly the same`;
  }

  _parseSimilarityScore(aiResponse) {
    const scoreMatch = aiResponse.match(/\b(\d{1,3})\b/);
    if (scoreMatch) {
      return Math.min(100, parseInt(scoreMatch[1])) / 100;
    }
    return 0.5;
  }

  async _findCrossCategoryDuplicates(filesByCategory) {
    const duplicates = [];
    const categories = Object.keys(filesByCategory);

    for (let i = 0; i < categories.length; i++) {
      for (let j = i + 1; j < categories.length; j++) {
        const catA = categories[i];
        const catB = categories[j];

        if (this._areCategoriesRelated(catA, catB)) {
          const crossDuplicates = await this._compareCrossCategory(
            filesByCategory[catA],
            filesByCategory[catB],
            catA,
            catB
          );
          duplicates.push(...crossDuplicates);
        }
      }
    }

    return duplicates;
  }

  _areCategoriesRelated(catA, catB) {
    const relatedGroups = [
      ["authentication", "validation"],
      ["database", "api-routes"],
      ["utilities", "components"],
      ["config", "authentication"],
    ];

    return relatedGroups.some(
      (group) => group.includes(catA) && group.includes(catB)
    );
  }

  async _compareCrossCategory(filesA, filesB, catA, catB) {
    const duplicates = [];

    for (const fileA of filesA) {
      for (const fileB of filesB) {
        if (fileA.project !== fileB.project) {
          const contentA = await this._readFileSafely(fileA.filePath);
          const contentB = await this._readFileSafely(fileB.filePath);

          if (contentA && contentB) {
            const purposeA = this._inferCodePurpose(contentA);
            const purposeB = this._inferCodePurpose(contentB);

            if (purposeA === purposeB && purposeA !== "unknown") {
              duplicates.push({
                type: "cross-category-duplicate",
                category: `${catA}-${catB}`,
                similarity: 75,
                files: [fileA, fileB],
                description: `Same ${purposeA} functionality implemented in ${catA} (${fileA.project}) and ${catB} (${fileB.project})`,
                suggestion: `Unify ${purposeA} logic in shared module`,
              });
            }
          }
        }
      }
    }

    return duplicates;
  }

  _inferCodePurpose(content) {
    const purposes = {
      "user-auth": ["login", "jwt", "token", "session"],
      "data-validation": ["validate", "schema", "zod"],
      "api-handling": ["route", "endpoint", "controller"],
      "data-query": ["query", "select", "find", "get"],
      config: ["config", "setting", "environment"],
    };

    const lowerContent = content.toLowerCase();
    for (const [purpose, keywords] of Object.entries(purposes)) {
      if (keywords.some((keyword) => lowerContent.includes(keyword))) {
        return purpose;
      }
    }

    return "unknown";
  }

  _getDuplicateSuggestion(category, similarity) {
    const suggestions = {
      authentication: "Create shared authentication module",
      database: "Extract data models to common library",
      validation: "Centralize validation schemas",
      "api-routes": "Unify endpoint logic in shared API",
      utilities: "Create shared utilities package",
      components: "Extract components to UI library",
      config: "Centralize configuration in single location",
    };

    const baseSuggestion =
      suggestions[category] || "Consider extracting to shared module";

    if (similarity > 0.9) {
      return `⛔ ${baseSuggestion} - Near identical duplication`;
    } else if (similarity > 0.7) {
      return `⚠️ ${baseSuggestion} - Very similar logic`;
    } else {
      return `✅ ${baseSuggestion} - Shared patterns`;
    }
  }

  async _readFileSafely(filePath) {
    try {
      return await fs.readFile(filePath, "utf8");
    } catch (error) {
      return null;
    }
  }

  _consolidateDuplicates(duplicates) {
    const consolidated = [];
    const seenPairs = new Set();

    duplicates.forEach((dup) => {
      const pairKey = dup.files
        .map((f) => f.filePath)
        .sort()
        .join("|");

      if (!seenPairs.has(pairKey)) {
        seenPairs.add(pairKey);
        consolidated.push(dup);
      }
    });

    return {
      intelligentDuplicates: consolidated,
      totalFound: consolidated.length,
      byCategory: this._groupByCategory(consolidated),
      summary: this._generateSummary(consolidated),
    };
  }

  _groupByCategory(duplicates) {
    const byCategory = {};
    duplicates.forEach((dup) => {
      if (!byCategory[dup.category]) {
        byCategory[dup.category] = [];
      }
      byCategory[dup.category].push(dup);
    });
    return byCategory;
  }

  _generateSummary(duplicates) {
    const highSimilarity = duplicates.filter((d) => d.similarity >= 80).length;
    const mediumSimilarity = duplicates.filter(
      (d) => d.similarity >= 60 && d.similarity < 80
    ).length;

    return {
      highPriority: highSimilarity,
      mediumPriority: mediumSimilarity,
      totalCategories: new Set(duplicates.map((d) => d.category)).size,
    };
  }
}
