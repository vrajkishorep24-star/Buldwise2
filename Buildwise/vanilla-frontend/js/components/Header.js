import auth from '../auth.js';
import router from '../router.js';

// SVG Icons
const icons = {
    logo: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18" /><path d="M5 21V7" /><path d="M19 21V7" /><path d="M9 21V11" /><path d="M15 21V11" /><path d="M9 7h6" /><path d="M4 7l1.293-1.293a1 1 0 0 1 1.414 0L8 7" /><path d="M16 7l1.293-1.293a1 1 0 0 1 1.414 0L20 7" /><path d="M12 7V3" /></svg>`,
    user: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
    help: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
    logout: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>`,
    close: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    helpModal: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    mission: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    tools: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`,
    star: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`
};

/**
 * Header component - Vanilla JS version
 */
export class Header {
    constructor() {
        this.showHelp = false;
        this.user = null;
        this.isAuthenticated = false;
    }
    
    render() {
        const header = document.createElement('header');
        header.className = 'glass-panel sticky-header';
        
        // Get current auth state
        const state = auth.getState();
        this.user = state.user;
        this.isAuthenticated = state.isAuthenticated;
        
        header.innerHTML = `
            <div class="container" style="display: flex; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <!-- Branding Logo -->
                    <div style="
                        background: var(--primary);
                        width: 40px;
                        height: 40px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        border-radius: 4px;
                        color: var(--accent);
                        box-shadow: var(--shadow-md);
                    ">
                        ${icons.logo}
                    </div>

                    <div style="display: flex; flex-direction: column;">
                        <h1 style="margin: 0; font-size: 1.25rem; line-height: 1; color: var(--primary-dark);">BUILDWISE</h1>
                        <span style="
                            font-size: 0.75rem;
                            color: var(--text-secondary);
                            text-transform: uppercase;
                            letter-spacing: 0.15em;
                            font-weight: 500;
                        ">Construction Intelligence</span>
                    </div>
                </div>

                <div style="display: flex; gap: 1rem; align-items: center;">
                    ${this.isAuthenticated && this.user ? `
                        <span style="
                            font-size: 0.85rem;
                            color: var(--text-secondary);
                            display: flex;
                            align-items: center;
                            gap: 0.5rem;
                        ">
                            ${icons.user}
                            ${this.user.name || this.user.email}
                        </span>
                    ` : ''}
                    <button class="btn btn-secondary" style="font-size: 0.85rem; padding: 0.5rem 1rem;" id="help-btn">
                        ${icons.help}
                        Help
                    </button>
                    ${this.isAuthenticated ? `
                        <button class="btn btn-secondary" style="
                            font-size: 0.85rem;
                            padding: 0.5rem 1rem;
                            color: #dc3545;
                            border-color: #dc3545;
                        " id="logout-btn">
                            ${icons.logout}
                            Logout
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
        
        // Attach event listeners
        this.attachEventListeners(header);
        
        return header;
    }
    
    attachEventListeners(header) {
        // Help button
        const helpBtn = header.querySelector('#help-btn');
        if (helpBtn) {
            helpBtn.addEventListener('click', () => this.openHelpModal());
        }
        
        // Logout button
        const logoutBtn = header.querySelector('#logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }
    }
    
    handleLogout() {
        auth.logout();
        router.navigate('/');
    }
    
    openHelpModal() {
        if (this.showHelp) return;
        this.showHelp = true;
        
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.id = 'help-modal';
        modal.innerHTML = `
            <div class="modal-content">
                <!-- Modal Header -->
                <div class="modal-header">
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
                            ${icons.helpModal}
                        </div>
                        <div>
                            <h2 style="margin: 0; font-size: 1.25rem;">BuildWise AI Help</h2>
                            <p style="margin: 0; font-size: 0.85rem; opacity: 0.9;">Your Construction Planning Assistant</p>
                        </div>
                    </div>
                    <button class="modal-close-btn" id="close-help-btn">
                        ${icons.close}
                    </button>
                </div>

                <!-- Modal Content -->
                <div class="modal-body">
                    <!-- Our Mission -->
                    <div style="margin-bottom: 1.5rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
                            <div style="width: 32px; height: 32px; border-radius: 8px; background: #3498db15; display: flex; align-items: center; justify-content: center; color: #3498db;">
                                ${icons.mission}
                            </div>
                            <h3 style="margin: 0; font-size: 1.1rem; color: var(--primary-dark);">Our Mission</h3>
                        </div>
                        <p style="margin: 0; color: var(--text-secondary); line-height: 1.7; font-size: 0.9rem;">
                            BuildWise AI is designed to revolutionize construction planning by providing accurate cost estimations, 
                            intelligent scheduling, and AI-powered insights. Our mission is to empower builders, contractors, and 
                            homeowners with data-driven decisions, reducing project uncertainties and optimizing resource allocation 
                            for successful construction projects.
                        </p>
                    </div>

                    <!-- How to Use -->
                    <div style="margin-bottom: 1.5rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
                            <div style="width: 32px; height: 32px; border-radius: 8px; background: #27ae6015; display: flex; align-items: center; justify-content: center; color: #27ae60;">
                                ${icons.tools}
                            </div>
                            <h3 style="margin: 0; font-size: 1.1rem; color: var(--primary-dark);">How to Use</h3>
                        </div>
                        <div style="display: grid; gap: 0.75rem;">
                            ${[
                                { step: '1', title: 'Quick Predict Mode', desc: 'Enter just Built-up Area, Number of Floors, and Timeline for instant estimates using market-standard rates.' },
                                { step: '2', title: 'Manual Mode', desc: 'Toggle to Manual for detailed customization of labor wages and material costs based on your local market.' },
                                { step: '3', title: 'Generate Estimate', desc: 'Click "Generate Estimate" to get comprehensive results including costs, schedule, workers, materials, and AI insights.' },
                                { step: '4', title: 'Explore Results', desc: 'Navigate through tabs: Overview, Blueprint, Schedule, Costs, Workers, Materials, AI Insights, Risks, Strategy, and Predictions.' }
                            ].map(item => `
                                <div style="display: flex; gap: 0.75rem; background: #f8f9fa; padding: 0.75rem; border-radius: 8px;">
                                    <div style="width: 28px; height: 28px; border-radius: 50%; background: #27ae60; color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.85rem; flex-shrink: 0;">
                                        ${item.step}
                                    </div>
                                    <div>
                                        <div style="font-weight: 600; font-size: 0.9rem; color: var(--primary-dark); margin-bottom: 0.25rem;">${item.title}</div>
                                        <div style="font-size: 0.85rem; color: var(--text-secondary); line-height: 1.5;">${item.desc}</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Why Use BuildWise -->
                    <div style="margin-bottom: 1.5rem;">
                        <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem;">
                            <div style="width: 32px; height: 32px; border-radius: 8px; background: #9b59b615; display: flex; align-items: center; justify-content: center; color: #9b59b6;">
                                ${icons.star}
                            </div>
                            <h3 style="margin: 0; font-size: 1.1rem; color: var(--primary-dark);">Why Use BuildWise AI?</h3>
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem;">
                            ${[
                                { icon: '₹', title: 'Accurate Cost Estimation', desc: 'Get detailed labor and material cost breakdowns based on current market rates' },
                                { icon: '📐', title: 'Blueprint Generation', desc: 'Visualize your floor plans with AI-generated architectural blueprints' },
                                { icon: '📅', title: 'Smart Scheduling', desc: 'Automatically planned construction phases with activity timelines' },
                                { icon: '⚠️', title: 'Risk Assessment', desc: 'Identify potential risks and get mitigation strategies before they occur' },
                                { icon: '🤖', title: 'AI-Powered Insights', desc: 'Intelligent analysis and recommendations powered by advanced AI' },
                                { icon: '📊', title: 'Future Predictions', desc: 'Cost and timeline predictions with confidence intervals' }
                            ].map((item, idx) => `
                                <div style="background: #f8f9fa; padding: 1rem; border-radius: 8px; text-align: center;">
                                    <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">${item.icon}</div>
                                    <div style="font-weight: 600; font-size: 0.85rem; color: var(--primary-dark); margin-bottom: 0.25rem;">${item.title}</div>
                                    <div style="font-size: 0.8rem; color: var(--text-secondary); line-height: 1.4;">${item.desc}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <!-- Footer -->
                    <div style="border-top: 1px solid var(--border); padding-top: 1rem; text-align: center;">
                        <p style="margin: 0; font-size: 0.85rem; color: var(--text-secondary);">
                            Powered by <strong style="color: var(--primary);">Pixl Minds</strong> — Making construction smarter with AI
                        </p>
                    </div>
                </div>
            </div>
        `;
        
        // Close button handler
        const closeBtn = modal.querySelector('#close-help-btn');
        closeBtn.addEventListener('click', () => this.closeHelpModal(modal));
        
        // Click outside to close
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeHelpModal(modal);
            }
        });
        
        document.body.appendChild(modal);
    }
    
    closeHelpModal(modal) {
        this.showHelp = false;
        modal.remove();
    }
    
    destroy() {
        // No-op for now. Header is recreated on route navigation.
    }
}

export default Header;
