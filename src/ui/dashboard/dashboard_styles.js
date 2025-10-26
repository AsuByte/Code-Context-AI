import { variables } from "../sections/styles/variables.css.js";
import { base } from "../sections/styles/base.css.js";
import { layout } from "../sections/styles/layout.css";
import { header_metrics } from "../sections/styles/header-metrics.css.js";
import { sections } from "../sections/styles/sections.css.js";
import { health_section } from "../sections/styles/health-section.css.js";
import { issues_recommendations } from "../sections/styles/issues-recommendations.css.js";
import { patterns_section } from "../sections/styles/patterns-section.css.js";
import { charts_team_export } from "../sections/styles/charts-team-export.css.js";
import { utilities } from "../sections/styles/utilities.css.js";

export const dashboardStyles = `
    ${variables}
    ${base}
    ${layout}
    ${header_metrics}
    ${sections}
    ${health_section}
    ${issues_recommendations}
    ${patterns_section}
    ${charts_team_export}
    ${utilities}
    `;
