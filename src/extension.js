import * as vscode from "vscode";
import { MultiRepoScanner } from "./core/multiRepoScanner.js";
import { PatternDetector } from "./core/patternDetector.js";
import { OrganizationalGraph } from "./core/organizationalGraph.js";
import { InsightsAnalyzer } from "./ai/insightsAnalyzer.js";
import { PatternPredictor } from "./ai/patternPredictor.js";
import { PatternsSection } from "./ui/sections/patterns.js";
import { TradeOffAnalyzer } from "./ai/tradeOffAnalyzer.js";
import { CodeAdvisor } from "./ai/codeAdvisor.js";
import { IntelligentDuplicateDetector } from "./ai/intelligentDuplicateDetector.js";
import { HealthCalculator } from "./ui/sections/healthCalculator.js";
import { IssuesList } from "./ui/sections/issues.js";
import { SystemicIssueDetector } from "./ui/sections/systemicIssueDetector.js";
import { DashboardManager } from "./ui/dashboard/dashboardManager.js";

async function runCompleteAnalysis(dashboardManager) {
  try {
    console.log("Analyzing...");
    vscode.window.showInformationMessage(
      "Scanning projects and analyzing patterns..."
    );
    const scanner = new MultiRepoScanner();
    const projects = await scanner.scanCurrentWorkspace();

    const patternDetector = new PatternDetector();
    const patterns = await patternDetector.findDuplicateCode(projects);

    const orgGraph = new OrganizationalGraph();
    const knowledgeData = await orgGraph.buildKnowledgeGraph(
      projects,
      patterns
    );

    const insightsAnalyzer = new InsightsAnalyzer();
    const impactAnalysis = await insightsAnalyzer.analyzeChangeImpact(
      "Dependency Synchronization",
      projects,
      patterns,
      knowledgeData
    );

    const patternPredictor = new PatternPredictor();
    const futurePredictions = await patternPredictor.predictFutureProblems(
      patterns,
      projects,
      knowledgeData
    );

    const tradeoffAnalyzer = new TradeOffAnalyzer();
    const tradeoffAnalysis =
      await tradeoffAnalyzer.analyzeArchitectureTradeoffs(
        projects,
        patterns,
        knowledgeData
      );

    const codeAdvisor = new CodeAdvisor();
    const reinventionResults = await codeAdvisor.analyzeProjectCode(
      projects,
      patterns
    );

    const duplicateDetector = new IntelligentDuplicateDetector();
    const duplicateResults = await duplicateDetector.findIntelligentDuplicates(
      projects,
      patterns
    );

    const healthCalculator = new HealthCalculator();
    const healthScores = [];

    for (const project of projects) {
      const healthScore = healthCalculator.calculateHealthScore(
        project,
        patterns,
        projects
      );
      healthScores.push({
        project: project,
        score: healthScore.score,
        metrics: healthScore.metrics,
      });
    }

    const systemicDetector = new SystemicIssueDetector();
    const systemicIssues = systemicDetector.detectSystemicIssues(
      projects,
      patterns,
      healthScores
    );

    const uniqueSystemicIssues =
      IssuesList._removeDuplicateIssues(systemicIssues);
    const uniquePatterns = PatternsSection._removeDuplicatePatterns(patterns);

    const dashboardData = {
      projects: projects,
      patterns: uniquePatterns,
      healthScores: healthScores,
      systemicIssues: uniqueSystemicIssues,
      impactAnalysis: impactAnalysis || {},
      futurePredictions: futurePredictions || { predictions: [] },
      criticalIssuesCount: uniqueSystemicIssues.filter(
        (issue) =>
          issue.priority === "critical" || issue.priority === "CRITICAL"
      ).length,
      healthScoreAverage: Math.round(
        healthScores.reduce((sum, hs) => sum + hs.score, 0) /
          healthScores.length
      ),
      architectureRecommendation:
        tradeoffAnalysis.summary.suggestedApproach + " recommended",
      architectureEffort: tradeoffAnalysis.summary.effortRequired,
      team: knowledgeData.team || [],
      organizationalRisks: knowledgeData.risks || [],
      organizationalRecommendations: knowledgeData.recommendations || [],
    };

    dashboardManager.showDashboard(dashboardData);

    const criticalCount =
      patterns.filter(
        (p) => p.type === "version-mismatch" || p.type === "shared-dependency"
      ).length +
      reinventionResults.highPriority.length +
      duplicateResults.summary.highPriority;

    let message = `Analysis complete: ${projects.length} projects.`;
    if (criticalCount > 0) message += `, ${criticalCount} critical items.`;

    vscode.window.showInformationMessage(message);
  } catch (error) {
    vscode.window.showErrorMessage(`Scan failed: ${error.message}.`);
  }
}

export function activate(context) {
  console.log("Code Context AI active...");

  const dashboardManager = new DashboardManager(context);

  const scanPatterns = vscode.commands.registerCommand(
    "code-context.scanPatterns",
    () => runCompleteAnalysis(dashboardManager)
  );

  const showDashboard = vscode.commands.registerCommand(
    "code-context.showDashboard",
    async () => {
      if (dashboardManager.hasAnalysisData()) {
        vscode.window.showInformationMessage("Opening last analysis...");
        dashboardManager.showDashboard();
      } else {
        vscode.window.showInformationMessage("Opening dashboard...");
        dashboardManager.showDashboard({
          projects: [],
          patterns: [],
          healthScores: [],
          systemicIssues: [],
          message: "Perform a scan first to see the dashboard data.",
        });
      }
    }
  );

  context.subscriptions.push(scanPatterns, showDashboard);
}

export function deactivate() {
  console.log("Code Context AI deactivated.");
}
