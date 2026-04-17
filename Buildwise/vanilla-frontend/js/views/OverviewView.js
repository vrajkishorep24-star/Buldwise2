// SVG Icons
const icons = {
    building: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18" /><path d="M5 21V7" /><path d="M19 21V7" /><path d="M9 21V11" /><path d="M15 21V11" /><path d="M9 7h6" /><path d="M4 7l1.293-1.293a1 1 0 0 1 1.414 0L8 7" /><path d="M16 7l1.293-1.293a1 1 0 0 1 1.414 0L20 7" /><path d="M12 7V3" /></svg>`,
    floors: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
    clock: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>`,
    dollar: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
    chart: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`
};

/**
 * OverviewView component - Vanilla JS version
 * Displays project summary cards
 */
export class OverviewView {
    constructor(props = {}) {
        this.projectInfo = props.projectInfo || null;
        this.costs = props.costs || null;
    }
    
    render() {
        const container = document.createElement('div');
        
        if (!this.projectInfo) {
            container.innerHTML = '<div class="text-center">No project information available</div>';
            return container;
        }
        
        const cards = [
            {
                label: 'Built-up Area',
                value: `${this.projectInfo.area}`,
                unit: 'sq ft',
                icon: icons.building
            },
            {
                label: 'Floors',
                value: this.projectInfo.floors,
                unit: 'Levels',
                icon: icons.floors
            },
            {
                label: 'Est. Duration',
                value: `${this.projectInfo.timeline}`,
                unit: 'Days',
                icon: icons.clock
            },
            {
                label: 'Total Estimate',
                value: `₹${(parseFloat(this.projectInfo.total_cost) / 100000).toFixed(2)}`,
                unit: 'Lakhs',
                highlight: true,
                icon: icons.dollar
            },
            {
                label: 'Cost Efficiency',
                value: `₹${parseFloat(this.projectInfo.cost_per_sqft).toLocaleString()}`,
                unit: 'per sq.ft',
                icon: icons.chart
            }
        ];
        
        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
        container.style.gap = '1.5rem';
        container.className = 'animate-entry';
        
        container.innerHTML = cards.map((card, idx) => `
            <div class="industrial-card" style="
                padding: 1.5rem;
                text-align: left;
                border-color: ${card.highlight ? 'var(--accent)' : 'var(--border)'};
                background: ${card.highlight ? 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' : 'var(--bg-surface)'};
                color: ${card.highlight ? 'white' : 'inherit'};
            ">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                    <div style="
                        background: ${card.highlight ? 'rgba(255,255,255,0.2)' : 'var(--bg-body)'};
                        padding: 0.5rem;
                        border-radius: 8px;
                        color: ${card.highlight ? 'white' : 'var(--primary-dark)'};
                    ">
                        ${card.icon}
                    </div>
                    ${card.highlight ? `
                        <span style="font-size: 0.7rem; background: var(--accent); color: var(--primary-dark); padding: 2px 6px; border-radius: 4px; font-weight: bold; text-transform: uppercase;">
                            Primary
                        </span>
                    ` : ''}
                </div>

                <div>
                    <span style="display: block; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.7; margin-bottom: 0.25rem;">
                        ${card.label}
                    </span>
                    <div style="display: flex; align-items: baseline; gap: 0.5rem;">
                        <span style="font-size: 1.75rem; font-weight: 700; font-family: Oswald, sans-serif;">
                            ${card.value}
                        </span>
                        <span style="font-size: 0.85rem; opacity: 0.8;">
                            ${card.unit}
                        </span>
                    </div>
                </div>
            </div>
        `).join('');
        
        return container;
    }
}

export default OverviewView;
