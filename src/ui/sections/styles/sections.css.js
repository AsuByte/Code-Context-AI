export const sections = `
.section {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 20px;
    border: 1px solid var(--border-color);
}

.section-header {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border-color);
    position: relative;
}

.section-title {
    font-size: 1.3em;
    font-weight: 600;
    color: var(--primary);
    margin: 0;
    text-align: center;
}

.section-subtitle {
    font-size: 0.9em;
    color: var(--text-secondary);
    position: absolute;
    right: 0;
}

.section-badge {
    background: var(--accent-bg);
    padding: 3px 8px;
    border-radius: 12px;
    font-size: 0.8em;
    font-weight: 600;
    color: var(--text-secondary);
    border: 1px solid var(--border-color);
    position: absolute;
    right: 0;
}

.section-badge.critical {
    background: var(--danger);
    color: white;
    
}
`;
