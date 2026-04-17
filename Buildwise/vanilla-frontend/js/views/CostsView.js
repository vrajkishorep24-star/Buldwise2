/**
 * CostsView component - Vanilla JS version
 * Displays cost breakdown with pie chart visualization
 */
export class CostsView {
    constructor(props = {}) {
        this.costs = props.costs || null;
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'cost-container animate-entry';
        
        if (!this.costs) {
            container.innerHTML = '<div class="text-center">No cost data available</div>';
            return container;
        }
        
        const laborCost = this.costs.total_labor || 0;
        const materialCost = this.costs.total_material || 0;
        const totalCost = laborCost + materialCost;
        
        // Colors for charts
        const laborColors = ['#f4d03f', '#f39c12', '#e67e22', '#d35400', '#e74c3c', '#c0392b', '#ff6b6b', '#ffa502'];
        const materialColors = ['#1f3c5b', '#3498db', '#2980b9', '#1abc9c', '#16a085', '#27ae60', '#2ecc71', '#9b59b6', '#8e44ad', '#34495e'];
        
        // Build cost items
        const laborItems = Object.entries(this.costs.labor_breakdown || {}).map(([key, val], idx) => ({
            name: key.replace(/_/g, ' '),
            value: val,
            color: laborColors[idx % laborColors.length],
            type: 'Labor'
        }));
        
        const materialItems = Object.entries(this.costs.material_breakdown || {}).map(([key, val], idx) => ({
            name: key.replace(/_/g, ' '),
            value: val,
            color: materialColors[idx % materialColors.length],
            type: 'Material'
        }));
        
        const allItems = [...laborItems, ...materialItems].filter(item => item.value > 0);
        
        // Calculate pie chart slices
        const slices = this.calculateSlices(allItems, totalCost);
        
        container.innerHTML = `
            <div class="cost-summary">
                <h3>TOTAL ESTIMATED COST</h3>
                <div class="total-cost">₹${totalCost.toLocaleString()}</div>
                <p style="opacity: 0.8; font-size: 0.9rem;">Based on current market rates</p>
            </div>

            <div class="card">
                <h3 style="font-size: 1.1rem; margin-bottom: 1rem;">Cost Distribution</h3>

                <!-- Pie Chart -->
                <div style="display: flex; align-items: flex-start; justify-content: center; gap: 2rem; margin-bottom: 1.5rem; flex-wrap: wrap;">
                    <div style="position: relative; width: 220px; height: 220px;">
                        <svg viewBox="0 0 100 100" style="width: 100%; height: 100%; transform: rotate(-90deg);">
                            ${slices.map((slice, idx) => `
                                <path
                                    d="${this.describeArc(50, 50, 45, slice.startAngle, slice.endAngle)}"
                                    fill="${slice.color}"
                                    style="filter: drop-shadow(1px 1px 2px rgba(0,0,0,0.15)); cursor: pointer;"
                                >
                                    <title>${slice.type}: ${slice.name} - ₹${slice.value.toLocaleString()} (${slice.percent}%)</title>
                                </path>
                            `).join('')}
                            <circle cx="50" cy="50" r="25" fill="white" />
                        </svg>
                        <div style="
                            position: absolute;
                            top: 50%;
                            left: 50%;
                            transform: translate(-50%, -50%);
                            text-align: center;
                        ">
                            <div style="font-size: 0.65rem; color: var(--text-secondary); text-transform: uppercase;">Total</div>
                            <div style="font-size: 0.95rem; font-weight: 700; color: var(--primary-dark);">₹${(totalCost / 100000).toFixed(1)}L</div>
                        </div>
                    </div>

                    <!-- Legend -->
                    <div style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 400px;">
                        <!-- Labor Legend -->
                        <div>
                            <h4 style="font-size: 0.85rem; color: var(--primary-dark); margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.05em;">
                                Labor Costs (₹${laborCost.toLocaleString()})
                            </h4>
                            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                                ${laborItems.map((item, idx) => `
                                    <div style="
                                        display: flex;
                                        align-items: center;
                                        gap: 0.4rem;
                                        background: #f8f9fa;
                                        padding: 0.35rem 0.6rem;
                                        border-radius: 4px;
                                        font-size: 0.75rem;
                                    ">
                                        <div style="width: 10px; height: 10px; background: ${item.color}; border-radius: 2px;"></div>
                                        <span style="color: var(--text-secondary); text-transform: capitalize;">${item.name}</span>
                                        <span style="font-weight: 600; color: var(--primary-dark);">₹${(item.value / 1000).toFixed(0)}K</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Material Legend -->
                        <div>
                            <h4 style="font-size: 0.85rem; color: var(--primary-dark); margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.05em;">
                                Material Costs (₹${materialCost.toLocaleString()})
                            </h4>
                            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                                ${materialItems.map((item, idx) => `
                                    <div style="
                                        display: flex;
                                        align-items: center;
                                        gap: 0.4rem;
                                        background: #f8f9fa;
                                        padding: 0.35rem 0.6rem;
                                        border-radius: 4px;
                                        font-size: 0.75rem;
                                    ">
                                        <div style="width: 10px; height: 10px; background: ${item.color}; border-radius: 2px;"></div>
                                        <span style="color: var(--text-secondary); text-transform: capitalize;">${item.name}</span>
                                        <span style="font-weight: 600; color: var(--primary-dark);">₹${(item.value / 1000).toFixed(0)}K</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="section-divider">
                    <h3>Detailed Breakdown</h3>
                </div>

                <div class="cost-details">
                    ${laborItems.map((item, idx) => `
                        <div class="cost-item" style="
                            border-left: 4px solid ${item.color};
                            background: linear-gradient(90deg, ${item.color}15 0%, transparent 100%);
                            padding-left: 1rem;
                            border-radius: 4px;
                            transition: transform 0.2s, box-shadow 0.2s;
                        " onmouseenter="this.style.transform='translateX(4px)'; this.style.boxShadow='0 2px 8px ${item.color}30';"
                           onmouseleave="this.style.transform='translateX(0)'; this.style.boxShadow='none';">
                            <div class="cost-label" style="display: flex; align-items: center; gap: 0.5rem;">
                                <div style="width: 12px; height: 12px; background: ${item.color}; border-radius: 3px;"></div>
                                <span>Labor: ${item.name}</span>
                            </div>
                            <div class="cost-value" style="color: ${item.color}; font-weight: 700;">₹${item.value.toLocaleString()}</div>
                        </div>
                    `).join('')}
                    ${materialItems.map((item, idx) => `
                        <div class="cost-item" style="
                            border-left: 4px solid ${item.color};
                            background: linear-gradient(90deg, ${item.color}15 0%, transparent 100%);
                            padding-left: 1rem;
                            border-radius: 4px;
                            transition: transform 0.2s, box-shadow 0.2s;
                        " onmouseenter="this.style.transform='translateX(4px)'; this.style.boxShadow='0 2px 8px ${item.color}30';"
                           onmouseleave="this.style.transform='translateX(0)'; this.style.boxShadow='none';">
                            <div class="cost-label" style="display: flex; align-items: center; gap: 0.5rem;">
                                <div style="width: 12px; height: 12px; background: ${item.color}; border-radius: 3px;"></div>
                                <span>Material: ${item.name}</span>
                            </div>
                            <div class="cost-value" style="color: ${item.color}; font-weight: 700;">₹${item.value.toLocaleString()}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        return container;
    }
    
    calculateSlices(items, total) {
        let currentAngle = 0;
        return items.map(item => {
            const percent = (item.value / total) * 100;
            const angle = (percent / 100) * 360;
            const slice = {
                ...item,
                percent: percent.toFixed(1),
                startAngle: currentAngle,
                endAngle: currentAngle + angle
            };
            currentAngle += angle;
            return slice;
        });
    }
    
    polarToCartesian(cx, cy, r, angle) {
        const rad = (angle - 90) * Math.PI / 180;
        return {
            x: cx + r * Math.cos(rad),
            y: cy + r * Math.sin(rad)
        };
    }
    
    describeArc(cx, cy, r, startAngle, endAngle) {
        if (endAngle - startAngle >= 360) {
            return `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;
        }
        const start = this.polarToCartesian(cx, cy, r, endAngle);
        const end = this.polarToCartesian(cx, cy, r, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
        return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
    }
}

export default CostsView;
