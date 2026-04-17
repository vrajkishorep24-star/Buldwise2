// Construction Planning System JavaScript

let currentResults = null;
let blueprintZoom = 1;
let costChart = null;
let timelineChart = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    // Form submission
    const form = document.getElementById('projectForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    } else {
        console.error('Project form not found!');
    }

    // Initialize tooltips and other UI elements
    initializeUI();
});

function initializeUI() {
    // Add smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Toggle collapsible sections
function toggleSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) {
        console.warn('Section not found:', sectionId);
        return;
    }

    const prevElement = section.previousElementSibling;
    const toggleBtn = prevElement ? prevElement.querySelector('.toggle-btn i') : null;

    if (section.classList.contains('hidden')) {
        section.classList.remove('hidden');
        if (toggleBtn) {
            toggleBtn.classList.remove('fa-chevron-right');
            toggleBtn.classList.add('fa-chevron-down');
        }
    } else {
        section.classList.add('hidden');
        if (toggleBtn) {
            toggleBtn.classList.remove('fa-chevron-down');
            toggleBtn.classList.add('fa-chevron-right');
        }
    }
}

// Handle form submission
async function handleFormSubmit(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Show loading indicator
    showLoading();

    // Collect form data
    const formData = collectFormData();

    // Debug: Log what we're sending
    console.log('Sending form data:', formData);
    console.log('Area:', formData.area, 'Floors:', formData.floors);

    try {
        // Send request to backend
        const response = await fetch('/calculate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const results = await response.json();

        // Debug: Log what we received
        console.log('Received results:', results);
        console.log('Result area:', results.project_info?.area, 'Result floors:', results.project_info?.floors);

        if (results.error) {
            throw new Error(results.error);
        }

        // Store results
        currentResults = results;

        // Display results
        displayResults(results);

        // Hide loading indicator
        hideLoading();

        // Scroll to results
        document.getElementById('resultsSection').scrollIntoView({
            behavior: 'smooth'
        });

    } catch (error) {
        console.error('Error:', error);
        hideLoading();
        showError(error.message);
    }
}

// Collect form data
function collectFormData() {
    // Helper function to safely get element value
    const getValue = (id, defaultVal = 0) => {
        const el = document.getElementById(id);
        if (!el) {
            console.warn(`Element not found: ${id}`);
            return defaultVal;
        }
        const val = el.value;
        return val ? parseFloat(val) : defaultVal;
    };

    const getIntValue = (id, defaultVal = 0) => {
        const el = document.getElementById(id);
        if (!el) {
            console.warn(`Element not found: ${id}`);
            return defaultVal;
        }
        const val = el.value;
        return val ? parseInt(val) : defaultVal;
    };

    const data = {
        area: getValue('area', 1000),
        floors: getIntValue('floors', 3),
        wages: {
            mason: getValue('masonWage', 800),
            helper: getValue('helperWage', 600),
            steel_worker: getValue('steelWorkerWage', 900),
            carpenter: getValue('carpenterWage', 850),
            supervisor: getValue('supervisorWage', 1200)
        },
        costs: {
            steel_per_kg: getValue('steelCost', 65),
            cement_per_bag: getValue('cementCost', 350),
            sand_per_cubic_ft: getValue('sandCost', 50),
            aggregate_per_cubic_ft: getValue('aggregateCost', 45),
            water_per_liter: getValue('waterCost', 0.5)
        }
    };

    // Add timeline if provided
    const timelineEl = document.getElementById('timeline');
    if (timelineEl && timelineEl.value) {
        data.timeline = parseInt(timelineEl.value);
    }

    return data;
}

let loadingInterval;
let progressInterval;

// Show loading indicator
function showLoading() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const resultsSection = document.getElementById('resultsSection');

    // Reset progress
    const progressBar = document.querySelector('.loading-progress .progress-bar');
    const statusText = document.querySelector('.loading-indicator p');

    // Status messages to cycle through
    const messages = [
        "Analyzing Site Requirements...",
        "Calculating Material Costs...",
        "Optimizing Workforce Allocation...",
        "Generating Construction Schedule...",
        "Finalizing Optimal Strategy...",
        "Rendering Blueprints..."
    ];

    let msgIndex = 0;
    if (statusText) statusText.textContent = messages[0];
    if (progressBar) progressBar.style.width = '0%';

    if (loadingIndicator) {
        loadingIndicator.classList.remove('hidden');
    }
    if (resultsSection) {
        resultsSection.classList.add('hidden');
    }

    // Clear existing intervals
    if (loadingInterval) clearInterval(loadingInterval);
    if (progressInterval) clearInterval(progressInterval);

    // Cycle messages every 800ms
    loadingInterval = setInterval(() => {
        msgIndex = (msgIndex + 1) % messages.length;
        if (statusText) {
            statusText.style.opacity = '0.5';
            setTimeout(() => {
                statusText.textContent = messages[msgIndex];
                statusText.style.opacity = '1';
            }, 200);
        }
    }, 1200);

    // Simulate progress bar (up to 90%)
    let width = 0;
    progressInterval = setInterval(() => {
        if (width >= 90) {
            clearInterval(progressInterval);
        } else {
            // Random increment
            width += Math.random() * 5;
            if (width > 90) width = 90;
            if (progressBar) progressBar.style.width = width + '%';
        }
    }, 300);
}

// Hide loading indicator
function hideLoading() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const progressBar = document.querySelector('.loading-progress .progress-bar');

    // Complete progress bar
    if (progressBar) progressBar.style.width = '100%';

    if (loadingInterval) clearInterval(loadingInterval);
    if (progressInterval) clearInterval(progressInterval);

    // Small delay to show 100%
    setTimeout(() => {
        if (loadingIndicator) {
            loadingIndicator.classList.add('hidden');
        }
    }, 400);
}

// Show error message
function showError(message) {
    // Create error element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;

    // Add error styles
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #e74c3c;
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideInRight 0.3s ease;
    `;

    document.body.appendChild(errorDiv);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (errorDiv.parentElement) {
            errorDiv.remove();
        }
    }, 5000);
}

// Display results
function displayResults(results) {
    // Show results section
    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        resultsSection.classList.remove('hidden');
    }

    // Update overview
    if (results.project_info) {
        updateOverview(results);
    }

    // Update workers
    if (results.workers) {
        updateWorkers(results.workers);
    }

    // Update timeline
    if (results.project_info && results.project_info.timeline) {
        updateTimeline(results.project_info.timeline);
    }

    // Update costs
    if (results.costs) {
        updateCosts(results.costs);
    }

    // Update materials
    if (results.materials) {
        updateMaterials(results.materials);
    }

    // Update blueprint
    if (results.blueprint) {
        updateBlueprint(results.blueprint);
    }

    // Update schedule
    if (results.schedule) {
        updateSchedule(results.schedule);
    }

    // Update AI insights
    updateAIInsights(results.ai_analysis);

    // Update predictions
    if (results.predictions) {
        updatePredictions(results.predictions);
    }

    // Update risk assessment
    if (results.risk_assessment) {
        updateRiskAssessment(results.risk_assessment);
    }

    // Update optimal strategy
    if (results.optimal_strategy) {
        updateStrategy(results.optimal_strategy);
    }

    // Show first tab by default
    showTab('overview');
}

// Update overview tab
function updateOverview(results) {
    const setContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setContent('overviewArea', `${results.project_info.area} sq yards`);
    setContent('overviewFloors', `G+${results.project_info.floors - 1}`);
    setContent('overviewTimeline', `${results.project_info.timeline.days} days`);
    setContent('overviewWorkers', results.workers.total_workers);
    setContent('overviewCost', formatCurrency(results.costs.total_cost));
    setContent('overviewCostPerYard', formatCurrency(results.costs.cost_per_sq_yard));
}

// Update workers tab
function updateWorkers(workers) {
    const setContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setContent('masonCount', workers.masons);
    setContent('helperCount', workers.helpers);
    setContent('steelWorkerCount', workers.steel_workers);
    setContent('carpenterCount', workers.carpenters);
    setContent('supervisorCount', workers.supervisors);
}

// Update timeline tab
function updateTimeline(timeline) {
    const setContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setContent('timelineDays', timeline.days);
    setContent('timelineWeeks', timeline.weeks);
    setContent('timelineMonths', timeline.months);

    // Create timeline chart
    createTimelineChart(timeline);
}

// Create timeline chart
function createTimelineChart(timeline) {
    const canvas = document.getElementById('timelineChart');
    if (!canvas) {
        console.warn('Timeline chart canvas not found');
        return;
    }

    const ctx = canvas.getContext('2d');

    // Destroy existing chart if it exists
    if (timelineChart) {
        timelineChart.destroy();
    }

    timelineChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Days', 'Weeks', 'Months'],
            datasets: [{
                label: 'Project Duration',
                data: [timeline.days, timeline.weeks, timeline.months],
                backgroundColor: [
                    'rgba(52, 152, 219, 0.8)',
                    'rgba(46, 204, 113, 0.8)',
                    'rgba(231, 76, 60, 0.8)'
                ],
                borderColor: [
                    'rgba(52, 152, 219, 1)',
                    'rgba(46, 204, 113, 1)',
                    'rgba(231, 76, 60, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

// Update costs tab
function updateCosts(costs) {
    const setContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setContent('totalCost', formatCurrency(costs.total_cost));
    setContent('laborCost', formatCurrency(costs.labor_cost));
    setContent('materialCost', formatCurrency(costs.material_cost));
    setContent('overheadCost', formatCurrency(costs.overhead));
    setContent('contingencyCost', formatCurrency(costs.contingency));

    if (costs.cost_breakdown) {
        setContent('laborPercentage', `${costs.cost_breakdown.labor_percentage.toFixed(1)}%`);
        setContent('materialPercentage', `${costs.cost_breakdown.material_percentage.toFixed(1)}%`);
        setContent('overheadPercentage', `${costs.cost_breakdown.overhead_percentage.toFixed(1)}%`);
        setContent('contingencyPercentage', `${costs.cost_breakdown.contingency_percentage.toFixed(1)}%`);
    }

    // Create cost chart
    createCostChart(costs);
}

// Create cost chart
function createCostChart(costs) {
    const canvas = document.getElementById('costChart');
    if (!canvas) {
        console.warn('Cost chart canvas not found');
        return;
    }

    const ctx = canvas.getContext('2d');

    // Destroy existing chart if it exists
    if (costChart) {
        costChart.destroy();
    }

    costChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Labor', 'Materials', 'Overhead', 'Contingency'],
            datasets: [{
                data: [
                    costs.labor_cost,
                    costs.material_cost,
                    costs.overhead,
                    costs.contingency
                ],
                backgroundColor: [
                    'rgba(52, 152, 219, 0.8)',
                    'rgba(230, 126, 34, 0.8)',
                    'rgba(46, 204, 113, 0.8)',
                    'rgba(241, 196, 15, 0.8)'
                ],
                borderColor: [
                    'rgba(52, 152, 219, 1)',
                    'rgba(230, 126, 34, 1)',
                    'rgba(46, 204, 113, 1)',
                    'rgba(241, 196, 15, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Update materials tab
function updateMaterials(materials) {
    const setContent = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    if (materials.steel) setContent('steelQuantity', materials.steel.quantity.toLocaleString());
    if (materials.cement) setContent('cementQuantity', materials.cement.quantity.toLocaleString());
    if (materials.sand) setContent('sandQuantity', materials.sand.quantity.toLocaleString());
    if (materials.aggregate) setContent('aggregateQuantity', materials.aggregate.quantity.toLocaleString());
    if (materials.water) setContent('waterQuantity', materials.water.quantity.toLocaleString());
}

// Store current blueprint data and selected floor
let currentBlueprintData = null;
let currentFloorIndex = 0;

// Update blueprint tab
function updateBlueprint(blueprint) {
    // Validate blueprint data
    if (!blueprint || !blueprint.floors || blueprint.floors.length === 0) {
        console.error('Invalid blueprint data:', blueprint);
        return;
    }

    currentBlueprintData = blueprint;
    currentFloorIndex = 0;

    // Create floor tabs
    createFloorTabs(blueprint);

    // Render the first floor
    renderFloorBlueprint(currentFloorIndex);
}

// Create floor navigation tabs
function createFloorTabs(blueprint) {
    let tabsContainer = document.getElementById('floorTabs');

    // If container doesn't exist, create it
    if (!tabsContainer) {
        // Use the correct ID - 'blueprint' not 'blueprintTab'
        const blueprintPane = document.getElementById('blueprint');
        if (!blueprintPane) {
            console.error('Blueprint pane not found');
            return;
        }

        const blueprintContainer = blueprintPane.querySelector('.blueprint-container');
        const blueprintControls = blueprintPane.querySelector('.blueprint-controls');

        // Create tabs container
        tabsContainer = document.createElement('div');
        tabsContainer.id = 'floorTabs';
        tabsContainer.className = 'floor-tabs';

        // Insert after the controls (before viewport)
        if (blueprintContainer && blueprintControls) {
            blueprintControls.after(tabsContainer);
        } else {
            // Fallback: insert at start of blueprint container or pane
            const container = blueprintContainer || blueprintPane;
            container.insertBefore(tabsContainer, container.firstChild);
        }
    }

    // Clear existing tabs
    tabsContainer.innerHTML = '';

    // Create a tab for each floor
    blueprint.floors.forEach((floor, index) => {
        const tab = document.createElement('button');
        tab.className = 'floor-tab' + (index === 0 ? ' active' : '');
        tab.textContent = floor.floor_name;
        tab.onclick = () => selectFloor(index);
        tabsContainer.appendChild(tab);
    });
}

// Select a floor to display
function selectFloor(index) {
    if (!currentBlueprintData || index >= currentBlueprintData.floors.length) return;

    currentFloorIndex = index;

    // Update tab active state
    const tabs = document.querySelectorAll('.floor-tab');
    tabs.forEach((tab, i) => {
        tab.classList.toggle('active', i === index);
    });

    // Render the selected floor
    renderFloorBlueprint(index);
}

// Render a specific floor's blueprint
function renderFloorBlueprint(floorIndex) {
    if (!currentBlueprintData || !currentBlueprintData.floors || !currentBlueprintData.floors[floorIndex]) {
        console.error('Invalid floor data for index:', floorIndex);
        return;
    }

    const canvas = document.getElementById('blueprintCanvas');
    if (!canvas) {
        console.error('Blueprint canvas not found');
        return;
    }

    const floorData = currentBlueprintData.floors[floorIndex];
    const ctx = canvas.getContext('2d');

    // Set canvas size
    canvas.width = 800;
    canvas.height = 600;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw blueprint background
    ctx.fillStyle = '#0d47a1';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid pattern
    ctx.strokeStyle = 'rgba(100, 181, 246, 0.3)';
    ctx.lineWidth = 0.5;

    for (let x = 0; x < canvas.width; x += 20) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }

    // Calculate scale to fit blueprint in canvas with padding
    const padding = 80;
    const availableWidth = canvas.width - (padding * 2);
    const availableHeight = canvas.height - (padding * 2) - 60;

    const buildingLength = floorData.building_dimensions.length;
    const buildingWidth = floorData.building_dimensions.width;

    const scaleX = availableWidth / buildingLength;
    const scaleY = availableHeight / buildingWidth;
    const scale = Math.min(scaleX, scaleY) * blueprintZoom;

    // Center the blueprint
    const offsetX = (canvas.width - (buildingLength * scale)) / 2;
    const offsetY = padding + 40;

    // Room colors - expanded for all room types
    const roomColors = {
        'living_room': { fill: 'rgba(255, 193, 7, 0.4)', stroke: '#ffc107' },
        'bedroom': { fill: 'rgba(76, 175, 80, 0.4)', stroke: '#4caf50' },
        'kitchen': { fill: 'rgba(244, 67, 54, 0.4)', stroke: '#f44336' },
        'bathroom': { fill: 'rgba(33, 150, 243, 0.4)', stroke: '#2196f3' },
        'dining': { fill: 'rgba(156, 39, 176, 0.4)', stroke: '#9c27b0' },
        'balcony': { fill: 'rgba(0, 188, 212, 0.3)', stroke: '#00bcd4' },
        'utility': { fill: 'rgba(158, 158, 158, 0.4)', stroke: '#9e9e9e' },
        'pooja': { fill: 'rgba(255, 152, 0, 0.4)', stroke: '#ff9800' },
        'staircase': { fill: 'rgba(121, 85, 72, 0.5)', stroke: '#795548' },
        'terrace': { fill: 'rgba(139, 195, 74, 0.3)', stroke: '#8bc34a' },
        'study': { fill: 'rgba(63, 81, 181, 0.4)', stroke: '#3f51b5' },
        'gym': { fill: 'rgba(233, 30, 99, 0.4)', stroke: '#e91e63' },
        'closet': { fill: 'rgba(96, 125, 139, 0.4)', stroke: '#607d8b' },
        'entertainment': { fill: 'rgba(103, 58, 183, 0.4)', stroke: '#673ab7' }
    };

    // Draw building outline
    ctx.strokeStyle = '#90caf9';
    ctx.lineWidth = 3;
    ctx.strokeRect(offsetX, offsetY, buildingLength * scale, buildingWidth * scale);

    // Draw rooms
    floorData.rooms.forEach(room => {
        const x = offsetX + (room.x * scale);
        const y = offsetY + (room.y * scale);
        const width = room.width * scale;
        const height = room.height * scale;

        const colors = roomColors[room.type] || { fill: 'rgba(255, 255, 255, 0.2)', stroke: '#ffffff' };

        // Fill room
        ctx.fillStyle = colors.fill;
        ctx.fillRect(x, y, width, height);

        // Draw room border
        ctx.strokeStyle = colors.stroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);

        // Draw stairs pattern for staircase
        if (room.type === 'staircase') {
            ctx.strokeStyle = 'rgba(255,255,255,0.3)';
            ctx.lineWidth = 1;
            const steps = 6;
            for (let i = 1; i < steps; i++) {
                const stepY = y + (height / steps) * i;
                ctx.beginPath();
                ctx.moveTo(x, stepY);
                ctx.lineTo(x + width, stepY);
                ctx.stroke();
            }
        }

        // Draw room label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const labelText = room.label;
        const metrics = ctx.measureText(labelText);
        const labelWidth = metrics.width + 10;
        const labelHeight = 16;

        if (width > 40 && height > 30) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(x + width / 2 - labelWidth / 2, y + height / 2 - labelHeight / 2, labelWidth, labelHeight);

            ctx.fillStyle = '#ffffff';
            ctx.fillText(labelText, x + width / 2, y + height / 2);

            // Draw dimensions
            if (room.original_width && room.original_height) {
                ctx.font = '9px Arial';
                ctx.fillStyle = '#90caf9';
                ctx.fillText(`${room.original_width}'×${room.original_height}'`, x + width / 2, y + height / 2 + 14);
            }
        }
    });

    // Draw title - showing floor name and building info
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${floorData.floor_name} - ${currentBlueprintData.size_category.toUpperCase()} (${currentBlueprintData.total_floors} Floor${currentBlueprintData.total_floors > 1 ? 's' : ''})`, canvas.width / 2, 30);

    // Draw scale and area info
    ctx.font = '12px Arial';
    ctx.fillStyle = '#90caf9';
    ctx.fillText(`Floor Area: ${floorData.building_dimensions.total_area} sq ft | ${Math.round(buildingLength)}'×${Math.round(buildingWidth)}' | Total: ${currentBlueprintData.total_area} sq ft`, canvas.width / 2, canvas.height - 25);

    // Draw compass
    drawCompass(ctx, canvas.width - 50, 50);

    // Draw legend based on rooms present on this floor
    drawLegend(ctx, 20, canvas.height - 100, roomColors, floorData.rooms);
}

function drawCompass(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);

    // Draw circle
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.strokeStyle = '#90caf9';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw N arrow
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(-6, 5);
    ctx.lineTo(0, 0);
    ctx.lineTo(6, 5);
    ctx.closePath();
    ctx.fillStyle = '#f44336';
    ctx.fill();

    // Draw N label
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('N', 0, -22);

    ctx.restore();
}

function drawLegend(ctx, x, y, colors, rooms) {
    ctx.font = '10px Arial';
    ctx.textAlign = 'left';

    // Get unique room types from current floor
    const roomTypes = [...new Set(rooms.map(r => r.type))];

    const labels = {
        'living_room': 'Living',
        'bedroom': 'Bedroom',
        'kitchen': 'Kitchen',
        'bathroom': 'Bath',
        'dining': 'Dining',
        'balcony': 'Balcony',
        'utility': 'Utility',
        'pooja': 'Pooja',
        'staircase': 'Stairs',
        'terrace': 'Terrace',
        'study': 'Study',
        'gym': 'Gym',
        'closet': 'Closet',
        'entertainment': 'Entertainment'
    };

    let offsetX = 0;
    const maxPerRow = 6;
    let count = 0;

    roomTypes.forEach(type => {
        const color = colors[type];
        const label = labels[type] || type;
        if (color) {
            const rowY = y + Math.floor(count / maxPerRow) * 18;
            const colX = x + (count % maxPerRow) * 75;

            ctx.fillStyle = color.fill;
            ctx.fillRect(colX, rowY, 12, 12);
            ctx.strokeStyle = color.stroke;
            ctx.lineWidth = 1;
            ctx.strokeRect(colX, rowY, 12, 12);

            ctx.fillStyle = '#90caf9';
            ctx.fillText(label, colX + 16, rowY + 10);
            count++;
        }
    });
}

// Zoom blueprint
function zoomBlueprint(factor) {
    blueprintZoom *= factor;
    blueprintZoom = Math.max(0.5, Math.min(blueprintZoom, 3));
    if (currentBlueprintData) {
        renderFloorBlueprint(currentFloorIndex);
    }
}

// Reset blueprint zoom
function resetBlueprintZoom() {
    blueprintZoom = 1;
    if (currentBlueprintData) {
        renderFloorBlueprint(currentFloorIndex);
    }
}

// Update schedule tab
function updateSchedule(schedule) {
    const scheduleTimeline = document.getElementById('scheduleTimeline');
    const weekFilter = document.getElementById('weekFilter');

    // Clear existing content
    scheduleTimeline.innerHTML = '';
    weekFilter.innerHTML = '<option value="all">All Weeks</option>';

    // Populate week filter
    schedule.forEach(item => {
        const option = document.createElement('option');
        option.value = item.week;
        option.textContent = `Week ${item.week}`;
        weekFilter.appendChild(option);
    });

    // Display schedule items
    schedule.forEach(item => {
        const scheduleItem = createScheduleItem(item);
        scheduleTimeline.appendChild(scheduleItem);
    });
}

// Create schedule item
function createScheduleItem(item) {
    const div = document.createElement('div');
    div.className = 'schedule-item';
    div.dataset.week = item.week;

    div.innerHTML = `
        <div class="schedule-header">
            <span class="schedule-week">Week ${item.week}</span>
            <span class="schedule-phase">${item.phase}</span>
        </div>
        <div class="schedule-progress">
            <div class="progress-bar" style="width: ${item.progress}%"></div>
        </div>
        <ul class="schedule-activities">
            ${item.activities.map(activity => `<li>${activity}</li>`).join('')}
        </ul>
    `;

    return div;
}

// Filter schedule by week
function filterSchedule() {
    const filterValue = document.getElementById('weekFilter').value;
    const scheduleItems = document.querySelectorAll('.schedule-item');

    scheduleItems.forEach(item => {
        if (filterValue === 'all' || item.dataset.week === filterValue) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Update AI insights tab
function updateAIInsights(aiAnalysis) {
    const aiContent = document.getElementById('aiContent');

    if (aiAnalysis.error) {
        aiContent.innerHTML = `
            <div class="ai-section">
                <h4><i class="fas fa-exclamation-triangle"></i> AI Analysis Unavailable</h4>
                <p>${aiAnalysis.error}</p>
                <p>Please ensure Ollama is running with the granite3.3-2b model.</p>
            </div>
        `;
        return;
    }

    try {
        // Try to parse as JSON first
        const insights = typeof aiAnalysis === 'string' ? JSON.parse(aiAnalysis) : aiAnalysis;

        let html = '';

        if (insights.considerations) {
            html += `
                <div class="ai-section">
                    <h4><i class="fas fa-lightbulb"></i> Key Considerations</h4>
                    <ul>
                        ${insights.considerations.split('\n').filter(item => item.trim()).map(item => `<li>${item}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        if (insights.risks) {
            html += `
                <div class="ai-section">
                    <h4><i class="fas fa-exclamation-triangle"></i> Risk Factors</h4>
                    <ul>
                        ${insights.risks.split('\n').filter(item => item.trim()).map(item => `<li>${item}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        if (insights.optimizations) {
            html += `
                <div class="ai-section">
                    <h4><i class="fas fa-chart-line"></i> Optimization Suggestions</h4>
                    <ul>
                        ${insights.optimizations.split('\n').filter(item => item.trim()).map(item => `<li>${item}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        if (insights.quality_recommendations) {
            html += `
                <div class="ai-section">
                    <h4><i class="fas fa-award"></i> Quality Recommendations</h4>
                    <ul>
                        ${insights.quality_recommendations.split('\n').filter(item => item.trim()).map(item => `<li>${item}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        if (insights.feasibility) {
            html += `
                <div class="ai-section">
                    <h4><i class="fas fa-check-circle"></i> Timeline Feasibility</h4>
                    <ul>
                        ${insights.feasibility.split('\n').filter(item => item.trim()).map(item => `<li>${item}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        aiContent.innerHTML = html || `
            <div class="ai-section">
                <h4><i class="fas fa-info-circle"></i> AI Analysis</h4>
                <p>${aiAnalysis}</p>
            </div>
        `;

    } catch (e) {
        // If parsing fails, display as plain text with line breaks preserved
        const formattedText = typeof aiAnalysis === 'string' ? aiAnalysis.replace(/\n/g, '<br>') : aiAnalysis;
        aiContent.innerHTML = `
            <div class="ai-section">
                <h4><i class="fas fa-brain"></i> AI Recommendations</h4>
                <p>${formattedText}</p>
            </div>
        `;
    }
}

// Show tab
function showTab(tabId, event) {
    // Hide all tabs
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.remove('active');
    });

    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    const tabPane = document.getElementById(tabId);
    if (tabPane) {
        tabPane.classList.add('active');
    }

    // Add active class to clicked button (if event exists) or find the button
    if (event && event.target) {
        event.target.classList.add('active');
    } else {
        // Find and activate the button for this tab
        const tabBtn = document.querySelector(`.tab-btn[onclick*="${tabId}"]`);
        if (tabBtn) {
            tabBtn.classList.add('active');
        }
    }
}

// Reset form
function resetForm() {
    const form = document.getElementById('projectForm');
    if (form) form.reset();

    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) resultsSection.classList.add('hidden');

    currentResults = null;

    // Reset charts
    if (costChart) {
        costChart.destroy();
        costChart = null;
    }
    if (timelineChart) {
        timelineChart.destroy();
        timelineChart = null;
    }
}

// Export to PDF
async function exportPDF() {
    if (!currentResults) {
        showError('No results to export');
        return;
    }

    try {
        const response = await fetch('/export/pdf', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(currentResults)
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.success) {
            // Create download link
            const link = document.createElement('a');
            link.href = `data:application/pdf;base64,${result.pdf_data}`;
            link.download = result.filename;
            link.click();
        } else {
            throw new Error(result.error || 'Failed to generate PDF');
        }

    } catch (error) {
        showError('Failed to export PDF: ' + error.message);
    }
}

// Export to JSON
function exportJSON() {
    if (!currentResults) {
        showError('No results to export');
        return;
    }

    // Create JSON string
    const jsonString = JSON.stringify(currentResults, null, 2);

    // Create blob
    const blob = new Blob([jsonString], { type: 'application/json' });

    // Create download link
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `construction_plan_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
}

// Update Predictions Tab
function updatePredictions(predictions) {
    // Cost prediction
    document.getElementById('predCost').textContent = formatCurrency(predictions.cost.predicted);
    document.getElementById('predCostOpt').textContent = formatCurrency(predictions.cost.optimistic);
    document.getElementById('predCostPess').textContent = formatCurrency(predictions.cost.pessimistic);
    document.getElementById('costConfidence').style.width = `${predictions.cost.confidence}%`;
    document.getElementById('costConfidenceText').textContent = `${predictions.cost.confidence}% confidence`;

    // Timeline prediction
    document.getElementById('predTime').textContent = `${predictions.timeline.predicted} days`;
    document.getElementById('predTimeOpt').textContent = predictions.timeline.optimistic;
    document.getElementById('predTimePess').textContent = predictions.timeline.pessimistic;
    document.getElementById('timeConfidence').style.width = `${predictions.timeline.confidence}%`;
    document.getElementById('timeConfidenceText').textContent = `${predictions.timeline.confidence}% confidence`;

    // Manpower prediction
    document.getElementById('predManpower').textContent = `${predictions.manpower.predicted} workers`;
    document.getElementById('predManpowerMin').textContent = predictions.manpower.minimum;
    document.getElementById('predManpowerPeak').textContent = predictions.manpower.peak;
    document.getElementById('manpowerConfidence').style.width = `${predictions.manpower.confidence}%`;
    document.getElementById('manpowerConfidenceText').textContent = `${predictions.manpower.confidence}% confidence`;

    // AI insights
    const insightsDiv = document.getElementById('predictionInsights');
    if (predictions.ai_insights) {
        insightsDiv.innerHTML = `
            <h4><i class="fas fa-robot"></i> AI Analysis</h4>
            <div class="ai-insight-text">${predictions.ai_insights.replace(/\n/g, '<br>')}</div>
        `;
    } else {
        insightsDiv.innerHTML = `
            <h4><i class="fas fa-robot"></i> Prediction Factors</h4>
            <ul>
                ${predictions.cost.factors.map(f => `<li>${f}</li>`).join('')}
            </ul>
        `;
    }
}

// Update Risk Assessment Tab
function updateRiskAssessment(riskData) {
    // Update risk score circle
    const scoreCircle = document.getElementById('riskScoreCircle');
    scoreCircle.textContent = riskData.risk_score;
    scoreCircle.className = 'risk-score-circle ' + riskData.overall_risk.toLowerCase();

    // Update risk level
    document.getElementById('riskLevel').textContent = `${riskData.overall_risk} RISK`;
    document.getElementById('riskLevel').style.color = riskData.risk_color;

    // Update risk counts
    document.getElementById('highRiskCount').textContent = riskData.high_risks;
    document.getElementById('medRiskCount').textContent = riskData.medium_risks;
    document.getElementById('lowRiskCount').textContent = riskData.low_risks;

    // Populate risk list
    const riskList = document.getElementById('riskList');
    riskList.innerHTML = riskData.risks.map(risk => `
        <div class="risk-item ${risk.severity.toLowerCase()}">
            <div class="risk-item-header">
                <span class="risk-category">${risk.category}</span>
                <span class="risk-severity ${risk.severity.toLowerCase()}">${risk.severity}</span>
            </div>
            <h4>${risk.risk}</h4>
            <div class="risk-details">
                <div>
                    <strong>Impact</strong>
                    ${risk.impact}
                </div>
                <div>
                    <strong>Mitigation</strong>
                    ${risk.mitigation}
                </div>
            </div>
            <div class="probability-bar">
                <div class="probability-fill" style="width: ${risk.probability}%"></div>
            </div>
            <small>Probability: ${risk.probability}%</small>
        </div>
    `).join('');
}

// Update Strategy Tab
function updateStrategy(strategyData) {
    const strategyContent = document.getElementById('strategyContent');

    if (strategyData.generated && strategyData.strategy) {
        // AI-generated strategy
        strategyContent.innerHTML = `
            <div class="ai-strategy">
                <div class="strategy-text">${strategyData.strategy.replace(/\n/g, '<br>')}</div>
            </div>
        `;
    } else if (strategyData.phases) {
        // Fallback structured strategy
        let html = '';

        // Phases
        strategyData.phases.forEach((phase, index) => {
            html += `
                <div class="strategy-phase">
                    <h4><i class="fas fa-${getPhaseIcon(index)}"></i> ${phase.name} (${phase.duration})</h4>
                    <ul>
                        ${phase.activities.map(a => `<li>${a}</li>`).join('')}
                    </ul>
                </div>
            `;
        });

        // Milestones timeline
        if (strategyData.critical_milestones) {
            html += `
                <div class="milestones-timeline">
                    ${strategyData.critical_milestones.map((m, i) => `
                        <div class="milestone">
                            <div class="milestone-dot">${i + 1}</div>
                            <div class="milestone-name">${m.milestone}</div>
                            <div class="milestone-day">Day ${m.target_day}</div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        // Recommendations
        if (strategyData.recommendations) {
            html += `
                <div class="strategy-recommendations">
                    <h4><i class="fas fa-lightbulb"></i> Key Recommendations</h4>
                    <ul>
                        ${strategyData.recommendations.map(r => `<li>${r}</li>`).join('')}
                    </ul>
                </div>
            `;
        }

        strategyContent.innerHTML = html;
    }
}

function getPhaseIcon(index) {
    const icons = ['flag', 'mountain', 'building', 'paint-roller', 'handshake'];
    return icons[index] || 'tasks';
}

// What-If Simulator Functions
function updateAdjustment() {
    const value = document.getElementById('adjustmentSlider').value;
    document.getElementById('adjustmentValue').textContent = value;
}

async function runSimulation() {
    if (!currentResults) {
        showError('Please generate a construction plan first');
        return;
    }

    const scenarioType = document.getElementById('scenarioType').value;
    const adjustment = parseInt(document.getElementById('adjustmentSlider').value);

    try {
        const response = await fetch('/simulate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                area: currentResults.project_info.area,
                floors: currentResults.project_info.floors,
                timeline: currentResults.project_info.timeline.days,
                wages: collectFormData().wages,
                costs: collectFormData().costs,
                original_workers: currentResults.workers.total_workers,
                original_timeline: currentResults.project_info.timeline.days,
                original_cost: currentResults.costs.total_cost,
                scenario_type: scenarioType,
                adjustment: adjustment
            })
        });

        const result = await response.json();
        displaySimulationResult(result);

    } catch (error) {
        showError('Simulation failed: ' + error.message);
    }
}

async function runAllScenarios() {
    if (!currentResults) {
        showError('Please generate a construction plan first');
        return;
    }

    try {
        const response = await fetch('/simulate/batch', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                area: currentResults.project_info.area,
                floors: currentResults.project_info.floors,
                timeline: currentResults.project_info.timeline.days,
                wages: collectFormData().wages,
                costs: collectFormData().costs,
                original_workers: currentResults.workers.total_workers,
                original_timeline: currentResults.project_info.timeline.days,
                original_cost: currentResults.costs.total_cost
            })
        });

        const result = await response.json();
        displayAllScenarios(result.scenarios);

    } catch (error) {
        showError('Batch simulation failed: ' + error.message);
    }
}

function displaySimulationResult(result) {
    const resultsDiv = document.getElementById('simulationResults');

    const costChange = result.comparison.cost_change;
    const costChangeClass = costChange > 0 ? 'negative' : costChange < 0 ? 'positive' : 'neutral';
    const costChangeSign = costChange > 0 ? '+' : '';

    const timeChange = result.comparison.timeline_change;
    const timeChangeClass = timeChange > 0 ? 'negative' : timeChange < 0 ? 'positive' : 'neutral';
    const timeChangeSign = timeChange > 0 ? '+' : '';

    resultsDiv.innerHTML = `
        <div class="scenario-result">
            <h4><i class="fas fa-flask"></i> ${result.scenario_description}</h4>
            <div class="comparison-grid">
                <div class="comparison-item">
                    <h5>Total Cost</h5>
                    <div class="comparison-values">
                        <span class="original-value">${formatCurrency(result.original.cost)}</span>
                        <span class="new-value">${formatCurrency(result.simulated.costs.total_cost)}</span>
                    </div>
                    <span class="change-indicator ${costChangeClass}">
                        ${costChangeSign}${formatCurrency(costChange)} (${result.comparison.cost_change_percent.toFixed(1)}%)
                    </span>
                </div>
                <div class="comparison-item">
                    <h5>Timeline</h5>
                    <div class="comparison-values">
                        <span class="original-value">${result.original.timeline} days</span>
                        <span class="new-value">${result.simulated.timeline.days} days</span>
                    </div>
                    <span class="change-indicator ${timeChangeClass}">
                        ${timeChangeSign}${timeChange} days
                    </span>
                </div>
                <div class="comparison-item">
                    <h5>Workers</h5>
                    <div class="comparison-values">
                        <span class="original-value">${result.original.workers}</span>
                        <span class="new-value">${result.simulated.workers.total_workers}</span>
                    </div>
                    <span class="change-indicator ${result.comparison.worker_change > 0 ? 'negative' : 'neutral'}">
                        ${result.comparison.worker_change > 0 ? '+' : ''}${result.comparison.worker_change}
                    </span>
                </div>
                <div class="comparison-item">
                    <h5>Cost per Sq Yard</h5>
                    <div class="comparison-values">
                        <span class="new-value">${formatCurrency(result.simulated.costs.cost_per_sq_yard)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function displayAllScenarios(scenarios) {
    const resultsDiv = document.getElementById('simulationResults');

    let html = '<div class="scenarios-comparison">';

    scenarios.forEach(scenario => {
        const costChange = scenario.comparison.cost_change_percent;
        const costClass = costChange > 0 ? 'up' : costChange < 0 ? 'down' : 'neutral';

        html += `
            <div class="scenario-card">
                <h5><i class="fas fa-chart-line"></i> ${scenario.scenario_description}</h5>
                <div class="scenario-metrics">
                    <div class="metric-row">
                        <span class="metric-label">Cost Impact</span>
                        <span class="metric-change ${costClass}">
                            ${costChange > 0 ? '+' : ''}${costChange.toFixed(1)}%
                        </span>
                    </div>
                    <div class="metric-row">
                        <span class="metric-label">New Cost</span>
                        <span class="metric-value">${formatCurrency(scenario.simulated.costs.total_cost)}</span>
                    </div>
                    <div class="metric-row">
                        <span class="metric-label">Timeline</span>
                        <span class="metric-value">${scenario.simulated.timeline.days} days</span>
                    </div>
                    <div class="metric-row">
                        <span class="metric-label">Workers</span>
                        <span class="metric-value">${scenario.simulated.workers.total_workers}</span>
                    </div>
                </div>
            </div>
        `;
    });

    html += '</div>';
    resultsDiv.innerHTML = html;
}

// Add CSS animation for error messages
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .error-message button {
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        margin-left: 10px;
    }
`;
document.head.appendChild(style);
