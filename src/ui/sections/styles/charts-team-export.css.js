export const charts_team_export = `

.charts-container {
    display: flex;
    flex-direction: column;
    gap: 25px;
    height: 100%;
    flex: 1;
}

.chart-wrapper {
    background: var(--accent-bg);
    border-radius: 8px;
    padding: 15px;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
}

.chart-title {
    font-size: 0.95em;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 20px;
    text-align: center;
}

.chartjs-container {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
}

.chartjs-legend {
    margin-top: 15px;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
}

.chartjs-legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    color: var(--text-secondary);
}

.chartjs-legend-color {
    width: 12px;
    height: 12px;
    border-radius: 3px;
}

#healthChart {
    max-height: 80%;
    max-width: 80%;
}

#issuesChart {
    max-height: 200px;
    max-width: 100%;
}

.no-team-container {
  text-align: center;
  padding: 40px 20px;
  background: var(--accent-bg);
  border-radius: 12px;
  border: 2px dashed var(--border-color);
}

.no-team-icon {
  font-size: 3em;
  margin-bottom: 20px;
}

.no-team-title {
  font-size: 1.4em;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 15px;
}

.no-team-description {
  color: var(--text-secondary);
  margin-bottom: 20px;
  font-size: 1.1em;
}

.no-team-sources {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 25px 0;
}

.source-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--card-bg);
  border-radius: 8px;
  border: 1px solid var(--border-color);
}

.source-icon {
  font-size: 1.2em;
}

.source-text {
  color: var(--text-primary);
  font-weight: 500;
}

.no-team-hint {
  color: var(--text-secondary);
  font-style: italic;
  margin-top: 20px;
  font-size: 0.9em;
}

.team-benefits {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin: 25px 0;
}

.benefit {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 15px;
  background: rgba(78, 201, 176, 0.1);
  border-radius: 8px;
}

.benefit-text {
  color: var(--text-primary);
  font-weight: 500;
}

.setup-steps {
  text-align: left;
  background: var(--card-bg);
  padding: 20px;
  border-radius: 8px;
  margin: 20px 0;
}

.step {
  margin-bottom: 12px;
  color: var(--text-primary);
}

.team-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.team-card {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    padding: 20px;
    background: var(--accent-bg);
    border-radius: 12px;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.team-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.member-avatar {
    width: 55px;
    height: 55px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary), var(--secondary));
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-weight: bold;
    font-size: 1.3em;
    flex-shrink: 0;
}

.member-details {
    flex: 1;
    min-width: 0;
}

.member-name {
    font-size: 1.3em;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 6px;
}

.member-role {
    font-size: 1em;
    color: var(--primary);
    font-weight: 600;
    margin-bottom: 12px;
}

.member-email {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.95em;
    color: var(--text-secondary);
    margin-bottom: 12px;
}

.expertise-label,
.projects-label {
    font-size: 0.95em;
    color: var(--text-secondary);
    margin-bottom: 8px;
    font-weight: 600;
}

.expertise-tags,
.projects-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.expertise-tag {
    background: rgba(78, 201, 176, 0.25);
    color: var(--primary);
    padding: 6px 12px;
    border-radius: 15px;
    font-size: 0.9em;
    font-weight: 600;
    border: 1px solid rgba(78, 201, 176, 0.3);
}

.project-badge {
    background: rgba(86, 156, 214, 0.25);
    color: var(--secondary);
    padding: 6px 12px;
    border-radius: 10px;
    font-size: 0.9em;
    font-weight: 600;
    border: 1px solid rgba(86, 156, 214, 0.3);
}

.more-projects {
    color: var(--text-secondary);
    font-size: 0.9em;
    font-weight: 500;
    font-style: italic;
    padding: 6px 10px;
}

.export-actions {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
}

.export-btn {
    width: auto;
    min-width: 200px;
    padding: 12px 30px;
    border: none;
    border-radius: 6px;
    font-size: 0.9em;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: center;
}

.export-btn.primary {
    background: linear-gradient(135deg, var(--primary), var(--secondary));
    color: white;
}

.export-btn.secondary {
    background: var(--accent-bg);
    color: var(--text-primary);
    border: 1px solid var(--border-color);
}
`;
