import router from '../router.js';

// SVG Icons
const icons = {
    back: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`,
    check: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    plus: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
    clock: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6l4 2"></path></svg>`
};

/**
 * ResultsPage component - Vanilla JS version
 */
export class ResultsPage {
    constructor(props = {}) {
        this.results = props.results || null;
        this.onNewProject = props.onNewProject || (() => {});
    }
    
    render() {
        const container = document.createElement('div');
        container.id = 'results-page';
        
        // Redirect to input page if no results
        if (!this.results) {
            container.innerHTML = `
                <div style="
                    text-align: center;
                    padding: 3rem;
                    color: var(--text-secondary);
                ">
                    <div style="
                        background: var(--bg-body);
                        border-radius: 12px;
                        padding: 3rem;
                        max-width: 400px;
                        margin: 0 auto;
                    ">
                        ${icons.clock.replace('opacity: 0.5', 'style="opacity: 0.5; margin-bottom: 1rem;"')}
                        <h3 style="margin: 0 0 0.5rem; color: var(--text-primary);">No Results Yet</h3>
                        <p style="margin: 0 0 1.5rem; font-size: 0.9rem;">
                            Generate a construction plan first to view results.
                        </p>
                        <button id="back-to-input-btn" style="
                            padding: 0.75rem 1.5rem;
                            border-radius: 8px;
                            border: none;
                            background: var(--primary);
                            color: white;
                            font-weight: 600;
                            cursor: pointer;
                            display: inline-flex;
                            align-items: center;
                            gap: 0.5rem;
                        ">
                            ${icons.back}
                            Go to Input Form
                        </button>
                    </div>
                </div>
            `;
            
            // Attach event listener
            setTimeout(() => {
                const backBtn = container.querySelector('#back-to-input-btn');
                if (backBtn) {
                    backBtn.addEventListener('click', () => router.navigate('/app'));
                }
            }, 0);
            
            return container;
        }
        
        container.innerHTML = `
            <!-- Navigation Header -->
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
                padding: 1rem 1.5rem;
                background: white;
                border-radius: 12px;
                box-shadow: 0 1px 3px rgba(0,0,0,0.08);
            ">
                <button id="back-btn" style="
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.6rem 1rem;
                    border-radius: 8px;
                    border: 1px solid var(--border);
                    background: white;
                    color: var(--text-primary);
                    font-weight: 500;
                    font-size: 0.9rem;
                    cursor: pointer;
                    transition: all 0.2s ease;
                ">
                    ${icons.back}
                    Back to Input
                </button>

                <div style="
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: var(--text-secondary);
                    font-size: 0.85rem;
                ">
                    ${icons.check}
                    Plan Generated Successfully
                </div>

                <button id="new-project-btn" style="
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.6rem 1rem;
                    border-radius: 8px;
                    border: none;
                    background: var(--primary);
                    color: white;
                    font-weight: 500;
                    font-size: 0.9rem;
                    cursor: pointer;
                    transition: all 0.2s ease;
                ">
                    ${icons.plus}
                    New Project
                </button>
            </div>

            <!-- Results Container will be inserted here -->
            <div id="results-container-placeholder"></div>
        `;
        
        // Attach event listeners
        setTimeout(() => {
            const backBtn = container.querySelector('#back-btn');
            const newProjectBtn = container.querySelector('#new-project-btn');
            
            if (backBtn) {
                backBtn.addEventListener('click', () => router.navigate('/app'));
                backBtn.addEventListener('mouseenter', () => {
                    backBtn.style.background = 'var(--bg-body)';
                    backBtn.style.borderColor = 'var(--primary)';
                });
                backBtn.addEventListener('mouseleave', () => {
                    backBtn.style.background = 'white';
                    backBtn.style.borderColor = 'var(--border)';
                });
            }
            
            if (newProjectBtn) {
                newProjectBtn.addEventListener('click', () => this.onNewProject());
            }
        }, 0);
        
        return container;
    }
}

export default ResultsPage;
