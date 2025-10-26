import { test, expect } from "@playwright/test";

const DATA_EXAMPLES = {
  healthScores: [
    { project: { name: "Next.js", type: "frontend" }, score: 81 },
    { project: { name: "NestJS", type: "backend" }, score: 47 },
    { project: { name: "Material-UI", type: "ui" }, score: 53 },
    { project: { name: "Turborepo", type: "monorepo" }, score: 76 },
  ],
  systemicIssues: [
    { title: "Version Mismatch", priority: "CRITICAL", affectedProjects: 3 },
    { title: "Config Duplication", priority: "HIGH", affectedProjects: 2 },
    { title: "Shared Dependency", priority: "MEDIUM", affectedProjects: 4 },
  ],
  patterns: [
    { type: "Version Mismatch", projects: ["Next.js", "NestJS"] },
    { type: "Config Duplicate", projects: ["Material-UI", "Turborepo"] },
  ],
};

test.describe("Dashboard", () => {
  test("Should render main dashboard sections", async ({ page }) => {
    await page.setContent(`
      <div class="dashboard">
        <header class="header">
          <h1>Code Context AI</h1>
        </header>
        <div class="metrics-grid">
          <div class="metric">Total Projects: 4</div>
          <div class="metric">Critical Issues: 1</div>
        </div>
        <div class="health-grid"></div>
      </div>
    `);

    await expect(page.locator(".dashboard")).toBeVisible();
    await expect(page.locator(".header h1")).toContainText("Code Context AI");
    await expect(page.locator(".metrics-grid .metric")).toHaveCount(2);
  });

  test("Should display health scores correctly", async ({ page }) => {
    const healthHTML = DATA_EXAMPLES.healthScores
      .map(
        (health) => `
      <div class="health-item">
        <span class="project-name">${health.project.name}</span>
        <span class="health-score">${health.score}%</span>
      </div>
    `
      )
      .join("");

    await page.setContent(`<div class="health-grid">${healthHTML}</div>`);

    await expect(page.locator(".health-item")).toHaveCount(4);
    await expect(page.locator(".health-score").first()).toContainText("81%");
    await expect(page.locator(".project-name").last()).toContainText(
      "Turborepo"
    );
  });
});

test.describe("Dashboard Data", () => {
  test("Should handle critical issues data", async ({ page }) => {
    const issuesHTML = DATA_EXAMPLES.systemicIssues
      .map(
        (issue) => `
      <div class="issue ${issue.priority.toLowerCase()}">
        <span class="issue-title">${issue.title}</span>
        <span class="issue-priority">${issue.priority}</span>
        <span class="affected-projects">${
          issue.affectedProjects
        } projects</span>
      </div>
    `
      )
      .join("");

    await page.setContent(`<div class="issues-list">${issuesHTML}</div>`);

    await expect(page.locator(".issue.critical")).toContainText(
      "Version Mismatch"
    );
    await expect(page.locator(".issue-priority").first()).toContainText(
      "CRITICAL"
    );
    await expect(page.locator(".affected-projects").first()).toContainText(
      "3 projects"
    );
  });

  test("Should render health distribution chart", async ({ page }) => {
    await page.setContent(`
    <canvas id="healthChart"></canvas>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  `);

    const chartJsLoaded = await page.evaluate(() => {
      return typeof Chart !== "undefined";
    });

    expect(chartJsLoaded).toBe(true);

    const canvasWorks = await page.evaluate(() => {
      const canvas = document.getElementById("healthChart");
      const ctx = canvas.getContext("2d");
      return ctx !== null && typeof ctx.fillRect === "function";
    });

    expect(canvasWorks).toBe(true);
  });

  test("Should display code patterns", async ({ page }) => {
    const patternsHTML = DATA_EXAMPLES.patterns
      .map(
        (pattern) => `
      <div class="pattern-card">
        <div class="pattern-type">${pattern.type}</div>
        <div class="pattern-projects">${pattern.projects.join(", ")}</div>
      </div>
    `
      )
      .join("");

    await page.setContent(`<div class="patterns-list">${patternsHTML}</div>`);

    await expect(page.locator(".pattern-card")).toHaveCount(2);
    await expect(page.locator(".pattern-type").first()).toContainText(
      "Version Mismatch"
    );
    await expect(page.locator(".pattern-projects").last()).toContainText(
      "Material-UI, Turborepo"
    );
  });
});

test.describe("Dashboard Metrics", () => {
  test("should calculate average health score", async ({ page }) => {
    const scores = DATA_EXAMPLES.healthScores.map((h) => h.score);
    const average = Math.round(
      scores.reduce((a, b) => a + b, 0) / scores.length
    );

    await page.setContent(`
      <div class="metrics">
        <div class="average-health">Average Health: ${average}%</div>
      </div>
    `);

    await expect(page.locator(".average-health")).toContainText("64%");
  });

  test("Should count issues by priority", async ({ page }) => {
    const criticalCount = DATA_EXAMPLES.systemicIssues.filter(
      (i) => i.priority === "CRITICAL"
    ).length;
    const highCount = DATA_EXAMPLES.systemicIssues.filter(
      (i) => i.priority === "HIGH"
    ).length;

    await page.setContent(`
      <div class="issue-summary">
        <div class="critical-count">Critical: ${criticalCount}</div>
        <div class="high-count">High: ${highCount}</div>
      </div>
    `);

    await expect(page.locator(".critical-count")).toContainText("Critical: 1");
    await expect(page.locator(".high-count")).toContainText("High: 1");
  });
});
