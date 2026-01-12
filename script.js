// Global state
let investigationRunning = false;
let chartInstances = {};

// DOM Elements
const sidePanel = document.getElementById('sidePanel');
const investigateBtn = document.getElementById('investigateBtnTop');
const closePanelBtn = document.getElementById('closePanelBtn');
const presetOptions = document.getElementById('presetOptions');
const investigationResults = document.getElementById('investigationResults');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const floatingBtn = document.getElementById('floatingInvestigateBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initializeCharts();
    setupEventListeners();
    setupAnomalyZones();
});

// Event Listeners
function setupEventListeners() {
    // Open panel
    investigateBtn.addEventListener('click', () => openPanel());

    // Close panel
    closePanelBtn.addEventListener('click', () => closePanel());

    // Preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.addEventListener('click', handlePresetClick);
    });

    // Chat input
    sendBtn.addEventListener('click', handleChatSubmit);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChatSubmit();
    });
}

// Panel Controls
function openPanel() {
    sidePanel.classList.add('open');
}

function closePanel() {
    sidePanel.classList.remove('open');
}

// Anomaly Zone Setup
function setupAnomalyZones() {
    // Wait a bit for charts to render
    setTimeout(() => {
        positionAllAnomalyZones();
        
        // Set up hover handlers for anomaly zones
        setupAnomalyHover();
    }, 100);
    
    // Reposition on window resize
    window.addEventListener('resize', debounce(positionAllAnomalyZones, 100));
}

function positionAllAnomalyZones() {
    positionAnomalyZone('anomalyZone1', 'chart1', 0.38, 0.12); // 38-50% of chart width
    positionAnomalyZone('anomalyZone2', 'chart3', 0.70, 0.15); // 70-85% of chart width
}

function debounce(fn, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn.apply(this, args), delay);
    };
}

function positionAnomalyZone(zoneId, chartId, startPercent, widthPercent) {
    const zone = document.getElementById(zoneId);
    const chart = chartInstances[chartId];
    
    if (!zone || !chart) return;
    
    const chartArea = chart.chartArea;
    if (!chartArea) return;
    
    const canvas = chart.canvas;
    const widgetContent = canvas.parentElement;
    
    // Calculate position relative to the widget content container
    const chartLeft = chartArea.left;
    const chartWidth = chartArea.right - chartArea.left;
    const chartTop = chartArea.top;
    const chartHeight = chartArea.bottom - chartArea.top;
    
    zone.style.left = (chartLeft + chartWidth * startPercent) + 'px';
    zone.style.width = (chartWidth * widthPercent) + 'px';
    zone.style.top = chartTop + 'px';
    zone.style.height = chartHeight + 'px';
}

function setupAnomalyHover() {
    const anomalyZones = document.querySelectorAll('.anomaly-zone');
    let hideTimeout;
    
    anomalyZones.forEach(zone => {
        zone.addEventListener('mouseenter', (e) => {
            clearTimeout(hideTimeout);
            showFloatingButton(e);
        });
        
        zone.addEventListener('mousemove', (e) => {
            updateFloatingButtonPosition(e);
        });
        
        zone.addEventListener('mouseleave', () => {
            hideTimeout = setTimeout(() => {
                hideFloatingButton();
            }, 100);
        });
        
        // Click on the anomaly zone directly triggers investigation
        zone.addEventListener('click', () => {
            hideFloatingButton();
            openPanel();
            setTimeout(() => startInvestigation(), 300);
        });
    });
    
    // Keep button visible when hovering over it
    floatingBtn.addEventListener('mouseenter', () => {
        clearTimeout(hideTimeout);
    });
    
    floatingBtn.addEventListener('mouseleave', () => {
        hideFloatingButton();
    });
    
    // Click handler for the floating button (backup)
    floatingBtn.addEventListener('click', () => {
        hideFloatingButton();
        openPanel();
        setTimeout(() => startInvestigation(), 300);
    });
}

function showFloatingButton(e) {
    floatingBtn.classList.add('visible');
    updateFloatingButtonPosition(e);
}

function updateFloatingButtonPosition(e) {
    floatingBtn.style.left = e.clientX + 'px';
    floatingBtn.style.top = (e.clientY + 25) + 'px';
}

function hideFloatingButton() {
    floatingBtn.classList.remove('visible');
}

// Preset Button Handler
function handlePresetClick(e) {
    const btnText = e.target.closest('.preset-btn').querySelector('.preset-title').textContent;

    if (btnText.includes('Triage dashboard')) {
        startInvestigation();
    } else if (btnText.includes('related resources')) {
        showRelatedResources();
    } else if (btnText.includes('custom investigation')) {
        focusChatInput();
    }
}

// Chat Handler
function handleChatSubmit() {
    const message = chatInput.value.trim();
    if (!message) return;

    addUserMessage(message);
    chatInput.value = '';

    // Simulate response
    setTimeout(() => {
        addAssistantMessage('I can help you investigate that. Let me analyze the data...');
    }, 500);
}

function addUserMessage(text) {
    const messageCard = document.createElement('div');
    messageCard.className = 'result-card';
    messageCard.innerHTML = `
        <div class="result-header">You</div>
        <div class="result-content">${text}</div>
    `;
    investigationResults.appendChild(messageCard);
    scrollToBottom();
}

function addAssistantMessage(text) {
    const messageCard = document.createElement('div');
    messageCard.className = 'result-card';
    messageCard.innerHTML = `
        <div class="result-header">Bits Assistant</div>
        <div class="result-content">${text}</div>
    `;
    investigationResults.appendChild(messageCard);
    scrollToBottom();
}

function focusChatInput() {
    chatInput.focus();
}

// Investigation Flow
async function startInvestigation() {
    if (investigationRunning) return;
    investigationRunning = true;

    // Hide preset options
    presetOptions.style.display = 'none';

    // Clear previous results
    investigationResults.innerHTML = '';

    // Create the Dashboard triage section container
    const triageSection = document.createElement('div');
    triageSection.id = 'triageSection';
    triageSection.className = 'triage-section';
    
    // Add section header
    const sectionHeader = document.createElement('h3');
    sectionHeader.className = 'section-header';
    sectionHeader.textContent = 'Dashboard triage';
    triageSection.appendChild(sectionHeader);
    
    // Create content container for triage results
    const triageContent = document.createElement('div');
    triageContent.id = 'triageContent';
    triageContent.className = 'triage-content';
    triageSection.appendChild(triageContent);
    
    investigationResults.appendChild(triageSection);

    // Create a container for evidence that will be collapsible later
    const evidenceContainer = document.createElement('div');
    evidenceContainer.id = 'evidenceContainer';
    evidenceContainer.className = 'evidence-container';
    triageContent.appendChild(evidenceContainer);

    // Step 1: Scanning for anomalies (shows at 4 seconds)
    const anomalyLoader = addScanningStatusSync('Scanning for concurrent anomalies...', evidenceContainer);
    await delay(4000);
    removeElement(anomalyLoader);

    await addResultToContainer({
        header: 'Anomalies Found',
        content: 'Found <strong>3 co-occurring anomalies</strong> around 11:50 UTC',
        items: [
            'Container count spike (+45%)',
            'Shopist Kafka lag increase (2.3s delay)',
            'Request latency increase in checkout service'
        ]
    }, evidenceContainer);

    // Step 2: Looking at logs and traces (shows at 13 seconds total, so 9 more seconds)
    const logsLoader = addScanningStatusSync('Looking at related logs and traces...', evidenceContainer);
    await delay(9000);
    removeElement(logsLoader);

    await addResultToContainer({
        header: 'From logs',
        content: 'Elevated Kafka client errors/timeouts from checkout-consumer, partition assignment churn',
        type: 'evidence'
    }, evidenceContainer);

    await delay(300);
    await addResultToContainer({
        header: 'From traces',
        content: 'Slow partition assignment during rebalance operations',
        type: 'evidence'
    }, evidenceContainer);

    // Step 3: Generating summary (shows at 16 seconds total, so 3 more seconds)
    const summaryLoader = addScanningStatusSync('Summarizing...', triageContent);
    await delay(2700);
    removeElement(summaryLoader);

    // Auto-collapse the evidence section
    collapseEvidenceSection(evidenceContainer);

    await addResultToContainer({
        header: 'Issue Summary',
        content: '<strong>Potential issue: Checkout path degradation in us1.production</strong>, likely tied to the Delance Kafka cluster (brokers/produce/consume), causing slower checkouts and intermittent failures.',
        type: 'issue-summary'
    }, triageContent);

    // Step 4: Action buttons
    await delay(500);
    addActionButtons(triageContent);

    investigationRunning = false;
}

// Helper Functions
function addScanningStatusSync(text, container = investigationResults) {
    const status = document.createElement('div');
    status.className = 'scanning-status';
    status.innerHTML = `
        <div class="loading-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
        <span>${text}</span>
    `;
    container.appendChild(status);
    scrollToBottom();
    return status;
}

function removeElement(element) {
    if (element && element.parentNode) {
        element.remove();
    }
}

function collapseEvidenceSection(evidenceContainer) {
    // Create collapsible wrapper
    const collapsibleWrapper = document.createElement('div');
    collapsibleWrapper.className = 'collapsible-section';
    collapsibleWrapper.innerHTML = `
        <div class="collapsible-header collapsed">
            <h3>Anomalies, logs & traces</h3>
            <span class="collapse-icon">▼</span>
        </div>
    `;
    
    // Create collapsible content and move evidence into it
    const collapsibleContent = document.createElement('div');
    collapsibleContent.className = 'collapsible-content collapsed';
    
    // Move all children from evidenceContainer to collapsibleContent
    while (evidenceContainer.firstChild) {
        collapsibleContent.appendChild(evidenceContainer.firstChild);
    }
    
    collapsibleWrapper.appendChild(collapsibleContent);
    
    // Replace evidence container content with collapsible
    evidenceContainer.appendChild(collapsibleWrapper);
    
    // Add click handler to toggle
    const header = collapsibleWrapper.querySelector('.collapsible-header');
    header.addEventListener('click', () => {
        header.classList.toggle('collapsed');
        collapsibleContent.classList.toggle('collapsed');
    });
}

async function addScanningStatus(text, container = investigationResults) {
    const status = addScanningStatusSync(text, container);
    await delay(100);
    return status;
}

async function addResult(config) {
    return addResultToContainer(config, investigationResults);
}

async function addResultToContainer(config, container) {
    const card = document.createElement('div');
    card.className = `result-card ${config.type || ''}`;

    let content = `
        <div class="result-header">${config.header}</div>
        <div class="result-content">${config.content}</div>
    `;

    if (config.items) {
        content += '<div style="margin-top: 12px;">';
        config.items.forEach(item => {
            content += `<div class="evidence-item">› ${item}</div>`;
        });
        content += '</div>';
    }

    card.innerHTML = content;

    // Add expandable section for issue summary
    if (config.type === 'issue-summary') {
        const expandable = document.createElement('div');
        expandable.className = 'expandable';
        expandable.style.marginTop = '12px';
        expandable.innerHTML = `
            <span style="font-size: 13px; font-weight: 600;">› See supporting evidence</span>
            <span class="expand-icon">›</span>
        `;
        card.appendChild(expandable);

        expandable.addEventListener('click', () => {
            const icon = expandable.querySelector('.expand-icon');
            icon.classList.toggle('expanded');
            // Could add more detailed evidence here
        });
    }

    container.appendChild(card);
    scrollToBottom();
    await delay(100);
}

function addActionButtons(container = investigationResults) {
    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'action-buttons';
    buttonsContainer.innerHTML = `
        <div class="result-header">Next Steps</div>
        <button class="action-btn primary" onclick="startRootCauseAnalysis()">
            Run root cause analysis
        </button>
        <button class="action-btn" onclick="viewRelatedResources()">
            View related resources
        </button>
        <button class="action-btn" onclick="dismissIssue()">
            Dismiss this issue
        </button>
    `;
    container.appendChild(buttonsContainer);
    scrollToBottom();
}

// Action Handlers
window.startRootCauseAnalysis = async function() {
    const buttons = document.querySelector('.action-buttons');
    if (buttons) buttons.remove();

    // Collapse the triage section
    const triageSection = document.getElementById('triageSection');
    if (triageSection) {
        // Replace the triage section with a collapsible version
        const triageContent = document.getElementById('triageContent');
        const sectionHeader = triageSection.querySelector('.section-header');
        
        // Create collapsible wrapper
        const collapsibleWrapper = document.createElement('div');
        collapsibleWrapper.className = 'collapsible-section';
        collapsibleWrapper.innerHTML = `
            <div class="collapsible-header collapsed">
                <h3>Dashboard triage</h3>
                <span class="collapse-icon">▼</span>
            </div>
        `;
        
        // Move content into collapsible
        const collapsibleContent = document.createElement('div');
        collapsibleContent.className = 'collapsible-content collapsed';
        
        // Move all children from triageContent to collapsibleContent
        while (triageContent.firstChild) {
            collapsibleContent.appendChild(triageContent.firstChild);
        }
        
        collapsibleWrapper.appendChild(collapsibleContent);
        
        // Replace the section
        triageSection.innerHTML = '';
        triageSection.appendChild(collapsibleWrapper);
        
        // Add click handler to toggle
        const header = collapsibleWrapper.querySelector('.collapsible-header');
        header.addEventListener('click', () => {
            header.classList.toggle('collapsed');
            collapsibleContent.classList.toggle('collapsed');
        });
    }

    // Create RCA section
    const rcaSection = document.createElement('div');
    rcaSection.className = 'rca-section';
    
    const rcaHeader = document.createElement('h3');
    rcaHeader.className = 'section-header';
    rcaHeader.textContent = 'Root cause analysis';
    rcaSection.appendChild(rcaHeader);
    
    const rcaContent = document.createElement('div');
    rcaContent.className = 'rca-content';
    rcaSection.appendChild(rcaContent);
    
    investigationResults.appendChild(rcaSection);

    const loader1 = addScanningStatusSync('Running deep investigation...', rcaContent);
    await delay(2000);
    removeElement(loader1);
    
    const loader2 = addScanningStatusSync('Analyzing multiple dashboards, logs, and traces...', rcaContent);
    await delay(2500);
    removeElement(loader2);
    
    const loader3 = addScanningStatusSync('Generating root cause analysis...', rcaContent);
    await delay(2000);
    removeElement(loader3);

    await addResultToContainer({
        header: 'Root Cause',
        content: '<strong>Checkout degraded in us1.production</strong> when a traffic surge saturated Delance Kafka cluster (brokers/produce/consume), causing slower checkouts and intermittent failures.<br><br>The root cause of the alert is a sudden and sustained spike in Elasticsearch search query activity beginning around 18:25 UTC.',
        type: 'issue-summary'
    }, rcaContent);

    await delay(800);

    const remediationCard = document.createElement('div');
    remediationCard.className = 'result-card';
    remediationCard.innerHTML = `
        <div class="result-header">Remediation</div>
        <div class="result-content">
            <strong>Stabilize Kafka</strong> (move load off the bad broker / add throughput, throttle non-critical producers, scale consumers to drain lag, and decouple checkout from Kafka with an outbox async publish.
            <div style="margin-top: 16px;">
                <button class="action-btn" onclick="createMonitorAlert()">Create monitor alert</button>
                <button class="action-btn" onclick="fileIncident()">File incident</button>
            </div>
        </div>
    `;
    rcaContent.appendChild(remediationCard);
    scrollToBottom();
};

window.viewRelatedResources = function() {
    addAssistantMessage('Here are the related resources for this investigation: logs from checkout-consumer, Kafka metrics dashboard, and recent deployment history.');
};

window.dismissIssue = function() {
    addAssistantMessage('Issue dismissed. You can always re-run the investigation from the dashboard.');
};

window.createMonitorAlert = function() {
    addAssistantMessage('Opening monitor creation dialog...');
};

window.fileIncident = function() {
    addAssistantMessage('Opening incident filing form...');
};

function showRelatedResources() {
    presetOptions.style.display = 'none';
    addAssistantMessage('Gathering related resources based on the anomalies detected...');
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function scrollToBottom() {
    const content = document.querySelector('.side-panel-content');
    content.scrollTop = content.scrollHeight;
}

// Chart Initialization
function initializeCharts() {
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { enabled: true }
        },
        scales: {
            x: {
                display: true,
                grid: { display: false, color: '#2d3139' },
                ticks: { color: '#8b92a0', font: { size: 10 } }
            },
            y: {
                display: true,
                grid: { color: '#2d3139' },
                ticks: { color: '#8b92a0', font: { size: 10 } }
            }
        }
    };

    // Generate time labels
    const timeLabels = [];
    for (let i = 11; i <= 12; i++) {
        for (let m = 0; m < 60; m += 5) {
            timeLabels.push(`${i}:${m.toString().padStart(2, '0')}`);
        }
    }

    // Chart 1: Container count (line chart with anomaly)
    const ctx1 = document.getElementById('chart1');
    if (ctx1) {
        const data = generateLineData(timeLabels, 80, 120, 45);
        chartInstances['chart1'] = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: timeLabels,
                datasets: [
                    {
                        data: data[0],
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        data: data[1],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: chartOptions
        });
    }

    // Chart 2: Requests by datacenter (line with spike)
    const ctx2 = document.getElementById('chart2');
    if (ctx2) {
        const data = generateSpikeData(timeLabels, 10, 20);
        new Chart(ctx2, {
            type: 'line',
            data: {
                labels: timeLabels,
                datasets: [{
                    data: data,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: chartOptions
        });
    }

    // Chart 3: Kafka lag (with anomaly)
    const ctx3 = document.getElementById('chart3');
    if (ctx3) {
        const data = generateAnomalyData(timeLabels, 50, 100);
        chartInstances['chart3'] = new Chart(ctx3, {
            type: 'line',
            data: {
                labels: timeLabels,
                datasets: [
                    {
                        data: data[0],
                        borderColor: '#8b5cf6',
                        backgroundColor: 'rgba(139, 92, 246, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        data: data[1],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        data: data[2],
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: chartOptions
        });
    }

    // Chart 5: Stacked bar chart
    const ctx5 = document.getElementById('chart5');
    if (ctx5) {
        new Chart(ctx5, {
            type: 'bar',
            data: {
                labels: timeLabels,
                datasets: [
                    {
                        data: generateRandomData(timeLabels.length, 10, 30),
                        backgroundColor: '#dc2626',
                        barThickness: 4
                    },
                    {
                        data: generateRandomData(timeLabels.length, 10, 30),
                        backgroundColor: '#f59e0b',
                        barThickness: 4
                    },
                    {
                        data: generateRandomData(timeLabels.length, 10, 30),
                        backgroundColor: '#10b981',
                        barThickness: 4
                    },
                    {
                        data: generateRandomData(timeLabels.length, 10, 30),
                        backgroundColor: '#3b82f6',
                        barThickness: 4
                    }
                ]
            },
            options: {
                ...chartOptions,
                scales: {
                    ...chartOptions.scales,
                    x: {
                        ...chartOptions.scales.x,
                        stacked: true
                    },
                    y: {
                        ...chartOptions.scales.y,
                        stacked: true
                    }
                }
            }
        });
    }

    // Chart 6: Area chart
    const ctx6 = document.getElementById('chart6');
    if (ctx6) {
        new Chart(ctx6, {
            type: 'line',
            data: {
                labels: timeLabels,
                datasets: [
                    {
                        data: generateRandomData(timeLabels.length, 20, 40),
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.3)',
                        borderWidth: 0,
                        fill: true
                    },
                    {
                        data: generateRandomData(timeLabels.length, 30, 50),
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.3)',
                        borderWidth: 0,
                        fill: true
                    },
                    {
                        data: generateRandomData(timeLabels.length, 40, 60),
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.3)',
                        borderWidth: 0,
                        fill: true
                    }
                ]
            },
            options: chartOptions
        });
    }

    // Placeholder charts
    [7, 8, 9].forEach(num => {
        const ctx = document.getElementById(`chart${num}`);
        if (ctx) {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: timeLabels,
                    datasets: [{
                        data: generateRandomData(timeLabels.length, 30, 70),
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: chartOptions
            });
        }
    });
}

// Chart data generators
function generateRandomData(length, min, max) {
    return Array.from({ length }, () => Math.floor(Math.random() * (max - min) + min));
}

function generateLineData(labels, min, max, anomalyIndex) {
    const dataset1 = [];
    const dataset2 = [];

    labels.forEach((_, i) => {
        const base1 = Math.random() * (max - min) + min;
        const base2 = Math.random() * (max - min) + min;

        dataset1.push(base1);
        dataset2.push(base2);
    });

    return [dataset1, dataset2];
}

function generateSpikeData(labels, min, max) {
    const data = [];
    const spikeIndex = Math.floor(labels.length * 0.7);

    labels.forEach((_, i) => {
        let value = Math.random() * (max - min) + min;
        if (i === spikeIndex) value = max * 2.5;
        else if (i === spikeIndex - 1 || i === spikeIndex + 1) value = max * 1.5;
        data.push(value);
    });

    return data;
}

function generateAnomalyData(labels, min, max) {
    const dataset1 = [];
    const dataset2 = [];
    const dataset3 = [];
    const anomalyIndex = Math.floor(labels.length * 0.75);

    labels.forEach((_, i) => {
        let val1 = Math.random() * (max - min) + min;
        let val2 = Math.random() * (max - min) + min + 20;
        let val3 = Math.random() * (max - min) + min - 10;

        if (i >= anomalyIndex) {
            val1 *= 1.8;
            val2 *= 1.6;
        }

        dataset1.push(val1);
        dataset2.push(val2);
        dataset3.push(val3);
    });

    return [dataset1, dataset2, dataset3];
}
