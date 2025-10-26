export const header_metrics = `

.header {
    text-align: center;
    margin-bottom: 30px;
    padding-bottom: 25px;
    border-bottom: 1px solid var(--border-color);
}

.header-main {
    margin-bottom: 20px;
}

.header h1 {
    font-size: 2.5em;
    color: var(--primary);
    margin: 0 0 10px 0;
    font-weight: 700;
}

.last-updated {
    color: var(--text-secondary);
    font-size: 0.95em;
    margin: 0;
}

.last-updated {
    color: var(--text-secondary);
    font-size: 0.9em;
}

.metrics-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 30px;
}

.metric-card {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 25px;
    text-align: center;
    border: 1px solid var(--border-color);
    transition: transform 0.2s ease, border-color 0.2s ease;
}

.metric-card:hover {
    transform: translateY(-2px);
    border-color: var(--primary);
}

.metric-card.critical { 
    border-color: var(--danger);
    background: linear-gradient(135deg, var(--card-bg), #2a1e1e);
}

.metric-card.warning { 
    border-color: var(--warning);
    background: linear-gradient(135deg, var(--card-bg), #2a2a1e);
}

.metric-card.success { 
    border-color: var(--success);
    background: linear-gradient(135deg, var(--card-bg), #1e2a1e);
}

.metric-number {
    font-size: 2.5em;
    font-weight: bold;
    margin-bottom: 8px;
}

.metric-card.critical .metric-number { color: var(--danger); }
.metric-card.warning .metric-number { color: var(--warning); }
.metric-card.success .metric-number { color: var(--success); }

.metric-label {
    color: var(--text-secondary);
    font-size: 0.9em;
    font-weight: 500;
}

.metric-trend {
    font-size: 0.8em;
    margin-top: 5px;
}

.trend-up { color: var(--success); }
.trend-down { color: var(--danger); }

.metric-bar {
    height: 4px;
    background: var(--border-color);
    border-radius: 2px;
    margin-top: 4px;
    overflow: hidden;
}

.metric-fill {
    height: 100%;
    background: var(--primary);
    border-radius: 2px;
}
`;