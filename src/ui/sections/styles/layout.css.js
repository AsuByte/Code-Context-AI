export const layout = `
.main-content {
    display: flex;
    flex-direction: column;
    gap: 25px;
    margin-bottom: 30px;
}

.bento-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: stretch;
}

.bento-grid-full, .bento-grid-single {
    grid-column: 1 / -1;
}

.bento-grid-equal {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: stretch;
}

.bento-grid-triple {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: stretch;
}

.bento-grid-final {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 20px;
    align-items: stretch;
}

.actions-team-grid {
    display: contents;
}

.bento-grid-item {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 20px;
    border: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
    min-height: 400px;
}

.health-section {
    min-height: 500px;
}

.charts-section {
    min-height: 500px;
}

.issues-section {
    min-height: 400px;
}

.patterns-section {
    min-height: 400px;
}

.actions-section {
    min-height: 300px;
}

.team-section {
    min-height: 300px;
}

.export-section {
    grid-column: 1 / -1;
    min-height: auto;
    height: fit-content;
}

@media (max-width: 1200px) {
    .bento-grid,
    .bento-grid-equal,
    .bento-grid-triple,
    .actions-team-grid {
        grid-template-columns: 1fr;
        gap: 15px;
    }
    
    .bento-grid-item {
        min-height: auto;
    }
}
`;