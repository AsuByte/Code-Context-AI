# Code Context AI

[![VS Code Version](https://img.shields.io/badge/VS%20Code-^1.105.0-blue.svg)](https://code.visualstudio.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**AI-powered multi-repository pattern analysis for VS Code** - Detect code patterns, health issues, and team expertise across your entire codebase.

![Image](https://github.com/user-attachments/assets/5e6b5722-b7d8-485b-a3a3-7e2411cb1e87)

## Features

### Multi-Repo Pattern Scanner
- **Cross-Project Analysis**: Scan multiple related repositories simultaneously.
- **Pattern Detection**: Identify version conflicts, configuration duplication, shared dependencies.
- **Smart Insights**: AI-powered analysis of code patterns and architectural issues.

### Health Dashboard
- **Visual Metrics**: Interactive charts and health scores for all projects.
- **Trend Analysis**: Track code quality improvements over time.
- **Priority Scoring**: Automatic prioritization of critical issues.

### Team Insights
- **Expertise Mapping**: Discover team members' specialized knowledge areas.
- **Project Ownership**: Visualize who works on what across the organization.
- **Collaboration Patterns**: Identify cross-team dependencies.

### Export & Reporting
- **HTML/PDF Reports**: Generate comprehensive analysis reports.
- **Executive Summaries**: High-level insights for technical leadership.
- **Actionable Recommendations**: Prioritized improvement plans.

### Limited Analysis With:
- **Single projects** without multiple sub-projects.
- **Flat structure repositories** with only one package.json.
- **Libraries or packages** without workspace configuration.

## Installation

### From VS Code Marketplace
1. Open **VS Code**.
2. Go to **Extensions**.
3. Search for **"Code Context AI"** (AsuByte).
4. Click **Install**.

### Manual Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/code-context-ai.git

# Navigate to the extension directory
cd code-context-ai

# Install dependencies
npm, pnpm or yarn install

# Package the extension
npm run package

# Install the VSIX file
code --install-extension code-context-ai-2.0.3.vsix
