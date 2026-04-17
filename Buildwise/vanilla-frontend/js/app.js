import auth from './auth.js';
import router from './router.js';
import { LoginPage } from './pages/LoginPage.js';
import { SignupPage } from './pages/SignupPage.js';
import { InputPage } from './pages/InputPage.js';
import { ResultsPage } from './pages/ResultsPage.js';
import { Header } from './components/Header.js';
import { InputForm } from './components/InputForm.js';
import { ResultsContainer } from './components/ResultsContainer.js';

// Default wages and costs (same as React version)
const DEFAULT_WAGES = {
    mason: 800,
    helper: 600,
    steel_worker: 900,
    carpenter: 850,
    supervisor: 1200
};

const DEFAULT_COSTS = {
    steel_per_kg: 65,
    cement_per_bag: 350,
    sand_per_cubic_ft: 50,
    aggregate_per_cubic_ft: 45,
    water_per_liter: 0.5
};

/**
 * BuildWise Application - Vanilla JS Version
 * Main application class that manages state and routing
 */
class BuildWiseApp {
    constructor() {
        this.app = document.getElementById('app');
        
        // State management (replacing React useState)
        this.state = {
            formData: {
                area: 1000,
                floors: 3,
                timeline: '',
                wages: { ...DEFAULT_WAGES },
                costs: { ...DEFAULT_COSTS }
            },
            results: null,
            isLoading: false,
            error: null
        };
        
        // Active components for cleanup
        this.activeComponents = [];
        
        // Initialize router
        this.initRouter();
        
        // Start the app
        this.init();
    }
    
    /**
     * Initialize the router with route handlers
     */
    initRouter() {
        // Auth guard - check authentication before allowing access to protected routes
        router.beforeEach((to, from, next) => {
            const publicRoutes = ['/', '/signup'];
            const isPublic = publicRoutes.includes(to.path);
            const state = auth.getState();
            
            if (!isPublic && !state.isAuthenticated) {
                next('/');
            } else if (isPublic && state.isAuthenticated) {
                next('/app');
            } else {
                next();
            }
        });
        
        // Define routes
        router.on('/', () => this.renderLoginPage());
        router.on('/signup', () => this.renderSignupPage());
        router.on('/app', () => this.renderInputPage());
        router.on('/results', () => this.renderResultsPage());
        router.on('*', () => this.renderLoginPage());
        
        // Start routing
        router.handleRoute();
    }
    
    /**
     * Initialize the app
     */
    init() {
        // Clear initial loader
        this.app.innerHTML = '';
        
        // Listen for auth changes
        auth.subscribe((state) => {
            if (!state.isLoading) {
                // Re-route if auth state changes
                router.handleRoute();
            }
        });
    }
    
    /**
     * Clear the app container and cleanup components
     */
    clearApp() {
        // Cleanup active components
        this.activeComponents.forEach(component => {
            if (component && typeof component.destroy === 'function') {
                component.destroy();
            }
        });
        this.activeComponents = [];
        
        // Clear DOM
        this.app.innerHTML = '';
    }
    
    /**
     * Update state and trigger re-render if needed
     */
    setState(newState) {
        this.state = { ...this.state, ...newState };
    }
    
    /**
     * Render the login page
     */
    renderLoginPage() {
        this.clearApp();
        const loginPage = new LoginPage();
        this.app.appendChild(loginPage.render());
    }
    
    /**
     * Render the signup page
     */
    renderSignupPage() {
        this.clearApp();
        const signupPage = new SignupPage();
        this.app.appendChild(signupPage.render());
    }
    
    /**
     * Render the input page with header and form
     */
    renderInputPage() {
        this.clearApp();
        
        // Create layout container
        const layout = document.createElement('div');
        layout.className = 'app-layout';
        
        // Header
        const header = new Header();
        this.activeComponents.push(header);
        layout.appendChild(header.render());
        
        // Main content
        const main = document.createElement('main');
        main.className = 'container';
        
        // Input form
        const inputForm = new InputForm({
            formData: this.state.formData,
            onChange: (field, value) => this.handleInputChange(field, value),
            onSubmit: () => this.calculatePlan(),
            onReset: () => this.handleReset(),
            isLoading: this.state.isLoading,
            onQuickPredict: () => this.quickPredict()
        });
        
        main.appendChild(inputForm.render());
        
        // Error message
        if (this.state.error) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.innerHTML = `<strong>Error:</strong> ${this.state.error}`;
            errorDiv.style.marginTop = '1rem';
            main.appendChild(errorDiv);
        }
        
        layout.appendChild(main);
        
        // Footer
        const footer = document.createElement('footer');
        footer.innerHTML = `&copy; ${new Date().getFullYear()} Construction Planning System. Powered by Pixl Minds`;
        layout.appendChild(footer);
        
        this.app.appendChild(layout);
    }
    
    /**
     * Render the results page
     */
    renderResultsPage() {
        this.clearApp();
        
        // Create layout container
        const layout = document.createElement('div');
        layout.className = 'app-layout';
        
        // Header
        const header = new Header();
        this.activeComponents.push(header);
        layout.appendChild(header.render());
        
        // Main content
        const main = document.createElement('main');
        main.className = 'container';
        
        // Results page
        const resultsPage = new ResultsPage({
            results: this.state.results,
            onNewProject: () => this.handleNewProject()
        });
        
        main.appendChild(resultsPage.render());
        
        // Results container (for tabs)
        if (this.state.results) {
            const resultsContainer = new ResultsContainer({
                results: this.state.results
            });
            const resultsElement = resultsContainer.render();
            
            // Insert after the navigation header in the results page
            const placeholder = main.querySelector('#results-container-placeholder');
            if (placeholder) {
                placeholder.replaceWith(resultsElement);
            } else {
                main.appendChild(resultsElement);
            }
        }
        
        layout.appendChild(main);
        
        // Footer
        const footer = document.createElement('footer');
        footer.innerHTML = `&copy; ${new Date().getFullYear()} Construction Planning System. Powered by Pixl Minds`;
        layout.appendChild(footer);
        
        this.app.appendChild(layout);
    }
    
    /**
     * Handle form input changes
     */
    handleInputChange(field, value) {
        this.setState({
            formData: {
                ...this.state.formData,
                [field]: value
            }
        });
    }
    
    /**
     * Reset form to defaults
     */
    handleReset() {
        this.setState({
            formData: {
                area: 1000,
                floors: 3,
                timeline: '',
                wages: { ...DEFAULT_WAGES },
                costs: { ...DEFAULT_COSTS }
            },
            results: null,
            error: null
        });
        this.renderInputPage();
    }
    
    /**
     * Handle new project button
     */
    handleNewProject() {
        this.handleReset();
        router.navigate('/app');
    }
    
    /**
     * Quick predict with default wages/costs
     */
    async quickPredict() {
        this.setState({ isLoading: true, error: null });
        this.renderInputPage();
        
        try {
            const quickData = {
                area: this.state.formData.area,
                floors: this.state.formData.floors,
                timeline: this.state.formData.timeline || '',
                wages: { ...DEFAULT_WAGES },
                costs: { ...DEFAULT_COSTS }
            };
            
            const response = await fetch('/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quickData)
            });
            
            if (!response.ok) {
                throw new Error(`Prediction failed: ${response.statusText}`);
            }
            
            const data = await response.json();
            this.setState({ results: data, isLoading: false });
            router.navigate('/results');
        } catch (err) {
            console.error(err);
            this.setState({
                error: err.message || 'Failed to generate prediction. Ensure backend is running.',
                isLoading: false
            });
            this.renderInputPage();
        }
    }
    
    /**
     * Full calculation with custom wages/costs
     */
    async calculatePlan() {
        this.setState({ isLoading: true, error: null });
        this.renderInputPage();
        
        try {
            const response = await fetch('/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(this.state.formData)
            });
            
            if (!response.ok) {
                throw new Error(`Calculation failed: ${response.statusText}`);
            }
            
            const data = await response.json();
            this.setState({ results: data, isLoading: false });
            router.navigate('/results');
        } catch (err) {
            console.error(err);
            this.setState({
                error: err.message || 'Failed to generate plan. Ensure backend is running.',
                isLoading: false
            });
            this.renderInputPage();
        }
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.buildWiseApp = new BuildWiseApp();
    } catch (err) {
        console.error('Failed to initialize app:', err);
        document.getElementById('app').innerHTML = `
            <div style="padding: 2rem; text-align: center;">
                <h2>Error loading application</h2>
                <p>${err.message}</p>
                <pre style="text-align: left; background: #f5f5f5; padding: 1rem; margin-top: 1rem;">${err.stack}</pre>
            </div>
        `;
    }
});
