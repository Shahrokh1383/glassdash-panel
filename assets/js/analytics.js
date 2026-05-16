/**
 * Analytics Page Specific JavaScript
 * GlassDash Analytics Module
 */
document.addEventListener('DOMContentLoaded', function() {
    initTrafficOverviewChart();
    initDevicesChart();
    initAnalyticsTabs();
    initProgressAnimations();
});

let trafficOverviewChart;
function initTrafficOverviewChart() {
    const ctx = document.getElementById('trafficOverviewChart');
    if (!ctx) return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? 'rgba(245, 245, 244, 0.7)' : 'rgba(26, 26, 26, 0.7)';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

    const days = Array.from({length: 30}, (_, i) => i + 1);
    const data = [
        25000, 28000, 22000, 32000, 38000, 42000, 35000, 30000, 38000, 45000,
        40000, 38000, 42000, 48000, 45000, 42000, 38000, 45000, 50000, 48000,
        45000, 52000, 48000, 50000, 52000, 48000, 50000, 52000, 50000, 52000
    ];

    trafficOverviewChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: days,
            datasets: [{
                label: 'Page Views',
                data: data,
                backgroundColor: function(context) {
                    const value = context.raw;
                    if (value > 48000) return 'rgba(52, 211, 153, 0.9)';
                    if (value > 38000) return 'rgba(212, 165, 116, 0.9)';
                    return 'rgba(224, 122, 95, 0.9)';
                },
                borderRadius: 6,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 15, 13, 0.9)',
                    titleColor: '#f5f5f4',
                    bodyColor: '#f5f5f4',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: false,
                    callbacks: {
                        title: function(context) { return 'Day ' + context[0].label; },
                        label: function(context) { return context.parsed.y.toLocaleString() + ' views'; }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 60000,
                    ticks: { color: textColor, font: { size: 11 }, callback: function(value) { return value / 1000 + 'K'; } },
                    grid: { color: gridColor, drawBorder: false }
                },
                x: {
                    ticks: { color: textColor, font: { size: 10 }, maxTicksLimit: 10 },
                    grid: { display: false, drawBorder: false }
                }
            },
            animation: { duration: 1500, easing: 'easeOutQuart' }
        }
    });
}

let devicesChart;
function initDevicesChart() {
    const ctx = document.getElementById('devicesChart');
    if (!ctx) return;

    devicesChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Mobile', 'Desktop', 'Tablet'],
            datasets: [{
                data: [55, 35, 10],
                backgroundColor: ['#34d399', '#d4a574', '#e07a5f'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(10, 15, 13, 0.9)',
                    titleColor: '#f5f5f4',
                    bodyColor: '#f5f5f4',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) { return context.label + ': ' + context.parsed + '%'; }
                    }
                }
            },
            animation: { animateRotate: true, duration: 1500, easing: 'easeOutQuart' }
        }
    });
}

function initAnalyticsTabs() {
    const tabContainers = document.querySelectorAll('.chart-tabs');
    tabContainers.forEach(container => {
        const tabs = container.querySelectorAll('.tab-btn');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const period = tab.textContent.trim();
                updateTrafficData(period);
            });
        });
    });
}

function updateTrafficData(period) {
    if (!trafficOverviewChart) return;
    let newData, newLabels;
    switch(period) {
        case '7 Days':
            newLabels = Array.from({length: 7}, (_, i) => i + 1);
            newData = [45000, 48000, 42000, 50000, 52000, 48000, 52000];
            break;
        case '30 Days':
            newLabels = Array.from({length: 30}, (_, i) => i + 1);
            newData = [
                25000, 28000, 22000, 32000, 38000, 42000, 35000, 30000, 38000, 45000,
                40000, 38000, 42000, 48000, 45000, 42000, 38000, 45000, 50000, 48000,
                45000, 52000, 48000, 50000, 52000, 48000, 50000, 52000, 50000, 52000
            ];
            break;
        case '90 Days':
            newLabels = Array.from({length: 12}, (_, i) => 'Week ' + (i + 1));
            newData = [280000, 320000, 350000, 380000, 420000, 400000, 450000, 480000, 520000, 500000, 540000, 520000];
            break;
        default: return;
    }
    trafficOverviewChart.data.labels = newLabels;
    trafficOverviewChart.data.datasets[0].data = newData;
    if (period === '90 Days') {
        trafficOverviewChart.options.scales.x.ticks.maxTicksLimit = 12;
    } else {
        trafficOverviewChart.options.scales.x.ticks.maxTicksLimit = 10;
    }
    trafficOverviewChart.update('active');
}

function initProgressAnimations() {
    const progressBars = document.querySelectorAll('.browsers-list .progress-fill, .countries-list .progress-fill');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const targetWidth = entry.target.dataset.width || entry.target.style.width;
                entry.target.style.width = '0';
                entry.target.offsetHeight;
                setTimeout(() => {
                    entry.target.style.width = targetWidth;
                }, 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    progressBars.forEach(bar => {
        bar.dataset.width = bar.style.width;
        bar.style.width = '0';
        bar.style.transition = 'width 1s ease-out';
        observer.observe(bar);
    });
}

window.updateAnalyticsChartsTheme = function(theme) {
    const textColor = theme === 'dark' ? 'rgba(245, 245, 244, 0.7)' : 'rgba(26, 26, 26, 0.7)';
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';
    if (trafficOverviewChart) {
        trafficOverviewChart.options.scales.y.ticks.color = textColor;
        trafficOverviewChart.options.scales.x.ticks.color = textColor;
        trafficOverviewChart.options.scales.y.grid.color = gridColor;
        trafficOverviewChart.update();
    }
};

document.addEventListener('themeChanged', function(e) {
    const newTheme = e.detail.theme;
    window.updateAnalyticsChartsTheme(newTheme);
});