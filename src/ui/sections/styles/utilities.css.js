export const utilities = `

.health-container::-webkit-scrollbar,
.issues-container::-webkit-scrollbar,
.actions-container::-webkit-scrollbar {
    width: 6px;
}

.health-container::-webkit-scrollbar-track,
.issues-container::-webkit-scrollbar-track,
.actions-container::-webkit-scrollbar-track {
    background: var(--accent-bg);
    border-radius: 3px;
}

.health-container::-webkit-scrollbar-thumb,
.issues-container::-webkit-scrollbar-thumb,
.actions-container::-webkit-scrollbar-thumb {
    background: var(--primary);
    border-radius: 3px;
}

.health-container::-webkit-scrollbar-thumb:hover,
.issues-container::-webkit-scrollbar-thumb:hover,
.actions-container::-webkit-scrollbar-thumb:hover {
    background: #3DA190;
}

.metrics-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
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

.metric-number {
    font-size: 2.5em;
    font-weight: bold;
    margin-bottom: 8px;
}

.metric-label {
    color: var(--text-secondary);
    font-size: 0.9em;
    font-weight: 500;
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.7);
    display: none;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: var(--card-bg);
    border-radius: 12px;
    padding: 30px;
    max-width: 800px;
    max-height: 80vh;
    width: 90%;
    border: 1px solid var(--border-color);
    position: relative;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 15px;
    border-bottom: 1px solid var(--border-color);
}

.modal-title {
    font-size: 1.4em;
    font-weight: 600;
    color: var(--primary);
    margin: 0;
}

.modal-close {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 1.5em;
    cursor: pointer;
    padding: 5px;
}

.modal-close:hover {
    color: var(--text-primary);
}

.modal-body {
    max-height: 60vh;
    overflow-y: auto;
}
`;