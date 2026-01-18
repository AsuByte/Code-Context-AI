export class ChartRenderer {
  static renderScripts(data) {
    const healthScores = data.healthScores || [];
    const systemicIssues = data.systemicIssues || [];
    const totalProjects = healthScores.length;
    const totalIssues = systemicIssues.length;

    const healthRanges = {
      excellent: healthScores.filter((h) => h.score >= 90).length,
      good: healthScores.filter((h) => h.score >= 75 && h.score < 90).length,
      fair: healthScores.filter((h) => h.score >= 60 && h.score < 75).length,
      poor: healthScores.filter((h) => h.score < 60).length,
    };

    const issuePriorities = {
      critical: systemicIssues.filter(
        (i) => i.priority === "critical" || i.priority === "CRITICAL"
      ).length,
      high: systemicIssues.filter(
        (i) => i.priority === "high" || i.priority === "HIGH"
      ).length,
      medium: systemicIssues.filter(
        (i) => i.priority === "medium" || i.priority === "MEDIUM"
      ).length,
      low: systemicIssues.filter(
        (i) => i.priority === "low" || i.priority === "LOW"
      ).length,
    };

    const averageHealth =
      totalProjects > 0
        ? Math.round(
            healthScores.reduce((sum, h) => sum + h.score, 0) / totalProjects
          )
        : 0;

    return `
      const doughnutCenterPlugin = {
        id: 'doughnutCenter',
        beforeDraw: function(chart) {
          if (chart.config.type === 'doughnut') {
            const ctx = chart.ctx;
            const centerX = (chart.chartArea.left + chart.chartArea.right) / 2;
            const centerY = (chart.chartArea.top + chart.chartArea.bottom) / 2;
            
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            ctx.font = 'bold 16px Segoe UI';
            ctx.fillStyle = '#4EC9B0';
            
            ctx.restore();
          }
        }
      };

      Chart.register(doughnutCenterPlugin);

      try {
        const healthCtx = document.getElementById('healthChart').getContext('2d');
        new Chart(healthCtx, {
            type: 'doughnut',
            data: {
                labels: ['Excellent (≥90%)', 'Good (75-89%)', 'Fair (60-74%)', 'Poor (<60%)'],
                datasets: [{
                    data: [${healthRanges.excellent}, ${healthRanges.good}, ${healthRanges.fair}, ${healthRanges.poor}],
                    backgroundColor: ['#98C379', '#E5C07B', '#D19A66', '#F44747'],
                    borderWidth: 1,
                    borderColor: '#252526'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 1.5,
                cutout: '45%',
                plugins: {
                    legend: { 
                        display: true,
                        position: 'bottom',
                        labels: {
                            color: '#888',
                            font: { size: 12 },
                            padding: 20,
                            usePointStyle: true,
                            boxWidth: 10
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(30, 30, 30, 0.95)',
                        titleColor: '#4EC9B0',
                        bodyColor: '#ffffff',
                        borderColor: '#333',
                        borderWidth: 1,
                        callbacks: {
                            label: function(context) {
                                const value = context.raw;
                                const total = ${totalProjects};
                                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                                return \`\${value} projects (\${percentage}%)\`;
                            }
                        }
                    }
                }
            }
        });
      } catch (error) {
        console.error('Error rendering health chart:', error);
      }

      try {
        const issuesCtx = document.getElementById('issuesChart').getContext('2d');
        new Chart(issuesCtx, {
            type: 'bar',
            data: {
                labels: ['Critical', 'High', 'Medium', 'Low'],
                datasets: [{
                    data: [${issuePriorities.critical}, ${issuePriorities.high}, ${issuePriorities.medium}, ${issuePriorities.low}],
                    backgroundColor: ['#F44747', '#E5C07B', '#569CD6', '#4EC9B0'],
                    borderWidth: 0,
                    borderRadius: 4,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                aspectRatio: 1.2,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: { 
                            color: '#888', 
                            font: { size: 10 },
                            stepSize: 1
                        },
                        grid: { 
                            color: '#333'
                        }
                    },
                    x: {
                        ticks: { 
                            color: '#888', 
                            font: { size: 11 }
                        },
                        grid: { 
                            display: false
                        }
                    }
                },
                plugins: {
                    legend: { 
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(30, 30, 30, 0.95)',
                        titleColor: '#4EC9B0',
                        bodyColor: '#ffffff',
                        callbacks: {
                            label: function(context) {
                                return \`\${context.parsed.y} issues\`;
                            }
                        }
                    }
                }
            }
        });
      } catch (error) {
        console.error('Error rendering issues chart:', error);
      }
    `;
  }
}
