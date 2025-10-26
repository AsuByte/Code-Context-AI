export const health_section = `
.health-container {
    flex: 1;
    overflow-y: auto;
    margin: 0 -5px;
    padding: 0 5px;
}

.health-grid {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.health-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 15px;
    background: var(--accent-bg);
    border-radius: 8px;
    transition: all 0.2s ease;
    border: 1px solid transparent;
    margin: 0;
}

.health-item:hover {
    background: var(--card-bg);
    border-color: var(--border-color);
    transform: translateX(4px);
}

.health-info {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1;
}

.health-icon {
    width: 32px;
    height: 32px;
    border-radius: 6px;
    background: var(--primary);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.9em;
    color: white;
    flex-shrink: 0;
}

.health-details {
    flex: 1;
    min-width: 0;
    overflow: hidden;
}

.health-name {
    font-weight: 600;
    margin-bottom: 4px;
    color: var(--text-primary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.health-type {
    color: var(--text-secondary);
    font-size: 0.8em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.health-score {
    font-size: 1.1em;
    font-weight: bold;
    min-width: 45px;
    text-align: right;
    flex-shrink: 0;
}

.score-excellent { color: var(--success); }
.score-good { color: var(--warning); }
.score-fair { color: #D19A66; }
.score-poor { color: var(--danger); }
`;