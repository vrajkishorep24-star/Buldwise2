// Icons
const icons = {
    default: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
    ai: `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>`,
    bolt: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`
};

const cardColors = ['#3498db', '#27ae60', '#9b59b6', '#e67e22', '#e74c3c', '#1abc9c'];

/**
 * AnalysisView component - Vanilla JS version
 * Displays AI analysis in dashboard card format
 */
export class AnalysisView {
    constructor(props = {}) {
        this.title = props.title || 'AI Analysis';
        this.content = props.content || null;
    }
    
    getIcon(key) {
        const lowerKey = key.toLowerCase();
        if (lowerKey.includes('summary')) return icons.summary || icons.default;
        if (lowerKey.includes('recommendation')) return icons.recommendation || icons.default;
        if (lowerKey.includes('cost')) return icons.cost || icons.default;
        if (lowerKey.includes('timeline')) return icons.timeline || icons.default;
        if (lowerKey.includes('risk')) return icons.risk || icons.default;
        if (lowerKey.includes('efficiency')) return icons.efficiency || icons.default;
        if (lowerKey.includes('quality')) return icons.quality || icons.default;
        return icons.default;
    }
    
    getCardColor(index) {
        return cardColors[index % cardColors.length];
    }
    
    parseContent() {
        if (!this.content) return [];
        
        if (typeof this.content === 'string') {
            // Split by numbered points or paragraphs
            const sections = this.content.split(/\n(?=\d+\.|•|-|\*)/g).filter(s => s.trim());
            if (sections.length > 1) {
                return sections.map((section, idx) => ({
                    title: `Insight ${idx + 1}`,
                    content: section.trim().replace(/^\d+\.\s*/, '').replace(/^[-•*]\s*/, '')
                }));
            }
            // Split by paragraphs
            const paragraphs = this.content.split(/\n\n+/).filter(s => s.trim());
            if (paragraphs.length > 1) {
                return paragraphs.map((p, idx) => ({
                    title: `Analysis ${idx + 1}`,
                    content: p.trim()
                }));
            }
            return [{ title: 'Summary', content: this.content }];
        }
        
        if (typeof this.content === 'object') {
            return Object.entries(this.content).map(([key, val]) => ({
                title: key.replace(/_/g, ' '),
                content: typeof val === 'object' ? JSON.stringify(val) : String(val)
            }));
        }
        
        return [];
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'animate-entry';
        
        const sections = this.parseContent();
        
        container.innerHTML = `
            <!-- Dashboard Header -->
            <div style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 1.5rem;
                padding: 1rem 1.5rem;
                background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
                border-radius: 12px;
                color: white;
            ">
                <div style="display: flex; align-items: center; gap: 0.75rem;">
                    <div style="
                        width: 42px;
                        height: 42px;
                        border-radius: 10px;
                        background: rgba(255,255,255,0.2);
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    ">
                        ${icons.ai}
                    </div>
                    <div>
                        <h2 style="margin: 0; font-size: 1.25rem;">${this.title}</h2>
                        <p style="margin: 0; font-size: 0.85rem; opacity: 0.9;">AI-powered construction analysis</p>
                    </div>
                </div>
                <span style="
                    background: var(--accent);
                    color: var(--primary-dark);
                    padding: 0.35rem 0.85rem;
                    border-radius: 20px;
                    font-size: 0.75rem;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 0.35rem;
                ">
                    ${icons.bolt}
                    AI Powered
                </span>
            </div>

            <!-- Dashboard Grid -->
            <div style="
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 1rem;
            ">
                ${sections.map((section, idx) => {
                    const color = this.getCardColor(idx);
                    return `
                        <div style="
                            background: var(--bg-surface);
                            border: 1px solid var(--border);
                            border-radius: 10px;
                            padding: 1.25rem;
                            border-left: 4px solid ${color};
                            transition: transform 0.2s, box-shadow 0.2s;
                        " onmouseenter="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 8px 16px rgba(0,0,0,0.1)';"
                           onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='none';">
                            <div style="
                                display: flex;
                                align-items: center;
                                gap: 0.75rem;
                                margin-bottom: 0.75rem;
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
                                    ${this.getIcon(section.title)}
                                </div>
                                <h3 style="
                                    margin: 0;
                                    font-size: 0.95rem;
                                    color: var(--primary-dark);
                                    text-transform: capitalize;
                                    font-weight: 600;
                                ">
                                    ${section.title}
                                </h3>
                            </div>
                            <p style="
                                margin: 0;
                                font-size: 0.875rem;
                                color: var(--text-secondary);
                                line-height: 1.6;
                            ">
                                ${section.content}
                            </p>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
        
        return container;
    }
}

export default AnalysisView;
