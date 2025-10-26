export const issues_recommendations = `
.issues-container {
    flex: 1;
    overflow-y: auto;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    padding: 10px;
    max-height: none;
}

.issues-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: none;
    overflow-y: visible;
}

.issue-item {
    padding: 15px;
    background: var(--accent-bg);
    border-radius: 5px;
    font-size: 0.9em;
    transition: all 0.2s ease;
    word-wrap: break-word;
    overflow-wrap: break-word;
}

.issue-item:hover {
    background: var(--card-bg);
    transform: translateX(2px);
}

.issue-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 10px;
}

.issue-title {
    font-weight: 600;
    flex: 1;
    color: var(--text-primary);
}

.issue-priority {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 0.75em;
    font-weight: bold;
    background: var(--accent-bg);
    color: var(--text-secondary);
    border: 1px solid var(--border-color);
    max-height: none;
}

.issue-priority.critical { 
    background: var(--danger); 
    color: white;
}

.issue-priority.high { 
    background: var(--warning); 
    color: #000;
}

.issue-priority.medium { 
    background: var(--info); 
    color: white;
}

.issue-priority.low { 
    background: var(--success); 
    color: white;
}

.issue-projects {
    color: var(--text-secondary);
    font-size: 0.85em;
    margin-bottom: 10px;
    line-height: 1.4;
}

.issue-solution {
    font-size: 0.9em;
    color: var(--text-primary);
    line-height: 1.4;
}

.actions-container {
    flex: 1;
    overflow-y: auto;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    padding: 10px;
}

.actions-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}
`;