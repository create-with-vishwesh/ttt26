/* ============================================
   CloudIQ – App Logic & Data
   ============================================ */

// ===== Sample Data =====
const DAYS = 30;
const today = new Date(2026, 2, 29);

function generateDates(count, startOffset = 0) {
    const dates = [];
    for (let i = count - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i - startOffset);
        dates.push(d);
    }
    return dates;
}

function formatDate(d) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function formatCurrency(val) {
    if (val >= 1000) return (val / 1000).toFixed(1) + 'K';
    return val.toFixed(0);
}

function formatCurrencyFull(val) {
    return val.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

// Historical daily spend data
const dates = generateDates(DAYS);
const dateLabels = dates.map(formatDate);

const baseDailySpend = [
    2850, 2920, 2780, 3010, 2940, 3100, 2870, 2960, 3050, 2890,
    3200, 3150, 4820, 3100, 3050, 2980, 3220, 3180, 5640, 3090,
    3150, 3200, 3080, 3300, 3250, 3180, 3420, 3350, 3280, 3150
];

const computeSpend = baseDailySpend.map(v => Math.round(v * 0.52));
const storageSpend = baseDailySpend.map(v => Math.round(v * 0.23));
const networkSpend = baseDailySpend.map(v => Math.round(v * 0.15));
const databaseSpend = baseDailySpend.map(v => Math.round(v * 0.07));
const otherSpend = baseDailySpend.map((v, i) => v - computeSpend[i] - storageSpend[i] - networkSpend[i] - databaseSpend[i]);

const totalSpend = baseDailySpend.reduce((a, b) => a + b, 0);
const dailyAvg = Math.round(totalSpend / DAYS);

// Service breakdown
const serviceData = {
    labels: ['Compute (EC2/GCE)', 'Storage (S3/GCS)', 'Networking', 'Database (RDS)', 'Other'],
    values: [
        computeSpend.reduce((a, b) => a + b, 0),
        storageSpend.reduce((a, b) => a + b, 0),
        networkSpend.reduce((a, b) => a + b, 0),
        databaseSpend.reduce((a, b) => a + b, 0),
        otherSpend.reduce((a, b) => a + b, 0)
    ],
    colors: ['#6366f1', '#a78bfa', '#22d3ee', '#f472b6', '#64748b']
};

// Anomaly data
const anomalies = [
    {
        id: 1,
        date: 'Mar 13, 2026',
        dateIndex: 12,
        severity: 'high',
        title: 'Compute Spike – Team Alpha',
        description: 'Cost spike due to increased compute usage in Team Alpha. Auto-scaling triggered 4x the usual instance count during a load test.',
        cost: '$4,820',
        costValue: 4820,
        expectedCost: '$3,050',
        excess: '$1,770',
        rootCause: 'Team Alpha ran an unscheduled load test on the staging environment, triggering aggressive auto-scaling. 47 additional c5.2xlarge instances were provisioned across us-east-1 and eu-west-1 regions.',
        affectedService: 'Amazon EC2 (Compute)',
        region: 'us-east-1, eu-west-1',
        team: 'Team Alpha',
        recommendations: [
            'Set up auto-scaling cooldown periods to prevent rapid instance provisioning during load tests',
            'Create dedicated test environments with spending caps',
            'Implement budget alerts at 80% threshold for compute resources'
        ]
    },
    {
        id: 2,
        date: 'Mar 19, 2026',
        dateIndex: 18,
        severity: 'high',
        title: 'Data Transfer Surge',
        description: 'Unexpected spike in data egress costs from cross-region replication misconfiguration in Team Beta.',
        cost: '$5,640',
        costValue: 5640,
        expectedCost: '$3,100',
        excess: '$2,540',
        rootCause: 'A misconfigured cross-region replication policy in S3 caused redundant data copies between us-east-1 and ap-southeast-1. Over 12TB of data was transferred unnecessarily.',
        affectedService: 'Amazon S3 (Data Transfer)',
        region: 'us-east-1 → ap-southeast-1',
        team: 'Team Beta',
        recommendations: [
            'Review and audit cross-region replication policies monthly',
            'Use VPC endpoints for internal data transfers to avoid egress charges',
            'Set up CloudWatch alarms for data transfer volumes exceeding baseline'
        ]
    },
    {
        id: 3,
        date: 'Mar 27, 2026',
        dateIndex: 26,
        severity: 'medium',
        title: 'Database Cost Increase',
        description: 'Gradual increase in RDS costs due to provisioned IOPS exceeding typical usage by Team Gamma.',
        cost: '$3,420',
        costValue: 3420,
        expectedCost: '$3,150',
        excess: '$270',
        rootCause: 'Team Gamma upgraded their RDS instance to a larger tier for a one-time migration but didn\'t downgrade afterwards. Provisioned IOPS are 3x the actual read/write requirements.',
        affectedService: 'Amazon RDS (Database)',
        region: 'us-west-2',
        team: 'Team Gamma',
        recommendations: [
            'Downgrade the RDS instance to the previous tier after migration is complete',
            'Use Aurora Serverless for variable workloads to auto-scale database resources',
            'Set up weekly instance utilization reviews'
        ]
    }
];

// Team data for table
const teams = [
    { name: 'Team Alpha', abbr: 'TA', color: '#6366f1', service: 'Compute (EC2)', spend: 28400, percent: 29.4, trend: '+14.2%', trendDir: 'up', status: 'over' },
    { name: 'Team Beta', abbr: 'TB', color: '#a78bfa', service: 'Storage & Network', spend: 22100, percent: 22.9, trend: '+22.8%', trendDir: 'up', status: 'over' },
    { name: 'Team Gamma', abbr: 'TG', color: '#22d3ee', service: 'Database (RDS)', spend: 18600, percent: 19.3, trend: '+5.1%', trendDir: 'up', status: 'warning' },
    { name: 'Platform', abbr: 'PL', color: '#f472b6', service: 'Mixed Services', spend: 15200, percent: 15.7, trend: '-2.3%', trendDir: 'down', status: 'on-track' },
    { name: 'DevOps', abbr: 'DO', color: '#10b981', service: 'CI/CD & Monitoring', spend: 12200, percent: 12.6, trend: '+1.9%', trendDir: 'up', status: 'on-track' },
];

// Forecast data
const forecastDays30 = 30;
const forecastBase = 3200;
const forecastData = {
    7: { expected: 23100, min: 21800, max: 24400 },
    30: { expected: 98500, min: 89200, max: 108000 },
    90: { expected: 302000, min: 258000, max: 346000 }
};

// Forecast chart data generation
function generateForecastChartData(horizon) {
    const histDays = 30;
    const histDates = generateDates(histDays);
    const forecastDates = [];
    for (let i = 1; i <= horizon; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() + i);
        forecastDates.push(d);
    }

    const allDates = [...histDates, ...forecastDates];
    const allLabels = allDates.map(formatDate);

    // Historical accumulated daily
    const historical = [...baseDailySpend];

    // Forecast line
    const forecastLine = new Array(histDays).fill(null);
    forecastLine[histDays - 1] = baseDailySpend[histDays - 1]; // connect point
    const forecastMin = new Array(histDays).fill(null);
    forecastMin[histDays - 1] = baseDailySpend[histDays - 1];
    const forecastMax = new Array(histDays).fill(null);
    forecastMax[histDays - 1] = baseDailySpend[histDays - 1];

    for (let i = 0; i < horizon; i++) {
        const base = forecastBase + Math.sin(i * 0.3) * 200 + i * 8;
        const noise = (Math.random() - 0.5) * 150;
        const val = Math.round(base + noise);
        forecastLine.push(val);
        forecastMin.push(Math.round(val * 0.85));
        forecastMax.push(Math.round(val * 1.15));
        historical.push(null);
    }

    return { allLabels, historical, forecastLine, forecastMin, forecastMax, splitIndex: histDays };
}

// Alerts & insights data
const warnings = [
    {
        type: 'danger',
        title: 'Budget Overrun Imminent',
        desc: 'You are likely to exceed your monthly budget of $95,000 in approximately 10 days at the current spend rate.',
        time: '2 hours ago'
    },
    {
        type: 'warning',
        title: 'Compute Costs Rising',
        desc: 'EC2 costs have increased 14.2% compared to last month. Team Alpha is the primary contributor.',
        time: '5 hours ago'
    },
    {
        type: 'warning',
        title: 'Unused Reserved Instances',
        desc: '12 reserved instances in us-west-2 have been idle for over 7 days. Consider terminating or reassigning.',
        time: '1 day ago'
    },
    {
        type: 'danger',
        title: 'Data Transfer Anomaly',
        desc: 'Cross-region data transfer is 3.2x higher than baseline. Investigate replication policies.',
        time: '1 day ago'
    }
];

const insights = [
    {
        type: 'success',
        title: 'Reduce Idle Compute Resources',
        desc: 'Terminate 12 idle EC2 instances in us-west-2 to save an estimated $2,400/month.',
        time: 'Potential savings: $2,400/mo'
    },
    {
        type: 'info',
        title: 'Switch to Spot Instances',
        desc: 'Team Alpha\'s batch processing workloads are suitable for Spot Instances, potentially saving 60-70% on compute.',
        time: 'Potential savings: $4,800/mo'
    },
    {
        type: 'success',
        title: 'Right-size RDS Instances',
        desc: 'Team Gamma\'s db.r5.4xlarge instance is only using 23% CPU. Downgrade to db.r5.2xlarge.',
        time: 'Potential savings: $1,200/mo'
    },
    {
        type: 'info',
        title: 'Enable S3 Intelligent-Tiering',
        desc: '40% of S3 objects haven\'t been accessed in 90 days. Intelligent-Tiering could reduce storage costs.',
        time: 'Potential savings: $800/mo'
    },
    {
        type: 'success',
        title: 'Consolidate NAT Gateways',
        desc: 'Multiple NAT Gateways across 3 VPCs can be consolidated into a Transit Gateway setup.',
        time: 'Potential savings: $600/mo'
    }
];

// Budget data
const budgets = [
    { team: 'Team Alpha', spent: 28400, budget: 25000 },
    { team: 'Team Beta', spent: 22100, budget: 20000 },
    { team: 'Team Gamma', spent: 18600, budget: 22000 },
    { team: 'Platform', spent: 15200, budget: 18000 },
    { team: 'DevOps', spent: 12200, budget: 15000 },
];


// ===== Chart Configuration Defaults =====
Chart.defaults.color = '#8b92a5';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.plugins.tooltip.backgroundColor = '#1e2538';
Chart.defaults.plugins.tooltip.borderColor = 'rgba(255,255,255,0.08)';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.cornerRadius = 8;
Chart.defaults.plugins.tooltip.titleFont = { weight: '600', size: 13 };
Chart.defaults.plugins.tooltip.bodyFont = { size: 12 };
Chart.defaults.plugins.tooltip.displayColors = true;
Chart.defaults.plugins.tooltip.boxPadding = 4;
Chart.defaults.scale.grid = { color: 'rgba(255,255,255,0.04)' };
Chart.defaults.scale.border = { color: 'rgba(255,255,255,0.06)' };

const gridColor = 'rgba(255,255,255,0.04)';


// ===== Chart Instances =====
let dailySpendChart, serviceBreakdownChart, anomalyChart, forecastChart, simulationChart;


// ===== Initialize Dashboard =====
function initDashboard() {
    animateKPIs();
    createDailySpendChart();
    createServiceBreakdownChart();
    populateTeamTable();
}

function animateKPIs() {
    animateValue('kpiTotalSpend', 0, totalSpend, 1200);
    animateValue('kpiDailyAvg', 0, dailyAvg, 1000);
    animateCounter('kpiAnomalies', 0, 3, 800);
    animateValue('kpiForecast', 0, forecastData[30].expected, 1400);
}

function animateValue(elementId, start, end, duration) {
    const el = document.getElementById(elementId);
    const startTime = performance.now();
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(start + (end - start) * eased);
        el.textContent = formatCurrencyFull(value);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

function animateCounter(elementId, start, end, duration) {
    const el = document.getElementById(elementId);
    const startTime = performance.now();
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(start + (end - start) * eased);
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ===== Daily Spend Chart =====
function createDailySpendChart() {
    const ctx = document.getElementById('dailySpendChart').getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 280);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    dailySpendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dateLabels,
            datasets: [{
                label: 'Daily Spend',
                data: baseDailySpend,
                borderColor: '#6366f1',
                backgroundColor: gradient,
                fill: true,
                tension: 0.35,
                borderWidth: 2.5,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#161b28',
                pointBorderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: '#818cf8',
                pointHoverBorderColor: '#fff',
                pointHoverBorderWidth: 2,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `Spend: $${ctx.parsed.y.toLocaleString()}`
                    }
                }
            },
            scales: {
                x: {
                    ticks: { maxTicksLimit: 10, font: { size: 11 } },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: false,
                    ticks: {
                        callback: (v) => '$' + formatCurrency(v),
                        font: { size: 11 }
                    },
                    grid: { color: gridColor }
                }
            }
        }
    });

    // Toggle handler
    document.getElementById('spendToggle').addEventListener('click', (e) => {
        const btn = e.target.closest('.toggle-btn');
        if (!btn) return;
        document.querySelectorAll('#spendToggle .toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const view = btn.dataset.view;

        if (view === 'stacked') {
            dailySpendChart.data.datasets = [
                { label: 'Compute', data: computeSpend, backgroundColor: 'rgba(99,102,241,0.7)', borderColor: '#6366f1', borderWidth: 1, fill: true },
                { label: 'Storage', data: storageSpend, backgroundColor: 'rgba(167,139,250,0.7)', borderColor: '#a78bfa', borderWidth: 1, fill: true },
                { label: 'Network', data: networkSpend, backgroundColor: 'rgba(34,211,238,0.7)', borderColor: '#22d3ee', borderWidth: 1, fill: true },
                { label: 'Database', data: databaseSpend, backgroundColor: 'rgba(244,114,182,0.7)', borderColor: '#f472b6', borderWidth: 1, fill: true },
                { label: 'Other', data: otherSpend, backgroundColor: 'rgba(100,116,139,0.7)', borderColor: '#64748b', borderWidth: 1, fill: true },
            ];
            dailySpendChart.options.scales.y.stacked = true;
            dailySpendChart.options.scales.x.stacked = true;
            dailySpendChart.config.type = 'bar';
        } else {
            const gradient2 = dailySpendChart.ctx.createLinearGradient(0, 0, 0, 280);
            gradient2.addColorStop(0, 'rgba(99, 102, 241, 0.3)');
            gradient2.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
            dailySpendChart.data.datasets = [{
                label: 'Daily Spend', data: baseDailySpend, borderColor: '#6366f1',
                backgroundColor: gradient2, fill: true, tension: 0.35, borderWidth: 2.5,
                pointRadius: 0, pointHoverRadius: 6, pointHoverBackgroundColor: '#818cf8',
                pointHoverBorderColor: '#fff', pointHoverBorderWidth: 2,
            }];
            dailySpendChart.options.scales.y.stacked = false;
            dailySpendChart.options.scales.x.stacked = false;
            dailySpendChart.config.type = 'line';
        }
        dailySpendChart.update();
    });
}

// ===== Service Breakdown Doughnut =====
function createServiceBreakdownChart() {
    const ctx = document.getElementById('serviceBreakdownChart').getContext('2d');

    serviceBreakdownChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: serviceData.labels,
            datasets: [{
                data: serviceData.values,
                backgroundColor: serviceData.colors,
                borderColor: '#161b28',
                borderWidth: 3,
                hoverOffset: 8,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = ((ctx.raw / total) * 100).toFixed(1);
                            return `${ctx.label}: $${ctx.raw.toLocaleString()} (${pct}%)`;
                        }
                    }
                }
            }
        }
    });

    // Build legend
    const legendContainer = document.getElementById('serviceLegend');
    const total = serviceData.values.reduce((a, b) => a + b, 0);
    serviceData.labels.forEach((label, i) => {
        const pct = ((serviceData.values[i] / total) * 100).toFixed(1);
        legendContainer.innerHTML += `
            <div class="legend-item">
                <div class="legend-left">
                    <div class="legend-color" style="background:${serviceData.colors[i]}"></div>
                    <span class="legend-label">${label}</span>
                </div>
                <span class="legend-value">$${formatCurrency(serviceData.values[i])} (${pct}%)</span>
            </div>`;
    });
}

// ===== Team Table =====
function populateTeamTable() {
    const tbody = document.getElementById('teamTableBody');
    teams.forEach(team => {
        const row = `
            <tr>
                <td>
                    <div class="team-name">
                        <div class="team-avatar" style="background:${team.color}">${team.abbr}</div>
                        <span>${team.name}</span>
                    </div>
                </td>
                <td style="color:var(--text-secondary)">${team.service}</td>
                <td><strong>$${formatCurrencyFull(team.spend)}</strong></td>
                <td>
                    <div class="percent-bar">
                        <div class="percent-bar-track">
                            <div class="percent-bar-fill" style="width:${team.percent}%;background:${team.color}"></div>
                        </div>
                        <span style="font-size:0.75rem;color:var(--text-secondary)">${team.percent}%</span>
                    </div>
                </td>
                <td><span class="trend-indicator ${team.trendDir}">${team.trendDir === 'up' ? '↑' : '↓'} ${team.trend}</span></td>
                <td><span class="status-badge ${team.status}">${team.status === 'on-track' ? '● On Track' : team.status === 'warning' ? '● Warning' : '● Over Budget'}</span></td>
            </tr>`;
        tbody.innerHTML += row;
    });
}


// ===== Anomaly Section =====
function initAnomalies() {
    createAnomalyChart();
    renderAnomalyCards('all');
    setupAnomalyFilters();
    setupModal();
}

function createAnomalyChart() {
    const ctx = document.getElementById('anomalyChart').getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 280);
    gradient.addColorStop(0, 'rgba(99, 102, 241, 0.2)');
    gradient.addColorStop(1, 'rgba(99, 102, 241, 0.0)');

    // Anomaly annotations
    const annotations = {};
    anomalies.forEach((a, i) => {
        annotations['anomaly' + i] = {
            type: 'point',
            xValue: dateLabels[a.dateIndex],
            yValue: baseDailySpend[a.dateIndex],
            backgroundColor: a.severity === 'high' ? '#ef4444' : a.severity === 'medium' ? '#f59e0b' : '#3b82f6',
            borderColor: '#fff',
            borderWidth: 2,
            radius: 8,
            pointStyle: 'circle',
        };
        annotations['line' + i] = {
            type: 'line',
            xMin: dateLabels[a.dateIndex],
            xMax: dateLabels[a.dateIndex],
            borderColor: a.severity === 'high' ? 'rgba(239,68,68,0.3)' : a.severity === 'medium' ? 'rgba(245,158,11,0.3)' : 'rgba(59,130,246,0.3)',
            borderWidth: 1,
            borderDash: [4, 4],
        };
    });

    anomalyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dateLabels,
            datasets: [{
                label: 'Daily Spend',
                data: baseDailySpend,
                borderColor: '#6366f1',
                backgroundColor: gradient,
                fill: true,
                tension: 0.35,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 5,
            }, {
                label: 'Expected Baseline',
                data: new Array(DAYS).fill(3100),
                borderColor: 'rgba(255,255,255,0.15)',
                borderWidth: 1,
                borderDash: [6, 4],
                pointRadius: 0,
                fill: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: true, position: 'top', align: 'end', labels: { usePointStyle: true, pointStyle: 'circle', padding: 20, font: { size: 11 } } },
                annotation: { annotations },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}`
                    }
                }
            },
            scales: {
                x: { ticks: { maxTicksLimit: 10, font: { size: 11 } }, grid: { display: false } },
                y: { beginAtZero: false, ticks: { callback: (v) => '$' + formatCurrency(v) }, grid: { color: gridColor } }
            }
        }
    });
}

function renderAnomalyCards(filter) {
    const grid = document.getElementById('anomalyGrid');
    grid.innerHTML = '';
    const filtered = filter === 'all' ? anomalies : anomalies.filter(a => a.severity === filter);

    filtered.forEach(a => {
        const card = document.createElement('div');
        card.className = `anomaly-card ${a.severity}`;
        card.dataset.id = a.id;
        card.innerHTML = `
            <div class="anomaly-card-header">
                <span class="anomaly-severity ${a.severity}">
                    <span class="severity-dot ${a.severity}"></span>
                    ${a.severity}
                </span>
                <span class="anomaly-date">${a.date}</span>
            </div>
            <h3 class="anomaly-title">${a.title}</h3>
            <p class="anomaly-description">${a.description}</p>
            <div class="anomaly-footer">
                <span class="anomaly-cost">${a.cost}</span>
                <span class="anomaly-view-btn">
                    View Details
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
                </span>
            </div>`;
        card.addEventListener('click', () => openAnomalyModal(a));
        grid.appendChild(card);
    });
}

function setupAnomalyFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderAnomalyCards(btn.dataset.severity);
        });
    });
}

function openAnomalyModal(anomaly) {
    const modal = document.getElementById('anomalyModal');
    const body = document.getElementById('modalBody');

    body.innerHTML = `
        <h2>${anomaly.title}</h2>
        <div class="detail-row">
            <span class="detail-label">Date</span>
            <span class="detail-value">${anomaly.date}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Severity</span>
            <span class="detail-value"><span class="anomaly-severity ${anomaly.severity}"><span class="severity-dot ${anomaly.severity}"></span> ${anomaly.severity.charAt(0).toUpperCase() + anomaly.severity.slice(1)}</span></span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Actual Cost</span>
            <span class="detail-value" style="font-weight:600;color:var(--color-danger)">${anomaly.cost}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Expected Cost</span>
            <span class="detail-value">${anomaly.expectedCost}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Excess Spend</span>
            <span class="detail-value" style="font-weight:600;color:var(--color-warning)">${anomaly.excess}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Service</span>
            <span class="detail-value">${anomaly.affectedService}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Region</span>
            <span class="detail-value">${anomaly.region}</span>
        </div>
        <div class="detail-row">
            <span class="detail-label">Team</span>
            <span class="detail-value">${anomaly.team}</span>
        </div>
        <div class="root-cause-box">
            <h3>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                Root Cause Analysis
            </h3>
            <p>${anomaly.rootCause}</p>
        </div>
        <div class="recommendation-list">
            <h3 style="font-size:0.875rem;font-weight:600;margin-bottom:12px;">Recommendations</h3>
            ${anomaly.recommendations.map(r => `
                <div class="recommendation-item">
                    <div class="rec-icon">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <span class="rec-text">${r}</span>
                </div>
            `).join('')}
        </div>`;

    modal.classList.remove('hidden');
}

function setupModal() {
    document.getElementById('modalClose').addEventListener('click', () => {
        document.getElementById('anomalyModal').classList.add('hidden');
    });
    document.getElementById('anomalyModal').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) {
            document.getElementById('anomalyModal').classList.add('hidden');
        }
    });
}


// ===== Forecast Section =====
function initForecast() {
    updateForecastKPIs();
    createForecastChart(30);
    setupForecastHorizon();
}

function updateForecastKPIs() {
    document.getElementById('forecast7Value').textContent = '$' + formatCurrencyFull(forecastData[7].expected);
    document.getElementById('forecast7Min').textContent = '$' + formatCurrencyFull(forecastData[7].min);
    document.getElementById('forecast7Max').textContent = '$' + formatCurrencyFull(forecastData[7].max);

    document.getElementById('forecast30Value').textContent = '$' + formatCurrencyFull(forecastData[30].expected);
    document.getElementById('forecast30Min').textContent = '$' + formatCurrencyFull(forecastData[30].min);
    document.getElementById('forecast30Max').textContent = '$' + formatCurrencyFull(forecastData[30].max);

    document.getElementById('forecast90Value').textContent = '$' + formatCurrencyFull(forecastData[90].expected);
    document.getElementById('forecast90Min').textContent = '$' + formatCurrencyFull(forecastData[90].min);
    document.getElementById('forecast90Max').textContent = '$' + formatCurrencyFull(forecastData[90].max);
}

function createForecastChart(horizon) {
    const ctx = document.getElementById('forecastChart').getContext('2d');
    const data = generateForecastChartData(horizon);

    if (forecastChart) forecastChart.destroy();

    const gradientHist = ctx.createLinearGradient(0, 0, 0, 380);
    gradientHist.addColorStop(0, 'rgba(99,102,241,0.2)');
    gradientHist.addColorStop(1, 'rgba(99,102,241,0)');

    const gradientForecast = ctx.createLinearGradient(0, 0, 0, 380);
    gradientForecast.addColorStop(0, 'rgba(16,185,129,0.15)');
    gradientForecast.addColorStop(1, 'rgba(16,185,129,0)');

    forecastChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.allLabels,
            datasets: [
                {
                    label: 'Historical Spend',
                    data: data.historical,
                    borderColor: '#6366f1',
                    backgroundColor: gradientHist,
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 5,
                },
                {
                    label: 'Forecast',
                    data: data.forecastLine,
                    borderColor: '#10b981',
                    backgroundColor: gradientForecast,
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2.5,
                    borderDash: [6, 3],
                    pointRadius: 0,
                    pointHoverRadius: 5,
                },
                {
                    label: 'Confidence Max',
                    data: data.forecastMax,
                    borderColor: 'rgba(16,185,129,0.2)',
                    backgroundColor: 'rgba(16,185,129,0.06)',
                    fill: '+1',
                    tension: 0.35,
                    borderWidth: 1,
                    pointRadius: 0,
                },
                {
                    label: 'Confidence Min',
                    data: data.forecastMin,
                    borderColor: 'rgba(16,185,129,0.2)',
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0.35,
                    borderWidth: 1,
                    pointRadius: 0,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: {
                    display: true, position: 'top', align: 'end',
                    labels: {
                        usePointStyle: true, pointStyle: 'circle', padding: 20, font: { size: 11 },
                        filter: (item) => !item.text.includes('Confidence')
                    }
                },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            if (ctx.dataset.label.includes('Confidence')) return null;
                            return ctx.parsed.y != null ? `${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}` : null;
                        }
                    }
                },
                annotation: {
                    annotations: {
                        todayLine: {
                            type: 'line',
                            xMin: data.allLabels[data.splitIndex - 1],
                            xMax: data.allLabels[data.splitIndex - 1],
                            borderColor: 'rgba(255,255,255,0.2)',
                            borderWidth: 2,
                            borderDash: [4, 4],
                            label: {
                                display: true,
                                content: 'Today',
                                position: 'start',
                                font: { size: 11, weight: '500' },
                                color: 'rgba(255,255,255,0.5)',
                                backgroundColor: 'transparent',
                            }
                        }
                    }
                }
            },
            scales: {
                x: { ticks: { maxTicksLimit: 12, font: { size: 11 } }, grid: { display: false } },
                y: { beginAtZero: false, ticks: { callback: (v) => '$' + formatCurrency(v) }, grid: { color: gridColor } }
            }
        }
    });
}

function setupForecastHorizon() {
    document.getElementById('forecastHorizon').addEventListener('click', (e) => {
        const btn = e.target.closest('.toggle-btn');
        if (!btn) return;
        document.querySelectorAll('#forecastHorizon .toggle-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        createForecastChart(parseInt(btn.dataset.horizon));
    });
}


// ===== Alerts Section =====
function initAlerts() {
    renderWarnings();
    renderInsights();
    renderBudgetBars();
}

function renderWarnings() {
    const container = document.getElementById('warningsList');
    warnings.forEach(w => {
        container.innerHTML += `
            <div class="alert-item">
                <div class="alert-icon ${w.type}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${w.type === 'danger'
                            ? '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
                            : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>'}
                    </svg>
                </div>
                <div class="alert-content">
                    <div class="alert-title">${w.title}</div>
                    <div class="alert-desc">${w.desc}</div>
                    <div class="alert-time">${w.time}</div>
                </div>
            </div>`;
    });
}

function renderInsights() {
    const container = document.getElementById('insightsList');
    insights.forEach(ins => {
        container.innerHTML += `
            <div class="alert-item">
                <div class="alert-icon ${ins.type}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        ${ins.type === 'success'
                            ? '<polyline points="20 6 9 17 4 12"/>'
                            : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'}
                    </svg>
                </div>
                <div class="alert-content">
                    <div class="alert-title">${ins.title}</div>
                    <div class="alert-desc">${ins.desc}</div>
                    <div class="alert-time" style="color:var(--color-success)">${ins.time}</div>
                </div>
            </div>`;
    });
}

function renderBudgetBars() {
    const container = document.getElementById('budgetBars');
    budgets.forEach(b => {
        const pct = Math.min((b.spent / b.budget) * 100, 120);
        const cls = pct > 100 ? 'danger' : pct > 80 ? 'warning' : 'safe';
        container.innerHTML += `
            <div class="budget-row">
                <span class="budget-label">${b.team}</span>
                <div class="budget-track">
                    <div class="budget-fill ${cls}" style="width:${Math.min(pct, 100)}%"></div>
                    ${pct <= 100 ? `<div class="budget-threshold" style="left:90%"></div>` : ''}
                </div>
                <div class="budget-values">
                    <span class="budget-spent">$${formatCurrencyFull(b.spent)}</span>
                    <span class="budget-limit">/ $${formatCurrencyFull(b.budget)}</span>
                </div>
            </div>`;
    });
}


// ===== Simulation Section =====
function initSimulation() {
    createSimulationChart();
    setupSimSliders();
}

function createSimulationChart() {
    const ctx = document.getElementById('simulationChart').getContext('2d');
    const data = generateForecastChartData(30);

    if (simulationChart) simulationChart.destroy();

    const gradientHist = ctx.createLinearGradient(0, 0, 0, 380);
    gradientHist.addColorStop(0, 'rgba(99,102,241,0.2)');
    gradientHist.addColorStop(1, 'rgba(99,102,241,0)');

    simulationChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.allLabels,
            datasets: [
                {
                    label: 'Historical',
                    data: data.historical,
                    borderColor: '#6366f1',
                    backgroundColor: gradientHist,
                    fill: true,
                    tension: 0.35,
                    borderWidth: 2,
                    pointRadius: 0,
                },
                {
                    label: 'Baseline Forecast',
                    data: data.forecastLine,
                    borderColor: '#64748b',
                    borderWidth: 1.5,
                    borderDash: [6, 4],
                    tension: 0.35,
                    pointRadius: 0,
                    fill: false,
                },
                {
                    label: 'Simulated Forecast',
                    data: [...data.forecastLine],
                    borderColor: '#10b981',
                    borderWidth: 2.5,
                    tension: 0.35,
                    pointRadius: 0,
                    fill: false,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { display: true, position: 'top', align: 'end', labels: { usePointStyle: true, pointStyle: 'circle', padding: 20, font: { size: 11 } } },
                tooltip: {
                    callbacks: {
                        label: (ctx) => ctx.parsed.y != null ? `${ctx.dataset.label}: $${ctx.parsed.y.toLocaleString()}` : null
                    }
                },
                annotation: {
                    annotations: {
                        todayLine: {
                            type: 'line',
                            xMin: data.allLabels[29],
                            xMax: data.allLabels[29],
                            borderColor: 'rgba(255,255,255,0.2)',
                            borderWidth: 2,
                            borderDash: [4, 4],
                        }
                    }
                }
            },
            scales: {
                x: { ticks: { maxTicksLimit: 12, font: { size: 11 } }, grid: { display: false } },
                y: { beginAtZero: false, ticks: { callback: (v) => '$' + formatCurrency(v) }, grid: { color: gridColor } }
            }
        }
    });

    // Store baseline
    simulationChart._baselineForecast = [...data.forecastLine];
    simulationChart._baselineTotal = data.forecastLine.filter(v => v !== null).reduce((a, b) => a + b, 0);
}

function setupSimSliders() {
    const sliders = ['simCompute', 'simStorage', 'simNetwork'];
    const weights = { simCompute: 0.52, simStorage: 0.23, simNetwork: 0.15 };

    sliders.forEach(id => {
        const slider = document.getElementById(id);
        const valueEl = document.getElementById(id + 'Value');
        slider.addEventListener('input', () => {
            const val = parseInt(slider.value);
            valueEl.textContent = (val >= 0 ? '+' : '') + val + '%';
            valueEl.style.color = val < 0 ? 'var(--color-success)' : val > 0 ? 'var(--color-danger)' : 'var(--accent-primary-hover)';
            updateSimulation();
        });
    });

    document.getElementById('simReset').addEventListener('click', () => {
        sliders.forEach(id => {
            document.getElementById(id).value = 0;
            document.getElementById(id + 'Value').textContent = '0%';
            document.getElementById(id + 'Value').style.color = 'var(--accent-primary-hover)';
        });
        updateSimulation();
    });

    function updateSimulation() {
        const computeChange = parseInt(document.getElementById('simCompute').value) / 100;
        const storageChange = parseInt(document.getElementById('simStorage').value) / 100;
        const networkChange = parseInt(document.getElementById('simNetwork').value) / 100;

        const baseline = simulationChart._baselineForecast;
        const simulated = baseline.map(val => {
            if (val === null) return null;
            const computePart = val * 0.52 * (1 + computeChange);
            const storagePart = val * 0.23 * (1 + storageChange);
            const networkPart = val * 0.15 * (1 + networkChange);
            const otherPart = val * 0.10;
            return Math.round(computePart + storagePart + networkPart + otherPart);
        });

        simulationChart.data.datasets[2].data = simulated;

        // Update color based on direction
        const simTotal = simulated.filter(v => v !== null).reduce((a, b) => a + b, 0);
        const baseTotal = simulationChart._baselineTotal;
        const diff = simTotal - baseTotal;

        if (diff < 0) {
            simulationChart.data.datasets[2].borderColor = '#10b981';
        } else if (diff > 0) {
            simulationChart.data.datasets[2].borderColor = '#ef4444';
        } else {
            simulationChart.data.datasets[2].borderColor = '#10b981';
        }

        simulationChart.update('none');

        // Update result card
        const simResultValue = document.getElementById('simResultValue');
        const simResultDiff = document.getElementById('simResultDiff');

        // Calculate 30-day projected value based on changes
        const baseExpected = forecastData[30].expected;
        const adjustedExpected = Math.round(
            baseExpected * 0.52 * (1 + computeChange) +
            baseExpected * 0.23 * (1 + storageChange) +
            baseExpected * 0.15 * (1 + networkChange) +
            baseExpected * 0.10
        );

        simResultValue.textContent = '$' + formatCurrencyFull(adjustedExpected);

        const totalDiff = adjustedExpected - baseExpected;
        if (totalDiff < 0) {
            simResultDiff.textContent = '↓ $' + formatCurrencyFull(Math.abs(totalDiff)) + ' savings';
            simResultDiff.className = 'sim-result-diff savings';
        } else if (totalDiff > 0) {
            simResultDiff.textContent = '↑ $' + formatCurrencyFull(totalDiff) + ' increase';
            simResultDiff.className = 'sim-result-diff increase';
        } else {
            simResultDiff.textContent = 'No change from baseline';
            simResultDiff.className = 'sim-result-diff';
        }
    }

    // Initial update
    const simResultValue = document.getElementById('simResultValue');
    simResultValue.textContent = '$' + formatCurrencyFull(forecastData[30].expected);
    document.getElementById('simResultDiff').textContent = 'No change from baseline';
}


// ===== Navigation =====
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = {
        dashboard: 'section-dashboard',
        anomalies: 'section-anomalies',
        forecast: 'section-forecast',
        alerts: 'section-alerts',
        simulation: 'section-simulation',
    };

    const breadcrumbNames = {
        dashboard: 'Overview',
        anomalies: 'Detection',
        forecast: 'Predictions',
        alerts: 'Notifications',
        simulation: 'Scenario Builder',
    };

    const sectionNames = {
        dashboard: 'Dashboard',
        anomalies: 'Anomalies',
        forecast: 'Forecast',
        alerts: 'Alerts',
        simulation: 'What-If',
    };

    const initialized = { dashboard: true, anomalies: false, forecast: false, alerts: false, simulation: false };

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.dataset.section;

            // Update active nav
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');

            // Show/hide sections
            Object.values(sections).forEach(id => {
                document.getElementById(id).classList.add('hidden');
            });
            document.getElementById(sections[section]).classList.remove('hidden');

            // Breadcrumbs
            document.getElementById('breadcrumbSection').textContent = sectionNames[section];
            document.getElementById('breadcrumbPage').textContent = breadcrumbNames[section];

            // Lazy init
            if (!initialized[section]) {
                initialized[section] = true;
                switch (section) {
                    case 'anomalies': initAnomalies(); break;
                    case 'forecast': initForecast(); break;
                    case 'alerts': initAlerts(); break;
                    case 'simulation': initSimulation(); break;
                }
            }

            // Scroll to top
            document.getElementById('contentArea').scrollTop = 0;
        });
    });
}


// ===== Refresh Button =====
function setupRefresh() {
    document.getElementById('refreshBtn').addEventListener('click', function () {
        const btn = this;
        btn.style.animation = 'spin 0.7s ease';
        btn.addEventListener('animationend', () => { btn.style.animation = ''; }, { once: true });
    });
}

// Spin animation
const style = document.createElement('style');
style.textContent = `@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`;
document.head.appendChild(style);


// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    setupRefresh();
    initDashboard();
});
