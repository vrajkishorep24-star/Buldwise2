// Tab icons
const tabIcons = {
    overview: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>`,
    blueprint: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>`,
    schedule: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
    costs: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
    workers: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    materials: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>`,
    ai_insights: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>`,
    risks: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    strategy: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>`,
    predictions: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>`
};

/**
 * ResultsContainer component - Vanilla JS version
 * Manages tab navigation and content display
 */
export class ResultsContainer {
    constructor(props = {}) {
        this.results = props.results || null;
        this.activeTab = 'overview';
        this.container = null;
        this.viewComponents = {};
    }
    
    render() {
        if (!this.results) return document.createElement('div');
        
        this.container = document.createElement('div');
        this.container.className = 'animate-entry';
        this.container.style.marginTop = '2.5rem';
        
        const tabs = [
            { id: 'overview', label: 'Overview' },
            { id: 'blueprint', label: 'Blueprint' },
            { id: 'schedule', label: 'Schedule' },
            { id: 'costs', label: 'Costs' },
            { id: 'workers', label: 'Workers' },
            { id: 'materials', label: 'Materials' },
            { id: 'ai_insights', label: 'AI Insights' },
            { id: 'risks', label: 'Risks' },
            { id: 'strategy', label: 'Strategy' },
            { id: 'predictions', label: 'Predict' }
        ];
        
        this.container.innerHTML = `
            <div class="industrial-card" style="padding: 0; overflow: hidden;">
                <!-- Modern Tabs Navigation -->
                <div style="
                    padding: 1rem 1.5rem;
                    background: #fff;
                    border-bottom: 1px solid var(--border);
                    overflow-x: auto;
                    white-space: nowrap;
                    display: flex;
                    gap: 0.5rem;
                    scrollbar-width: none;
                    ms-overflow-style: none;
                ">
                    ${tabs.map(tab => `
                        <button
                            class="result-tab ${this.activeTab === tab.id ? 'active' : ''}"
                            data-tab="${tab.id}"
                            style="
                                display: flex;
                                align-items: center;
                                gap: 0.5rem;
                                padding: 0.6rem 1rem;
                                border-radius: 30px;
                                border: 1px solid;
                                border-color: ${this.activeTab === tab.id ? 'var(--primary)' : 'transparent'};
                                background: ${this.activeTab === tab.id ? 'rgba(31, 60, 91, 0.08)' : 'transparent'};
                                color: ${this.activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)'};
                                font-weight: ${this.activeTab === tab.id ? '600' : '500'};
                                font-size: 0.85rem;
                                transition: all 0.2s ease;
                                cursor: pointer;
                            "
                        >
                            <span style="opacity: ${this.activeTab === tab.id ? '1' : '0.7'};">${tabIcons[tab.id]}</span>
                            ${tab.label}
                        </button>
                    `).join('')}
                </div>

                <div id="tab-content" class="tab-pane active" style="padding: 2rem; background: #fafafa; min-height: 400px;">
                    <!-- Tab content will be rendered here -->
                </div>
            </div>
        `;
        
        // Attach tab click handlers
        const tabButtons = this.container.querySelectorAll('.result-tab');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = e.currentTarget.dataset.tab;
                this.setActiveTab(tabId);
            });
        });
        
        // Render initial content
        this.renderTabContent();
        
        return this.container;
    }
    
    setActiveTab(tabId) {
        this.activeTab = tabId;
        
        // Update tab button styles
        const tabButtons = this.container.querySelectorAll('.result-tab');
        tabButtons.forEach(btn => {
            const isActive = btn.dataset.tab === tabId;
            btn.classList.toggle('active', isActive);
            btn.style.borderColor = isActive ? 'var(--primary)' : 'transparent';
            btn.style.background = isActive ? 'rgba(31, 60, 91, 0.08)' : 'transparent';
            btn.style.color = isActive ? 'var(--primary)' : 'var(--text-secondary)';
            btn.style.fontWeight = isActive ? '600' : '500';
            btn.querySelector('span').style.opacity = isActive ? '1' : '0.7';
        });
        
        // Render new content
        this.renderTabContent();
    }
    
    async renderTabContent() {
        const contentDiv = this.container.querySelector('#tab-content');
        contentDiv.innerHTML = '<div style="text-align: center; padding: 2rem;">Loading...</div>';
        
        try {
            let viewComponent;
            
            switch (this.activeTab) {
                case 'overview':
                    const { OverviewView } = await import('../views/OverviewView.js');
                    viewComponent = new OverviewView({ 
                        projectInfo: this.results.project_info, 
                        costs: this.results.costs 
                    });
                    break;
                case 'blueprint':
                    const { BlueprintView } = await import('../views/BlueprintView.js');
                    viewComponent = new BlueprintView({ 
                        blueprint: this.results.blueprint 
                    });
                    break;
                case 'workers':
                    const { WorkersView } = await import('../views/WorkersView.js');
                    viewComponent = new WorkersView({ 
                        workers: this.results.workers 
                    });
                    break;
                case 'materials':
                    const { MaterialsView } = await import('../views/MaterialsView.js');
                    viewComponent = new MaterialsView({ 
                        materials: this.results.materials 
                    });
                    break;
                case 'costs':
                    const { CostsView } = await import('../views/CostsView.js');
                    viewComponent = new CostsView({ 
                        costs: this.results.costs 
                    });
                    break;
                case 'schedule':
                    const { ScheduleView } = await import('../views/ScheduleView.js');
                    viewComponent = new ScheduleView({ 
                        schedule: this.results.schedule 
                    });
                    break;
                case 'ai_insights':
                    const { AnalysisView } = await import('../views/AnalysisView.js');
                    viewComponent = new AnalysisView({ 
                        title: 'AI Project Analysis', 
                        content: this.results.ai_analysis 
                    });
                    break;
                case 'risks':
                    const { RiskView } = await import('../views/RiskView.js');
                    viewComponent = new RiskView({ 
                        riskData: this.results.risk_assessment 
                    });
                    break;
                case 'strategy':
                    const { StrategyView } = await import('../views/StrategyView.js');
                    viewComponent = new StrategyView({ 
                        strategy: this.results.optimal_strategy 
                    });
                    break;
                case 'predictions':
                    const { PredictionsView } = await import('../views/PredictionsView.js');
                    viewComponent = new PredictionsView({ 
                        predictions: this.results.predictions 
                    });
                    break;
                default:
                    contentDiv.innerHTML = '<div>Select a tab to view content</div>';
                    return;
            }
            
            const viewElement = viewComponent.render();
            contentDiv.innerHTML = '';
            contentDiv.appendChild(viewElement);
        } catch (error) {
            console.error('Error loading view:', error);
            contentDiv.innerHTML = `<div class="error-message">Error loading view: ${error.message}</div>`;
        }
    }
}

export default ResultsContainer;
