// Material icon
const materialIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" style="width: 24px; height: 24px;"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>`;

/**
 * MaterialsView component - Vanilla JS version
 * Displays material quantities and costs
 */
export class MaterialsView {
    constructor(props = {}) {
        this.materials = props.materials || null;
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'materials-grid animate-entry';
        
        if (!this.materials) {
            container.innerHTML = '<div class="text-center">No materials data available</div>';
            return container;
        }
        
        Object.entries(this.materials).forEach(([type, data]) => {
            const card = document.createElement('div');
            card.className = 'material-card';
            card.innerHTML = `
                <div class="material-icon ${type}">
                    ${materialIcon}
                </div>
                <div class="material-details">
                    <h3 style="text-transform: capitalize;">${type.replace('_', ' ')}</h3>
                    <p class="material-quantity">${data.quantity.toLocaleString()}</p>
                    <p class="material-unit">${data.unit}</p>
                    <p class="material-unit" style="color: var(--primary); font-weight: 500;">
                        ${data.cost ? `₹${data.cost.toLocaleString()}` : ''}
                    </p>
                </div>
            `;
            container.appendChild(card);
        });
        
        return container;
    }
}

export default MaterialsView;
