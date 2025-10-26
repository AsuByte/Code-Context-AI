export const patterns_section = `
.patterns-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.pattern-card {
    background: var(--accent-bg);
    border-radius: 8px;
    padding: 16px;
    transition: all 0.2s ease;
    border: 1px solid var(--border-color);
}

.pattern-card:hover {
    transform: translateX(4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.pattern-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
}

.pattern-type {
    font-weight: 600;
    font-size: 14px;
    color: var(--text-primary);
}

.pattern-severity {
    padding: 4px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.pattern-card[data-severity="CRITICAL"] .pattern-severity { 
    background: var(--danger); 
    color: white;
}

.pattern-card[data-severity="HIGH"] .pattern-severity { 
    background: var(--warning); 
    color: #000;
}

.pattern-card[data-severity="MEDIUM"] .pattern-severity { 
    background: var(--info); 
    color: white;
}

.pattern-card[data-severity="INFO"] .pattern-severity { 
    background: var(--success); 
    color: white;
}

.pattern-projects {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
    flex-wrap: wrap;
}

.project-connector {
    color: var(--text-secondary);
    font-size: 12px;
    font-weight: bold;
}

.project-tag {
    background: var(--card-bg);
    padding: 6px 12px;
    border-radius: 6px;
    font-size: 12px;
    color: var(--text-primary);
    border: 1px solid var(--border-color);
    font-family: 'Consolas', 'Monaco', monospace;
}

.pattern-meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 12px;
    color: var(--text-secondary);
}

.pattern-files {
    background: var(--card-bg);
    padding: 4px 10px;
    border-radius: 4px;
    border: 1px solid var(--border-color);
}

.pattern-action {
    font-weight: 600;
    color: var(--primary);
    background: rgba(78, 201, 176, 0.1);
    padding: 4px 10px;
    border-radius: 4px;
    border: 1px solid rgba(78, 201, 176, 0.3);
}

.patterns-more {
    text-align: center;
    padding: 16px;
    color: var(--text-secondary);
    background: var(--accent-bg);
    border-radius: 8px;
    margin-top: 12px;
    border: 2px dashed var(--border-color);
    font-size: 13px;
    transition: all 0.2s ease;
}

.patterns-more:hover {
    border-color: var(--primary);
    color: var(--primary);
    background: rgba(78, 201, 176, 0.05);
}

.no-patterns {
    text-align: center;
    padding: 40px 20px;
    color: var(--text-secondary);
    font-style: italic;
    background: var(--accent-bg);
    border-radius: 8px;
    border: 2px dashed var(--border-color);
}

.patterns-pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px solid var(--border-color);
}

.load-more-btn {
    background: var(--primary);
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
}

.pagination-info {
    color: var(--text-secondary);
    font-size: 0.9em;
}
`;