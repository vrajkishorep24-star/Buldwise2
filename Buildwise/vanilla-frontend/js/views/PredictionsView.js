// Icons
const icons = {
    dollar: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
    clock: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    users: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    ai: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>`
};

/**
 * PredictionsView component - Vanilla JS version
 * Displays AI predictions for cost, timeline, and manpower
 */
export class PredictionsView {
    constructor(props = {}) {
        this.predictions = props.predictions || null;
    }
    
    renderPredictionCard(title, data, icon, color) {
        if (!data) return '';
        
        const formatValue = (val) => {
            if (title === 'Cost') return '₹' + val.toLocaleString();
            return val.toLocaleString();
        };
        
        const optimisticValue = data.optimistic || data.minimum;
        const pessimisticValue = data.pessimistic || data.peak;
        
        const confidenceColor = data.confidence >= 75 ? '#27ae60' : data.confidence >= 50 ? '#f39c12' : '#e74c3c';
        
        return `
            <div style="
                background: var(--bg-surface);
                border: 1px solid var(--border);
                border-radius: 8px;
                padding: 1.5rem;
                border-top: 3px solid ${color};
            ">
                <div style="
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 1rem;
                ">
                    <div style="
                        width: 36px;
                        height: 36px;
                        border-radius: 8px;
                        background: ${color}15;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: ${color};
                    ">
                        ${icon}
                    </div>
                    <h3 style="margin: 0; font-size: 1rem; color: var(--primary-dark);">
                        ${title}
                    </h3>
                </div>

                <div style="
                    font-size: 1.75rem;
                    font-weight: 700;
                    color: var(--primary-dark);
                    margin-bottom: 1rem;
                ">
                    ${formatValue(data.predicted)}${title === 'Timeline' ? ' days' : title === 'Manpower' ? ' workers' : ''}
                </div>

                <!-- Range bar -->
                <div style="margin-bottom: 1rem;">
                    <div style="
                        display: flex;
                        justify-content: space-between;
                        font-size: 0.75rem;
                        color: var(--text-secondary);
                        margin-bottom: 0.5rem;
                    ">
                        <span>Optimistic: ${formatValue(optimisticValue)}</span>
                        <span>Pessimistic: ${formatValue(pessimisticValue)}</span>
                    </div>
                    <div style="
                        height: 8px;
                        border-radius: 4px;
                        background: #e2e8f0;
                        position: relative;
                        overflow: hidden;
                    ">
                        <div style="
                            position: absolute;
                            left: 30%;
                            right: 30%;
                            top: 0;
                            bottom: 0;
                            background: ${color};
                            border-radius: 4px;
                        "></div>
                    </div>
                </div>

                <!-- Confidence -->
                <div style="
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 1rem;
                ">
                    <div style="
                        flex: 1;
                        height: 6px;
                        border-radius: 3px;
                        background: #e2e8f0;
                    ">
                        <div style="
                            width: ${data.confidence}%;
                            height: 100%;
                            border-radius: 3px;
                            background: ${confidenceColor};
                        "></div>
                    </div>
                    <span style="
                        font-size: 0.8rem;
                        font-weight: 600;
                        color: ${confidenceColor};
                    ">
                        ${data.confidence}% confidence
                    </span>
                </div>

                <!-- Factors -->
                ${data.factors ? `
                    <div>
                        <div style="
                            font-size: 0.75rem;
                            color: var(--text-secondary);
                            margin-bottom: 0.5rem;
                            text-transform: uppercase;
                        ">
                            Key Factors
                        </div>
                        <ul style="
                            margin: 0;
                            padding-left: 1.25rem;
                            font-size: 0.85rem;
                            color: var(--text-secondary);
                        ">
                            ${data.factors.map(factor => `<li style="margin-bottom: 0.25rem;">${factor}</li>`).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'predictions-view animate-entry';
        
        if (!this.predictions) {
            container.innerHTML = '<div class="text-center">No prediction data available</div>';
            return container;
        }
        
        const { cost, timeline, manpower, ai_insights, ai_enhanced } = this.predictions;
        
        container.innerHTML = `
            <!-- Header -->
            <div style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 1.5rem;
            ">
                <h2 style="margin: 0; font-size: 1.25rem; color: var(--primary-dark);">
                    Project Predictions
                </h2>
                ${ai_enhanced ? `
                    <span style="
                        background: var(--primary);
                        color: white;
                        padding: 0.25rem 0.75rem;
                        border-radius: 20px;
                        font-size: 0.75rem;
                        font-weight: 600;
                    ">
                        AI Enhanced
                    </span>
                ` : ''}
            </div>

            <!-- Prediction Cards -->
            <div style="
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 1.5rem;
                margin-bottom: 2rem;
            ">
                ${this.renderPredictionCard('Cost', cost, icons.dollar, '#3498db')}
                ${this.renderPredictionCard('Timeline', timeline, icons.clock, '#9b59b6')}
                ${this.renderPredictionCard('Manpower', manpower, icons.users, '#e67e22')}
            </div>

            <!-- AI Insights -->
            ${ai_insights ? `
                <div style="
                    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
                    color: white;
                    padding: 1.5rem;
                    border-radius: 8px;
                ">
                    <div style="
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        margin-bottom: 1rem;
                    ">
                        ${icons.ai}
                        <span style="font-weight: 600;">AI Insights</span>
                    </div>
                    <p style="
                        white-space: pre-line;
                        line-height: 1.6;
                        opacity: 0.95;
                        margin: 0;
                        font-size: 0.95rem;
                    ">
                        ${ai_insights}
                    </p>
                </div>
            ` : ''}
        `;
        
        return container;
    }
}

export default PredictionsView;
