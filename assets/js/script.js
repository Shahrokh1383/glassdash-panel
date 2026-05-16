/**
 * GlassDash - 3D Glassmorphism Dashboard
 * Professional JavaScript Implementation
 */
document.addEventListener('DOMContentLoaded', function() {
    initSidebar();
    initThemeToggle();
    initCharts();
    initTabs();
    initAnimations();
    initTiltEffect();
});

/* ---------- Sidebar ---------- */
function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarClose = document.getElementById('sidebarClose');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.add('active');
            sidebarOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (sidebarClose) {
        sidebarClose.addEventListener('click', closeSidebar);
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', closeSidebar);
    }

    function closeSidebar() {
        if(sidebar) sidebar.classList.remove('active');
        if(sidebarOverlay) sidebarOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    window.addEventListener('resize', () => {
        if (window.innerWidth > 1199.98) {
            closeSidebar();
        }
    });
}

/* ---------- Theme Toggle ---------- */
function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const html = document.documentElement;
    const icon = themeToggle?.querySelector('i');

    const savedTheme = localStorage.getItem('theme') || 'dark';
    html.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
            
            const themeChangeEvent = new CustomEvent('themeChanged', {
                detail: { theme: newTheme }
            });
            document.dispatchEvent(themeChangeEvent);
            
            if (typeof updateChartsTheme === 'function') {
                updateChartsTheme(newTheme);
            }
        });
    }

    function updateThemeIcon(theme) {
        if (icon) {
            icon.className = theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon';
        }
    }
}

/* ---------- Charts ---------- */
let revenueChart;

function initCharts() {
    initRevenueChart();
}

function initRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? 'rgba(245, 245, 244, 0.7)' : 'rgba(26, 26, 26, 0.7)';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

    revenueChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Revenue',
                data: [65000, 72000, 58000, 75000, 82000, 68000, 78000, 85000, 92000, 88000, 95000, 88000],
                backgroundColor: [
                    'rgba(52, 211, 153, 0.8)', 'rgba(212, 165, 116, 0.8)', 'rgba(224, 122, 95, 0.8)',
                    'rgba(52, 211, 153, 0.8)', 'rgba(212, 165, 116, 0.8)', 'rgba(52, 211, 153, 0.8)',
                    'rgba(212, 165, 116, 0.8)', 'rgba(224, 122, 95, 0.8)', 'rgba(52, 211, 153, 0.8)',
                    'rgba(212, 165, 116, 0.8)', 'rgba(52, 211, 153, 0.8)', 'rgba(212, 165, 116, 0.8)'
                ],
                borderRadius: 8,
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
                        label: function(context) { return '$' + context.parsed.y.toLocaleString(); }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true, max: 100000,
                    ticks: { color: textColor, font: { size: 11 }, callback: function(value) { return '$' + value / 1000 + 'K'; } },
                    grid: { color: gridColor, drawBorder: false }
                },
                x: {
                    ticks: { color: textColor, font: { size: 11 } },
                    grid: { display: false, drawBorder: false }
                }
            },
            animation: { duration: 1500, easing: 'easeOutQuart' }
        }
    });
}

function updateChartsTheme(theme) {
    const textColor = theme === 'dark' ? 'rgba(245, 245, 244, 0.7)' : 'rgba(26, 26, 26, 0.7)';
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

    if (revenueChart) {
        revenueChart.options.scales.y.ticks.color = textColor;
        revenueChart.options.scales.x.ticks.color = textColor;
        revenueChart.options.scales.y.grid.color = gridColor;
        revenueChart.update();
    }
}

/* ---------- Tabs ---------- */
function initTabs() {
    const tabContainers = document.querySelectorAll('.chart-tabs');
    tabContainers.forEach(container => {
        const tabs = container.querySelectorAll('.tab-btn');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                if (revenueChart) {
                    const newData = Array.from({length: 12}, () => Math.floor(Math.random() * 40000) + 50000);
                    revenueChart.data.datasets[0].data = newData;
                    revenueChart.update('active');
                }
            });
        });
    });
}

/* ---------- Animations ---------- */
function initAnimations() {
    const observerOptions = { root: null, rootMargin: '0px', threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const cards = document.querySelectorAll('.glass-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = `all 0.6s ease ${index * 0.1}s`;
        observer.observe(card);
    });

}

/* ---------- 3D Tilt Effect ---------- */
function initTiltEffect() {
    const cards = document.querySelectorAll('.stat-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
            const rect = card.getBoundingClientRect();
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            const maxRotation = 10;
            const rotateX = ((mouseY - centerY) / centerY) * -maxRotation;
            const rotateY = ((mouseX - centerX) / centerX) * maxRotation;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px) scale(1.03)`;
            const glareX = (mouseX / rect.width) * 100;
            const glareY = (mouseY / rect.height) * 100;
            card.style.setProperty('--mouse-x', `${glareX}%`);
            card.style.setProperty('--mouse-y', `${glareY}%`);
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

/* ---------- Utils ---------- */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => { clearTimeout(timeout); func(...args); };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

window.addEventListener('resize', debounce(() => {
    if (revenueChart) revenueChart.resize();
    // Traffic chart resize removed
}, 250));

document.documentElement.style.scrollBehavior = 'smooth';