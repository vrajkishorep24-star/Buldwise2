// Icons
const icons = {
    strategy: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>`,
    ai: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    check: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="m9 12 2 2 4-4"></path></svg>`,
    flag: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>`,
    package: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    layers: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
    book: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>`,
    checkSquare: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`,
    clock: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    info: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`
};

const phaseColors = ['#3498db', '#9b59b6', '#e67e22', '#27ae60', '#2c3e50'];
const phaseIcons = [icons.package, icons.layers, icons.book, icons.checkSquare, icons.clock];

/**
 * StrategyView component - Vanilla JS version
 * Displays construction strategy phases
 */
export class StrategyView {
    constructor(props = {}) {
        this.strategy = props.strategy || null;
    }
    
    isStructured() {
        return typeof this.strategy === 'object' && this.strategy.phases && Array.isArray(this.strategy.phases);
    }
    
    isAiGenerated() {
        return typeof this.strategy === 'object' && (this.strategy.generated === true || this.strategy.strategy);
    }
    
    getStrategyText() {
        return typeof this.strategy === 'string' ? this.strategy : (this.strategy?.strategy || '');
    }
    
    parseTextSections(text) {
        if (!text) return [];
        const sections = [];
        const lines = text.split('\n');
        let currentSection = null;

        lines.forEach(line => {
            const trimmed = line.trim();
            if (!trimmed) return;
            
            if (/^\d+\.\s/.test(trimmed)) {
                if (currentSection) sections.push(currentSection);
                currentSection = { title: trimmed.replace(/^\d+\.\s*/, ''), items: [] };
            } else if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
                if (currentSection) {
                    currentSection.items.push(trimmed.replace(/^[-•]\s*/, ''));
                }
            } else if (currentSection) {
                currentSection.items.push(trimmed);
            } else {
                sections.push({ title: null, items: [trimmed] });
            }
        });

        if (currentSection) sections.push(currentSection);
        return sections;
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'strategy-view animate-entry';
        
        if (!this.strategy) {
            container.innerHTML = '<div class="text-center">No strategy data available</div>';
            return container;
        }
        
        const phases = this.isStructured() ? this.strategy.phases : [];
        const recommendations = this.isStructured() ? (this.strategy.recommendations || []) : [];
        const milestones = this.isStructured() ? (this.strategy.critical_milestones || []) : [];
        const strategyText = this.getStrategyText();
        const textSections = this.parseTextSections(strategyText);
        
        container.innerHTML = `
            <!-- Header -->
            <div style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 1.5rem;
            ">
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div style="
                        width: 42px;
                        height: 42px;
                        border-radius: 10px;
                        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: white;
                    ">
                        ${icons.strategy}
                    </div>
                    <div>
                        <h2 style="margin: 0; font-size: 1.25rem; color: var(--primary-dark);">
                            Optimal Construction Strategy
                        </h2>
                        <p style="margin: 0; font-size: 0.85rem; color: var(--text-secondary);">
                            Recommended approach for project execution
                        </p>
                    </div>
                </div>
                ${this.isAiGenerated() ? `
                    <span style="
                        background: var(--primary);
                        color: white;
                        padding: 0.35rem 0.85rem;
                        border-radius: 20px;
                        font-size: 0.75rem;
                        font-weight: 600;
                        display: flex;
                        align-items: center;
                        gap: 0.35rem;
                    ">
                        ${icons.ai}
                        AI Generated
                    </span>
                ` : ''}
            </div>

            ${this.isStructured() && phases.length > 0 ? this.renderStructured(phases, recommendations, milestones) : 
              textSections.length > 0 && textSections[0].title ? this.renderTextSections(textSections) :
              strategyText ? this.renderPlainText(strategyText) : ''}

            <!-- Summary Footer -->
            <div style="
                margin-top: 1.5rem;
                padding: 1rem 1.25rem;
                background: #f0f9ff;
                border-radius: 8px;
                border: 1px solid #bae6fd;
                display: flex;
                align-items: center;
                gap: 0.75rem;
            ">
                ${icons.info.replace('stroke="currentColor"', 'stroke="#0ea5e9"')}
                <span style="font-size: 0.85rem; color: #0369a1;">
                    This strategy is based on your project parameters and industry best practices. Adjust timeline and resources as needed for local conditions.
                </span>
            </div>
        `;
        
        return container;
    }
    
    renderStructured(phases, recommendations, milestones) {
        return `
            <div style="position: relative;">
                <!-- Vertical timeline line -->
                <div style="
                    position: absolute;
                    left: 20px;
                    top: 30px;
                    bottom: 30px;
                    width: 2px;
                    background: var(--border);
                "></div>

                <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                    ${phases.map((phase, idx) => {
                        const color = phaseColors[idx % phaseColors.length];
                        const icon = phaseIcons[idx % phaseIcons.length];
                        return `
                            <div style="display: flex; gap: 1.5rem; position: relative;">
                                <!-- Phase indicator -->
                                <div style="
                                    width: 42px;
                                    height: 42px;
                                    border-radius: 50%;
                                    background: #fff;
                                    border: 3px solid ${color};
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    color: ${color};
                                    flex-shrink: 0;
                                    z-index: 1;
                                ">
                                    ${icon}
                                </div>

                                <!-- Phase content -->
                                <div style="
                                    flex: 1;
                                    background: var(--bg-surface);
                                    border: 1px solid var(--border);
                                    border-radius: 8px;
                                    padding: 1.25rem;
                                    border-left: 3px solid ${color};
                                ">
                                    <div style="
                                        display: flex;
                                        justify-content: space-between;
                                        align-items: center;
                                        margin-bottom: 0.75rem;
                                    ">
                                        <h3 style="
                                            margin: 0;
                                            font-size: 1rem;
                                            color: var(--primary-dark);
                                            display: flex;
                                            align-items: center;
                                            gap: 0.5rem;
                                        ">
                                            <span style="
                                                background: ${color};
                                                color: #fff;
                                                width: 24px;
                                                height: 24px;
                                                border-radius: 50%;
                                                font-size: 0.75rem;
                                                font-weight: 700;
                                                display: flex;
                                                align-items: center;
                                                justify-content: center;
                                            ">
                                                ${idx + 1}
                                            </span>
                                            ${phase.name}
                                        </h3>
                                        ${phase.duration ? `
                                            <span style="
                                                background: #f0f9ff;
                                                color: #0369a1;
                                                padding: 0.25rem 0.75rem;
                                                border-radius: 12px;
                                                font-size: 0.8rem;
                                                font-weight: 500;
                                            ">
                                                ${phase.duration}
                                            </span>
                                        ` : ''}
                                    </div>
                                    ${phase.activities && phase.activities.length > 0 ? `
                                        <ul style="
                                            margin: 0;
                                            padding-left: 1.25rem;
                                            color: var(--text-secondary);
                                            font-size: 0.9rem;
                                            line-height: 1.6;
                                        ">
                                            ${phase.activities.map(activity => `
                                                <li style="margin-bottom: 0.35rem;">${activity}</li>
                                            `).join('')}
                                        </ul>
                                    ` : ''}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            ${recommendations.length > 0 ? `
                <div style="
                    margin-top: 1.5rem;
                    background: #f0fdf4;
                    border: 1px solid #86efac;
                    border-radius: 8px;
                    padding: 1.25rem;
                ">
                    <h3 style="
                        margin: 0 0 0.75rem 0;
                        font-size: 1rem;
                        color: #166534;
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                    ">
                        ${icons.check}
                        Key Recommendations
                    </h3>
                    <ul style="
                        margin: 0;
                        padding-left: 1.25rem;
                        color: #15803d;
                        font-size: 0.9rem;
                        line-height: 1.7;
                    ">
                        ${recommendations.map(rec => `<li style="margin-bottom: 0.35rem;">${rec}</li>`).join('')}
                    </ul>
                </div>
            ` : ''}

            ${milestones.length > 0 ? `
                <div style="
                    margin-top: 1.5rem;
                    background: #fefce8;
                    border: 1px solid #fde047;
                    border-radius: 8px;
                    padding: 1.25rem;
                ">
                    <h3 style="
                        margin: 0 0 0.75rem 0;
                        font-size: 1rem;
                        color: #854d0e;
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                    ">
                        ${icons.flag}
                        Critical Milestones
                    </h3>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.75rem;">
                        ${milestones.map(ms => `
                            <div style="
                                background: #fff;
                                border: 1px solid #fde047;
                                border-radius: 6px;
                                padding: 0.5rem 0.75rem;
                                font-size: 0.85rem;
                            ">
                                <span style="color: #854d0e; font-weight: 500;">${ms.milestone}</span>
                                <span style="color: #a16207; margin-left: 0.5rem;">Day ${ms.target_day}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}
        `;
    }
    
    renderTextSections(sections) {
        return `
            <div style="position: relative;">
                <div style="
                    position: absolute;
                    left: 20px;
                    top: 30px;
                    bottom: 30px;
                    width: 2px;
                    background: var(--border);
                "></div>
                <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                    ${sections.map((section, idx) => {
                        const color = phaseColors[idx % phaseColors.length];
                        const icon = phaseIcons[idx % phaseIcons.length];
                        return `
                            <div style="display: flex; gap: 1.5rem; position: relative;">
                                <div style="
                                    width: 42px;
                                    height: 42px;
                                    border-radius: 50%;
                                    background: #fff;
                                    border: 3px solid ${color};
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    color: ${color};
                                    flex-shrink: 0;
                                    z-index: 1;
                                ">
                                    ${icon}
                                </div>
                                <div style="
                                    flex: 1;
                                    background: var(--bg-surface);
                                    border: 1px solid var(--border);
                                    border-radius: 8px;
                                    padding: 1.25rem;
                                    border-left: 3px solid ${color};
                                ">
                                    <h3 style="
                                        margin: 0 0 0.75rem 0;
                                        font-size: 1rem;
                                        color: var(--primary-dark);
                                        display: flex;
                                        align-items: center;
                                        gap: 0.5rem;
                                    ">
                                        <span style="
                                            background: ${color};
                                            color: #fff;
                                            width: 24px;
                                            height: 24px;
                                            border-radius: 50%;
                                            font-size: 0.75rem;
                                            font-weight: 700;
                                            display: flex;
                                            align-items: center;
                                            justify-content: center;
                                        ">
                                            ${idx + 1}
                                        </span>
                                        ${section.title}
                                    </h3>
                                    ${section.items.length > 0 ? `
                                        <ul style="
                                            margin: 0;
                                            padding-left: 1.25rem;
                                            color: var(--text-secondary);
                                            font-size: 0.9rem;
                                            line-height: 1.6;
                                        ">
                                            ${section.items.map(item => `
                                                <li style="margin-bottom: 0.35rem;">${item}</li>
                                            `).join('')}
                                        </ul>
                                    ` : ''}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
    
    renderPlainText(text) {
        return `
            <div style="
                background: var(--bg-surface);
                border: 1px solid var(--border);
                border-radius: 8px;
                padding: 1.5rem;
            ">
                <p style="
                    white-space: pre-line;
                    line-height: 1.8;
                    color: var(--text-secondary);
                    margin: 0;
                    font-size: 0.95rem;
                ">${text}</p>
            </div>
        `;
    }
}

export default StrategyView;
