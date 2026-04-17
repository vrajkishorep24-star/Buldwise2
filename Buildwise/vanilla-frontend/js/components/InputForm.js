// SVG Icons for InputForm
const icons = {
    wrench: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`,
    bolt: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    settings: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,
    area: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18" /><path d="M18.7 8l-5.1 5.2a2.828 2.828 0 1 0 4.242 4.242L18.7 16.7" /></svg>`,
    floors: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
    chevronDown: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
    clock: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>`,
    dollar: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>`,
    package: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
    arrowRight: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`
};

/**
 * InputForm component - Vanilla JS version
 * Handles the project input form with quick and advanced modes
 */
export class InputForm {
    constructor(props = {}) {
        this.formData = props.formData || {
            area: 1000,
            floors: 3,
            timeline: '',
            wages: {
                mason: 800,
                helper: 600,
                steel_worker: 900,
                carpenter: 850,
                supervisor: 1200
            },
            costs: {
                steel_per_kg: 65,
                cement_per_bag: 350,
                sand_per_cubic_ft: 50,
                aggregate_per_cubic_ft: 45,
                water_per_liter: 0.5
            }
        };
        this.onChange = props.onChange || (() => {});
        this.onSubmit = props.onSubmit || (() => {});
        this.onReset = props.onReset || (() => {});
        this.isLoading = props.isLoading || false;
        this.onQuickPredict = props.onQuickPredict || (() => {});
        
        this.showWages = false;
        this.showMaterials = false;
        this.mode = 'quick'; // 'quick' or 'advanced'
        
        this.container = null;
    }
    
    render() {
        this.container = document.createElement('div');
        this.container.className = 'industrial-card animate-entry';
        this.container.innerHTML = this.getHTML();
        
        this.attachEventListeners();
        
        return this.container;
    }
    
    getHTML() {
        return `
            <div style="
                padding: 1.5rem;
                border-bottom: 1px solid var(--border);
                background: linear-gradient(to right, rgba(31, 60, 91, 0.03), transparent);
            ">
                <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem;">
                    <div style="display: flex; align-items: center; gap: 0.75rem;">
                        <div style="
                            background: var(--primary-dark);
                            border-radius: 50%;
                            width: 32px;
                            height: 32px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                        ">
                            ${icons.wrench}
                        </div>
                        <h2 style="margin: 0; font-size: 1.25rem;">Project Architect</h2>
                    </div>
                    
                    <!-- Mode Toggle -->
                    <div style="
                        display: flex;
                        background: var(--bg-body);
                        border-radius: 8px;
                        padding: 4px;
                        gap: 4px;
                    ">
                        <button type="button" id="mode-quick" class="mode-btn ${this.mode === 'quick' ? 'active' : ''}">
                            ${icons.bolt}
                            Quick Predict
                        </button>
                        <button type="button" id="mode-advanced" class="mode-btn ${this.mode === 'advanced' ? 'active' : ''}">
                            ${icons.settings}
                            Manual
                        </button>
                    </div>
                </div>
                <p style="margin: 0.5rem 0 0; font-size: 0.9rem; color: var(--text-secondary); padding-left: calc(32px + 0.75rem);">
                    ${this.mode === 'quick' 
                        ? 'Enter basic details for instant AI-powered predictions.'
                        : 'Manually configure labor wages and material costs for precise estimates.'}
                </p>
            </div>

            <div style="padding: 2rem;">
                <form id="project-form">
                    ${this.mode === 'quick' ? this.getQuickModeBanner() : ''}

                    <!-- Main Parameters Grid -->
                    <div style="
                        display: grid;
                        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                        gap: 2rem;
                        margin-bottom: 2.5rem;
                    ">
                        <div class="form-group">
                            <label style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary); margin-bottom: 0.5rem; display: block;">
                                Built-up Area (sq yards) <span style="color: #ef4444;">*</span>
                            </label>
                            <div style="position: relative;">
                                <input type="number" name="area" id="area" value="${this.formData.area}" 
                                    min="100" max="10000" required
                                    style="padding-left: 2.5rem; font-size: 1.1rem; font-weight: 500; color: var(--primary-dark); width: 100%;">
                                <span style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-light);">
                                    ${icons.area}
                                </span>
                            </div>
                        </div>

                        <div class="form-group">
                            <label style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary); margin-bottom: 0.5rem; display: block;">
                                Number of Floors <span style="color: #ef4444;">*</span>
                            </label>
                            <div style="position: relative;">
                                <select name="floors" id="floors" 
                                    style="padding-left: 2.5rem; font-size: 1.1rem; font-weight: 500; color: var(--primary-dark); appearance: none; width: 100%; cursor: pointer;">
                                    <option value="1" ${this.formData.floors === 1 ? 'selected' : ''}>G+0 (Ground Only)</option>
                                    <option value="2" ${this.formData.floors === 2 ? 'selected' : ''}>G+1 (Ground + 1)</option>
                                    <option value="3" ${this.formData.floors === 3 ? 'selected' : ''}>G+2 (Ground + 2)</option>
                                    <option value="4" ${this.formData.floors === 4 ? 'selected' : ''}>G+3 (Ground + 3)</option>
                                    <option value="5" ${this.formData.floors === 5 ? 'selected' : ''}>G+4 (Ground + 4)</option>
                                </select>
                                <span style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-light);">
                                    ${icons.floors}
                                </span>
                                <span style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--text-light); pointer-events: none;">
                                    ${icons.chevronDown}
                                </span>
                            </div>
                        </div>

                        <div class="form-group">
                            <label style="font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary); margin-bottom: 0.5rem; display: block;">
                                Timeline Goal (days)
                            </label>
                            <div style="position: relative;">
                                <input type="number" name="timeline" id="timeline" 
                                    value="${this.formData.timeline || ''}" 
                                    placeholder="Auto-calculated"
                                    min="30" max="365"
                                    style="padding-left: 2.5rem; font-size: 1.1rem; font-weight: 500; color: var(--primary-dark); width: 100%;">
                                <span style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text-light);">
                                    ${icons.clock}
                                </span>
                            </div>
                        </div>
                    </div>

                    ${this.mode === 'advanced' ? this.getAdvancedConfig() : ''}

                    <!-- Form Actions -->
                    <div class="form-actions" style="margin-top: 2.5rem; display: flex; gap: 1rem; justify-content: flex-end;">
                        <button type="button" class="btn btn-secondary" id="reset-btn" ${this.isLoading ? 'disabled' : ''}>
                            Reset Defaults
                        </button>
                        ${this.mode === 'quick' ? `
                            <button type="submit" class="btn btn-primary" id="submit-btn" ${this.isLoading ? 'disabled' : ''}
                                style="min-width: 220px; justify-content: center; background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%); box-shadow: 0 4px 14px rgba(14, 165, 233, 0.4);">
                                ${this.isLoading 
                                    ? `<span class="animate-spin" style="display: inline-block; width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%;"></span> Predicting...`
                                    : `${icons.bolt} QUICK PREDICT`
                                }
                            </button>
                        ` : `
                            <button type="submit" class="btn btn-primary btn-accent" id="submit-btn" ${this.isLoading ? 'disabled' : ''}
                                style="min-width: 200px; justify-content: center;">
                                ${this.isLoading
                                    ? `<span class="animate-spin" style="display: inline-block; width: 16px; height: 16px; border: 2px solid rgba(0,0,0,0.2); border-top-color: currentColor; border-radius: 50%;"></span> Processing...`
                                    : `GENERATE BLUEPRINT ${icons.arrowRight}`
                                }
                            </button>
                        `}
                    </div>
                </form>
            </div>
        `;
    }
    
    getQuickModeBanner() {
        return `
            <div style="
                background: linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%);
                border: 1px solid #7dd3fc;
                border-radius: 10px;
                padding: 1rem 1.25rem;
                margin-bottom: 1.5rem;
                display: flex;
                align-items: center;
                gap: 0.75rem;
            ">
                <div style="
                    background: #0ea5e9;
                    border-radius: 50%;
                    width: 36px;
                    height: 36px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                ">
                    ${icons.bolt.replace('stroke="currentColor"', 'stroke="white"')}
                </div>
                <div>
                    <div style="font-weight: 600; color: #0369a1; font-size: 0.95rem;">Quick Predict Mode</div>
                    <div style="font-size: 0.85rem; color: #0c4a6e;">
                        Just enter 3 parameters - we'll predict everything else automatically!
                    </div>
                </div>
            </div>
        `;
    }
    
    getAdvancedConfig() {
        const wages = this.formData.wages || {};
        const costs = this.formData.costs || {};
        
        return `
            <div style="border-top: 1px solid var(--border); margin: 0 -2rem; padding: 0 2rem;"></div>

            <!-- Config Sections -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-top: 2rem;">

                <!-- Wages Config -->
                <div>
                    <div id="wages-toggle" style="
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        cursor: pointer;
                        padding: 1rem;
                        background: ${this.showWages ? 'var(--bg-body)' : 'transparent'};
                        border-radius: var(--radius-md);
                        transition: background 0.2s;
                    ">
                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                            <div style="padding: 0.5rem; background: #e3f2fd; border-radius: 4px; color: #1565c0;">
                                ${icons.dollar}
                            </div>
                            <div>
                                <span style="font-weight: 600; font-size: 0.95rem; display: block;">Labor Rates</span>
                                <span style="font-size: 0.8rem; color: var(--text-light);">Daily wages per worker type</span>
                            </div>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                            style="transform: ${this.showWages ? 'rotate(180deg)' : 'rotate(0deg)'}; transition: transform 0.2s; color: var(--text-light);">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </div>

                    ${this.showWages ? `
                        <div class="animate-entry" style="padding: 1rem; background: var(--bg-body); border-radius: 0 0 8px 8px; margin-top: -4px;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                ${Object.entries(wages).map(([key, val]) => `
                                    <div>
                                        <label style="display: block; font-size: 0.75rem; text-transform: capitalize; color: var(--text-secondary); margin-bottom: 4px;">
                                            ${key.replace('_', ' ')}
                                        </label>
                                        <input type="number" class="wage-input" data-key="${key}" value="${val}" 
                                            style="padding: 0.4rem 0.75rem; font-size: 0.9rem; width: 100%;">
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>

                <!-- Materials Config -->
                <div>
                    <div id="materials-toggle" style="
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        cursor: pointer;
                        padding: 1rem;
                        background: ${this.showMaterials ? 'var(--bg-body)' : 'transparent'};
                        border-radius: var(--radius-md);
                        transition: background 0.2s;
                    ">
                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                            <div style="padding: 0.5rem; background: #fff3e0; border-radius: 4px; color: #ef6c00;">
                                ${icons.package}
                            </div>
                            <div>
                                <span style="font-weight: 600; font-size: 0.95rem; display: block;">Material Costs</span>
                                <span style="font-size: 0.8rem; color: var(--text-light);">Unit costs for raw materials</span>
                            </div>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                            style="transform: ${this.showMaterials ? 'rotate(180deg)' : 'rotate(0deg)'}; transition: transform 0.2s; color: var(--text-light);">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </div>

                    ${this.showMaterials ? `
                        <div class="animate-entry" style="padding: 1rem; background: var(--bg-body); border-radius: 0 0 8px 8px; margin-top: -4px;">
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                                <div class="form-group">
                                    <label style="display: block; font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 4px;">Steel (₹/kg)</label>
                                    <input type="number" class="cost-input" data-key="steel_per_kg" value="${costs.steel_per_kg || 65}" style="padding: 0.4rem 0.75rem; font-size: 0.9rem; width: 100%;">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 4px;">Cement (₹/bag)</label>
                                    <input type="number" class="cost-input" data-key="cement_per_bag" value="${costs.cement_per_bag || 350}" style="padding: 0.4rem 0.75rem; font-size: 0.9rem; width: 100%;">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 4px;">Sand (₹/ft³)</label>
                                    <input type="number" class="cost-input" data-key="sand_per_cubic_ft" value="${costs.sand_per_cubic_ft || 50}" style="padding: 0.4rem 0.75rem; font-size: 0.9rem; width: 100%;">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 4px;">Aggregate (₹/ft³)</label>
                                    <input type="number" class="cost-input" data-key="aggregate_per_cubic_ft" value="${costs.aggregate_per_cubic_ft || 45}" style="padding: 0.4rem 0.75rem; font-size: 0.9rem; width: 100%;">
                                </div>
                                <div class="form-group">
                                    <label style="display: block; font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 4px;">Water (₹/L)</label>
                                    <input type="number" step="0.1" class="cost-input" data-key="water_per_liter" value="${costs.water_per_liter || 0.5}" style="padding: 0.4rem 0.75rem; font-size: 0.9rem; width: 100%;">
                                </div>
                            </div>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }
    
    attachEventListeners() {
        // Mode toggle buttons
        const quickBtn = this.container.querySelector('#mode-quick');
        const advancedBtn = this.container.querySelector('#mode-advanced');
        
        if (quickBtn) {
            quickBtn.addEventListener('click', () => this.setMode('quick'));
        }
        if (advancedBtn) {
            advancedBtn.addEventListener('click', () => this.setMode('advanced'));
        }
        
        // Form submission
        const form = this.container.querySelector('#project-form');
        form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Reset button
        const resetBtn = this.container.querySelector('#reset-btn');
        resetBtn.addEventListener('click', () => this.onReset());
        
        // Main input handlers
        const areaInput = this.container.querySelector('#area');
        const floorsSelect = this.container.querySelector('#floors');
        const timelineInput = this.container.querySelector('#timeline');
        
        areaInput.addEventListener('change', (e) => {
            const value = parseFloat(e.target.value) || 0;
            this.formData.area = value;
            this.onChange('area', value);
        });
        
        floorsSelect.addEventListener('change', (e) => {
            const value = parseInt(e.target.value) || 1;
            this.formData.floors = value;
            this.onChange('floors', value);
        });
        
        timelineInput.addEventListener('change', (e) => {
            const value = e.target.value === '' ? '' : parseFloat(e.target.value);
            this.formData.timeline = value;
            this.onChange('timeline', value);
        });
        
        // Advanced config toggles
        const wagesToggle = this.container.querySelector('#wages-toggle');
        if (wagesToggle) {
            wagesToggle.addEventListener('click', () => this.toggleWages());
        }
        
        const materialsToggle = this.container.querySelector('#materials-toggle');
        if (materialsToggle) {
            materialsToggle.addEventListener('click', () => this.toggleMaterials());
        }
        
        // Wage inputs
        const wageInputs = this.container.querySelectorAll('.wage-input');
        wageInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const key = e.target.dataset.key;
                const value = parseFloat(e.target.value) || 0;
                this.handleNestedChange('wages', key, value);
            });
        });
        
        // Cost inputs
        const costInputs = this.container.querySelectorAll('.cost-input');
        costInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const key = e.target.dataset.key;
                const value = parseFloat(e.target.value) || 0;
                this.handleNestedChange('costs', key, value);
            });
        });
    }
    
    setMode(mode) {
        if (this.mode === mode) {
            return;
        }
        this.mode = mode;
        this.rerender();
    }
    
    toggleWages() {
        this.showWages = !this.showWages;
        this.rerender();
    }
    
    toggleMaterials() {
        this.showMaterials = !this.showMaterials;
        this.rerender();
    }
    
    handleNestedChange(category, field, value) {
        const currentValue = this.formData[category] || {};
        this.formData[category] = {
            ...currentValue,
            [field]: value
        };
        this.onChange(category, {
            ...currentValue,
            [field]: value
        });
    }

    rerender() {
        if (!this.container || !this.container.parentNode) {
            return;
        }

        const parent = this.container.parentNode;
        const oldContainer = this.container;
        const newContainer = this.render();
        parent.replaceChild(newContainer, oldContainer);
    }
    
    handleSubmit(e) {
        e.preventDefault();
        if (this.mode === 'quick') {
            if (this.onQuickPredict) {
                this.onQuickPredict();
            } else {
                this.onSubmit();
            }
        } else {
            this.onSubmit();
        }
    }
}

// Add CSS for mode buttons
const style = document.createElement('style');
style.textContent = `
    .mode-btn {
        padding: 0.5rem 1rem;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.85rem;
        font-weight: 600;
        background: transparent;
        color: var(--text-secondary);
        transition: all 0.2s;
        display: flex;
        align-items: center;
        gap: 0.4rem;
    }
    .mode-btn.active {
        background: var(--primary);
        color: white;
    }
    .mode-btn:hover:not(.active) {
        background: rgba(31, 60, 91, 0.1);
    }
`;
document.head.appendChild(style);

export default InputForm;
