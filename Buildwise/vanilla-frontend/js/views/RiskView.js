// Icons
const icons = {
    ai: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>`
};

/**
 * RiskView component - Vanilla JS version
 * Displays risk assessment data
 */
export class RiskView {
    constructor(props = {}) {
        this.riskData = props.riskData || null;
    }
    
    getSeverityColor(severity) {
        switch (severity) {
            case 'HIGH': return '#e74c3c';
            case 'MEDIUM': return '#f39c12';
            case 'LOW': return '#27ae60';
            default: return '#999';
        }
    }
    
    getSeverityBg(severity) {
        switch (severity) {
            case 'HIGH': return 'rgba(231, 76, 60, 0.1)';
            case 'MEDIUM': return 'rgba(243, 156, 18, 0.1)';
            case 'LOW': return 'rgba(39, 174, 96, 0.1)';
            default: return 'rgba(153, 153, 153, 0.1)';
        }
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'risk-view animate-entry';
        
        if (!this.riskData) {
            container.innerHTML = '<div class="text-center">No risk data available</div>';
            return container;
        }
        
        const {
            risks = [],
            risk_score = 0,
            overall_risk = 'UNKNOWN',
            risk_color = '#999',
            high_risks = 0,
            medium_risks = 0,
            low_risks = 0,
            ai_risk_analysis = null
        } = this.riskData;
        
        container.innerHTML = `
            <!-- Risk Score Summary -->
            <div style="
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 1.5rem;
                margin-bottom: 2rem;
            ">
                <!-- Overall Risk Card -->
                <div style="
                    background: ${risk_color};
                    color: white;
                    padding: 1.5rem;
                    border-radius: 8px;
                    text-align: center;
                ">
                    <div style="font-size: 0.85rem; opacity: 0.9; margin-bottom: 0.5rem;">
                        OVERALL RISK LEVEL
                    </div>
                    <div style="font-size: 2rem; font-weight: 700;">
                        ${overall_risk}
                    </div>
                    <div style="font-size: 0.9rem; margin-top: 0.5rem;">
                        Score: ${risk_score}/100
                    </div>
                </div>

                <!-- Risk Breakdown -->
                <div style="
                    background: var(--bg-surface);
                    border: 1px solid var(--border);
                    padding: 1.5rem;
                    border-radius: 8px;
                ">
                    <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 1rem;">
                        RISK DISTRIBUTION
                    </div>
                    <div style="display: flex; justify-content: space-around;">
                        <div style="text-align: center;">
                            <div style="color: #e74c3c; font-size: 1.5rem; font-weight: 700;">${high_risks}</div>
                            <div style="font-size: 0.75rem; color: var(--text-secondary);">High</div>
                        </div>
                        <div style="text-align: center;">
                            <div style="color: #f39c12; font-size: 1.5rem; font-weight: 700;">${medium_risks}</div>
                            <div style="font-size: 0.75rem; color: var(--text-secondary);">Medium</div>
                        </div>
                        <div style="text-align: center;">
                            <div style="color: #27ae60; font-size: 1.5rem; font-weight: 700;">${low_risks}</div>
                            <div style="font-size: 0.75rem; color: var(--text-secondary);">Low</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Risk Details -->
            <div style="margin-bottom: 2rem;">
                <h3 style="
                    font-size: 1rem;
                    margin-bottom: 1rem;
                    color: var(--primary-dark);
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                ">
                    Identified Risks
                </h3>
                
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                    ${risks.map((risk, idx) => {
                        const severityColor = this.getSeverityColor(risk.severity);
                        const severityBg = this.getSeverityBg(risk.severity);
                        return `
                            <div style="
                                background: ${severityBg};
                                border: 1px solid ${severityColor}30;
                                border-left: 4px solid ${severityColor};
                                border-radius: 8px;
                                padding: 1rem 1.25rem;
                            ">
                                <div style="
                                    display: flex;
                                    justify-content: space-between;
                                    align-items: flex-start;
                                    margin-bottom: 0.5rem;
                                ">
                                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                                        <span style="
                                            background: ${severityColor};
                                            color: white;
                                            padding: 0.2rem 0.5rem;
                                            border-radius: 4px;
                                            font-size: 0.7rem;
                                            font-weight: 600;
                                        ">
                                            ${risk.severity}
                                        </span>
                                        <span style="
                                            background: var(--primary);
                                            color: white;
                                            padding: 0.2rem 0.5rem;
                                            border-radius: 4px;
                                            font-size: 0.7rem;
                                        ">
                                            ${risk.category}
                                        </span>
                                    </div>
                                    <span style="font-size: 0.8rem; color: var(--text-secondary);">
                                        ${risk.probability}% likely
                                    </span>
                                </div>
                                
                                <div style="
                                    font-weight: 600;
                                    margin-bottom: 0.5rem;
                                    color: var(--text-main);
                                ">
                                    ${risk.risk}
                                </div>
                                
                                <div style="
                                    font-size: 0.9rem;
                                    color: var(--text-secondary);
                                    margin-bottom: 0.5rem;
                                ">
                                    <strong>Impact:</strong> ${risk.impact}
                                </div>
                                
                                <div style="
                                    font-size: 0.9rem;
                                    color: #27ae60;
                                    display: flex;
                                    align-items: flex-start;
                                    gap: 0.5rem;
                                ">
                                    <span>✓</span>
                                    <span><strong>Mitigation:</strong> ${risk.mitigation}</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- AI Risk Analysis -->
            ${ai_risk_analysis ? `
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
                        <span style="font-weight: 600;">AI Risk Analysis</span>
                    </div>
                    <p style="
                        white-space: pre-line;
                        line-height: 1.6;
                        opacity: 0.95;
                        font-size: 0.95rem;
                        margin: 0;
                    ">
                        ${ai_risk_analysis}
                    </p>
                </div>
            ` : ''}
        `;
        
        return container;
    }
}

export default RiskView;
