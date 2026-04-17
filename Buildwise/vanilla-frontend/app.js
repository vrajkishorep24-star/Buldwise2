/**
 * BuildWise Application - Vanilla JS Version (Bundled)
 * All modules combined into single file for compatibility
 */

// ===== ROUTER =====
class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = null;
        this.beforeEachGuard = null;
        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
    }
    
    on(path, handler) {
        this.routes[path] = handler;
        return this;
    }
    
    beforeEach(guard) {
        this.beforeEachGuard = guard;
        return this;
    }
    
    navigate(path) {
        window.location.hash = path;
    }
    
    getCurrentPath() {
        return window.location.hash.slice(1) || '/';
    }
    
    handleRoute() {
        const path = this.getCurrentPath();
        const from = this.currentRoute;
        const to = { path };
        
        const next = (newPath) => {
            if (newPath === false) return;
            if (typeof newPath === 'string') {
                this.navigate(newPath);
                return;
            }
            this.currentRoute = to;
            const handler = this.routes[path] || this.routes['*'];
            if (handler) handler(to, from);
        };
        
        if (this.beforeEachGuard) {
            this.beforeEachGuard(to, from, next);
        } else {
            next();
        }
    }
}

// ===== AUTH =====
const AUTH_STORAGE_KEY = 'buildwise_auth';

class AuthManager {
    constructor() {
        this.user = null;
        this.isLoading = true;
        this.listeners = [];
        this.restoreAuth();
    }
    
    subscribe(callback) {
        this.listeners.push(callback);
        callback(this.getState());
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }
    
    notify() {
        const state = this.getState();
        this.listeners.forEach(cb => cb(state));
    }
    
    getState() {
        return {
            user: this.user,
            isAuthenticated: !!this.user,
            isLoading: this.isLoading
        };
    }
    
    restoreAuth() {
        try {
            const stored = localStorage.getItem(AUTH_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.email) this.user = parsed;
            }
        } catch (e) {
            localStorage.removeItem(AUTH_STORAGE_KEY);
        } finally {
            this.isLoading = false;
            this.notify();
        }
    }
    
    loginWithGoogle(credentialResponse) {
        try {
            const payload = JSON.parse(atob(credentialResponse.credential.split('.')[1]));
            const userData = {
                email: payload.email,
                name: payload.name,
                picture: payload.picture,
                googleId: payload.sub,
                loginTime: Date.now()
            };
            this.user = userData;
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
            this.notify();
            return { success: true, user: userData };
        } catch (e) {
            return { success: false, error: 'Failed to process login' };
        }
    }
    
    loginAsDemo() {
        const demoUser = {
            email: 'demo@buildwise.app',
            name: 'Demo User',
            isDemo: true,
            loginTime: Date.now()
        };
        this.user = demoUser;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
        this.notify();
        return { success: true, user: demoUser };
    }
    
    loginWithEmail(email) {
        const userData = {
            email: email,
            name: email.split('@')[0],
            isEmailLogin: true,
            loginTime: Date.now()
        };
        this.user = userData;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
        this.notify();
        return { success: true, user: userData };
    }
    
    logout() {
        this.user = null;
        localStorage.removeItem(AUTH_STORAGE_KEY);
        this.notify();
    }
}

const auth = new AuthManager();
const router = new Router();

// ===== SVG ICONS =====
const icons = {
    building: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 20h20"/><path d="M5 20V8.6a1 1 0 0 1 .4-.8l6-4.5a1 1 0 0 1 1.2 0l6 4.5a1 1 0 0 1 .4.8V20"/><path d="M9 20v-6h6v6"/><path d="M9 11h6"/></svg>`,
    check: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
    email: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    lock: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
    arrowRight: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`,
    bolt: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    user: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
    help: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    logout: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    logo: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 21h18"/><path d="M5 21V7"/><path d="M19 21V7"/><path d="M9 21V11"/><path d="M15 21V11"/><path d="M9 7h6"/><path d="M4 7l1.293-1.293a1 1 0 0 1 1.414 0L8 7"/><path d="M16 7l1.293-1.293a1 1 0 0 1 1.414 0L20 7"/><path d="M12 7V3"/></svg>`,
    wrench: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    settings: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82V9a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    area: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><path d="M18.7 8l-5.1 5.2a2.828 2.828 0 1 0 4.242 4.242L18.7 16.7"/></svg>`,
    floors: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>`,
    chevronDown: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>`,
    clock: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    dollar: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    package: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    back: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`,
    plus: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    close: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    clockLarge: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>`,
    chart: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    worker: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/></svg>`,
    material: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>`
};

// ===== DEFAULT VALUES =====
const DEFAULT_WAGES = { mason: 800, helper: 600, steel_worker: 900, carpenter: 850, supervisor: 1200 };
const DEFAULT_COSTS = { steel_per_kg: 65, cement_per_bag: 350, sand_per_cubic_ft: 50, aggregate_per_cubic_ft: 45, water_per_liter: 0.5 };

// ===== PAGE COMPONENTS =====

class LoginPage {
    constructor() {
        this.isLoading = false;
        this.email = '';
        this.password = '';
    }
    
    render() {
        const state = auth.getState();
        if (state.isAuthenticated) {
            router.navigate('/app');
            return document.createElement('div');
        }
        
        const container = document.createElement('div');
        container.className = 'login-page';
        container.innerHTML = `
            <div class="login-bg-pattern"></div>
            <div class="login-container">
                <div class="login-branding">
                    <div class="branding-content">
                        <div class="brand-logo">${icons.building}</div>
                        <h1 class="brand-name">BuildWise</h1>
                        <p class="brand-tagline">AI-Powered Construction Planning</p>
                        <p class="powered-by">powered by <strong>Pixl Minds</strong></p>
                        <div class="brand-features">
                            <div class="feature-item">${icons.check}<span>Intelligent Cost Estimation</span></div>
                            <div class="feature-item">${icons.check}<span>AI-Generated Blueprints</span></div>
                            <div class="feature-item">${icons.check}<span>Risk Assessment & Strategy</span></div>
                            <div class="feature-item">${icons.check}<span>Resource & Schedule Planning</span></div>
                        </div>
                    </div>
                    <div class="branding-footer"><p>Trusted by construction professionals worldwide</p></div>
                </div>
                <div class="login-form-panel">
                    <div class="login-form-container">
                        <div class="login-header"><h2>Welcome Back</h2><p>Sign in to access your construction projects</p></div>
                        <form id="login-form" class="login-form">
                            <div class="form-field">
                                <label for="email">Email Address</label>
                                <div class="input-wrapper">${icons.email}<input type="email" id="email" placeholder="you@company.com" autocomplete="email" required></div>
                            </div>
                            <div class="form-field">
                                <label for="password">Password</label>
                                <div class="input-wrapper">${icons.lock}<input type="password" id="password" placeholder="Enter your password" autocomplete="current-password"></div>
                            </div>
                            <div class="form-options">
                                <label class="checkbox-label"><input type="checkbox" id="remember-me"><span>Remember me</span></label>
                                <a href="#" class="forgot-link" onclick="event.preventDefault()">Forgot password?</a>
                            </div>
                            <button type="submit" class="login-btn primary" id="login-btn"><span>Sign In</span>${icons.arrowRight}</button>
                        </form>
                        <div class="divider"><span>or continue with</span></div>
                        <div class="social-login-buttons"><div id="google-login-btn" class="google-login-wrapper"></div></div>
                        <div class="divider"><span>or</span></div>
                        <button type="button" class="login-btn demo" id="demo-btn">${icons.bolt}Continue as Demo User</button>
                        <p class="signup-prompt">Don't have an account? <a href="#/signup">Create Account</a></p>
                    </div>
                </div>
            </div>
        `;
        
        this.attachListeners(container);
        setTimeout(() => this.initGoogle(container), 100);
        setTimeout(() => container.querySelector('.login-container').classList.add('login-animated'), 50);
        return container;
    }
    
    attachListeners(container) {
        const form = container.querySelector('#login-form');
        const emailInput = container.querySelector('#email');
        const demoBtn = container.querySelector('#demo-btn');
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!this.email) return;
            this.setLoading(container, true);
            setTimeout(() => {
                auth.loginWithEmail(this.email);
                this.setLoading(container, false);
                router.navigate('/app');
            }, 600);
        });
        
        emailInput.addEventListener('input', (e) => this.email = e.target.value);
        
        demoBtn.addEventListener('click', () => {
            this.setLoading(container, true);
            setTimeout(() => {
                auth.loginAsDemo();
                this.setLoading(container, false);
                router.navigate('/app');
            }, 400);
        });
    }
    
    initGoogle(container) {
        if (!window.google) return;
        try {
            window.google.accounts.id.initialize({
                client_id: '549589911421-h4gblu4ar0rlsdkpkbjt2qu4lbt4khq7.apps.googleusercontent.com',
                callback: (r) => this.handleGoogle(r, container)
            });
            window.google.accounts.id.renderButton(container.querySelector('#google-login-btn'), {
                theme: 'outline', size: 'large', width: '100%', text: 'signin_with', shape: 'rectangular'
            });
        } catch(e) {}
    }
    
    handleGoogle(response, container) {
        this.setLoading(container, true);
        const result = auth.loginWithGoogle(response);
        if (result.success) {
            setTimeout(() => { this.setLoading(container, false); router.navigate('/app'); }, 400);
        } else {
            this.setLoading(container, false);
        }
    }
    
    setLoading(container, loading) {
        this.isLoading = loading;
        const btn = container.querySelector('#login-btn');
        const demo = container.querySelector('#demo-btn');
        if (btn) {
            btn.disabled = loading;
            btn.innerHTML = loading ? '<span class="spinner"></span> Signing in...' : '<span>Sign In</span>' + icons.arrowRight;
        }
        if (demo) demo.disabled = loading;
    }
}

class SignupPage {
    constructor() { this.isLoading = false; }
    
    render() {
        const state = auth.getState();
        if (state.isAuthenticated) { router.navigate('/app'); return document.createElement('div'); }
        
        const container = document.createElement('div');
        container.className = 'login-page';
        container.innerHTML = `
            <div class="login-bg-pattern"></div>
            <div class="login-container signup-container">
                <div class="login-branding">
                    <div class="branding-content">
                        <div class="brand-logo">${icons.building}</div>
                        <h1 class="brand-name">BuildWise</h1>
                        <p class="brand-tagline">AI-Powered Construction Planning</p>
                        <p class="powered-by">powered by <strong>Pixl Minds</strong></p>
                        <div class="brand-features">
                            <div class="feature-item">${icons.check}<span>Free 14-day trial</span></div>
                            <div class="feature-item">${icons.check}<span>No credit card required</span></div>
                            <div class="feature-item">${icons.check}<span>Unlimited projects</span></div>
                            <div class="feature-item">${icons.check}<span>Priority support</span></div>
                        </div>
                    </div>
                    <div class="branding-footer"><p>Join 10,000+ construction professionals</p></div>
                </div>
                <div class="login-form-panel">
                    <div class="login-form-container signup-form-container">
                        <div class="login-header"><h2>Create Account</h2><p>Start your free trial today</p></div>
                        <div id="google-signup-btn" class="google-oauth-wrapper"></div>
                        <div class="divider"><span>or sign up with email</span></div>
                        <form id="signup-form" class="login-form signup-form">
                            <div class="form-row">
                                <div class="form-field">
                                    <label for="signup-email">Email</label>
                                    <div class="input-wrapper">${icons.email}<input type="email" id="signup-email" placeholder="you@company.com"></div>
                                </div>
                                <div class="form-field">
                                    <label for="signup-password">Password</label>
                                    <div class="input-wrapper">${icons.lock}<input type="password" id="signup-password" placeholder="Min. 8 characters"></div>
                                </div>
                            </div>
                            <div class="terms-checkbox">
                                <label class="checkbox-label"><input type="checkbox" id="agree-terms"><span>I agree to the <a href="#" onclick="event.preventDefault()">Terms</a></span></label>
                            </div>
                            <button type="submit" class="login-btn primary" id="signup-btn"><span>Create Account</span>${icons.arrowRight}</button>
                        </form>
                        <p class="signup-prompt">Already have an account? <a href="#/">Sign In</a></p>
                    </div>
                </div>
            </div>
        `;
        
        container.querySelector('#signup-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.setLoading(container, true);
            setTimeout(() => { this.setLoading(container, false); router.navigate('/app'); }, 800);
        });
        
        setTimeout(() => container.querySelector('.login-container').classList.add('login-animated'), 50);
        return container;
    }
    
    setLoading(container, loading) {
        this.isLoading = loading;
        const btn = container.querySelector('#signup-btn');
        if (btn) {
            btn.disabled = loading;
            btn.innerHTML = loading ? '<span class="spinner"></span> Creating account...' : '<span>Create Account</span>' + icons.arrowRight;
        }
    }
}

// ===== APP CLASS =====
class BuildWiseApp {
    constructor() {
        this.app = document.getElementById('app');
        this.state = {
            formData: { area: 1000, floors: 3, timeline: '', wages: { ...DEFAULT_WAGES }, costs: { ...DEFAULT_COSTS } },
            results: null, isLoading: false, error: null, mode: 'quick', showWages: false, showMaterials: false
        };
        this.activeComponents = [];
        this.initRouter();
        this.init();
    }
    
    initRouter() {
        router.beforeEach((to, from, next) => {
            const publicRoutes = ['/', '/signup'];
            const isPublic = publicRoutes.includes(to.path);
            const state = auth.getState();
            if (!isPublic && !state.isAuthenticated) next('/');
            else if (isPublic && state.isAuthenticated) next('/app');
            else next();
        });
        
        router.on('/', () => this.renderLogin());
        router.on('/signup', () => this.renderSignup());
        router.on('/app', () => this.renderInput());
        router.on('/results', () => this.renderResults());
        router.on('*', () => this.renderLogin());
        router.handleRoute();
    }
    
    init() {
        this.app.innerHTML = '';
        auth.subscribe(() => router.handleRoute());
    }
    
    clearApp() {
        this.activeComponents.forEach(c => c && typeof c.destroy === 'function' && c.destroy());
        this.activeComponents = [];
        this.app.innerHTML = '';
    }
    
    setState(newState) { this.state = { ...this.state, ...newState }; }
    
    renderLogin() { this.clearApp(); this.app.appendChild(new LoginPage().render()); }
    renderSignup() { this.clearApp(); this.app.appendChild(new SignupPage().render()); }
    
    renderInput() {
        this.clearApp();
        const layout = document.createElement('div');
        layout.className = 'app-layout';
        layout.innerHTML = `
            <header class="glass-panel sticky-header">
                <div class="container" style="display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:1rem;">
                        <div style="background:var(--primary);width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:4px;color:var(--accent);">${icons.logo}</div>
                        <div style="display:flex;flex-direction:column;">
                            <h1 style="margin:0;font-size:1.25rem;color:var(--primary-dark);">BUILDWISE</h1>
                            <span style="font-size:0.75rem;color:var(--text-secondary);text-transform:uppercase;letter-spacing:0.15em;">Construction Intelligence</span>
                        </div>
                    </div>
                    <div style="display:flex;gap:1rem;align-items:center;">
                        <button class="btn btn-secondary" style="font-size:0.85rem;padding:0.5rem 1rem;" onclick="alert('Help: Enter project details and click QUICK PREDICT to generate estimates')">${icons.help}Help</button>
                        <button class="btn btn-secondary" style="font-size:0.85rem;padding:0.5rem 1rem;color:#dc3545;border-color:#dc3545;" onclick="auth.logout();router.navigate('/')">${icons.logout}Logout</button>
                    </div>
                </div>
            </header>
            <main class="container" id="main-content"></main>
            <footer>&copy; ${new Date().getFullYear()} Construction Planning System. Powered by Pixl Minds</footer>
        `;
        
        const main = layout.querySelector('#main-content');
        main.innerHTML = this.getInputFormHTML();
        this.attachInputListeners(main);
        
        if (this.state.error) {
            const err = document.createElement('div');
            err.className = 'error-message';
            err.innerHTML = `<strong>Error:</strong> ${this.state.error}`;
            main.insertBefore(err, main.firstChild);
        }
        
        this.app.appendChild(layout);
    }
    
    getInputFormHTML() {
        const wages = this.state.formData.wages;
        const costs = this.state.formData.costs;
        return `
            <div class="industrial-card animate-entry">
                <div style="padding:1.5rem;border-bottom:1px solid var(--border);background:linear-gradient(to right, rgba(31,60,91,0.03), transparent);">
                    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;">
                        <div style="display:flex;align-items:center;gap:0.75rem;">
                            <div style="background:var(--primary-dark);border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;color:white;">${icons.wrench}</div>
                            <h2 style="margin:0;font-size:1.25rem;">Project Architect</h2>
                        </div>
                        <div style="display:flex;background:var(--bg-body);border-radius:8px;padding:4px;gap:4px;">
                            <button type="button" id="mode-quick" style="padding:0.5rem 1rem;border:none;border-radius:6px;font-size:0.85rem;font-weight:600;cursor:pointer;background:${this.state.mode === 'quick' ? 'var(--primary)' : 'transparent'};color:${this.state.mode === 'quick' ? 'white' : 'var(--text-secondary)'};display:flex;align-items:center;gap:0.4rem;">${icons.bolt}Quick Predict</button>
                            <button type="button" id="mode-advanced" style="padding:0.5rem 1rem;border:none;border-radius:6px;font-size:0.85rem;font-weight:600;cursor:pointer;background:${this.state.mode === 'advanced' ? 'var(--primary)' : 'transparent'};color:${this.state.mode === 'advanced' ? 'white' : 'var(--text-secondary)'};display:flex;align-items:center;gap:0.4rem;">${icons.settings}Manual</button>
                        </div>
                    </div>
                    <p style="margin:0.5rem 0 0;font-size:0.9rem;color:var(--text-secondary);padding-left:40px;">
                        ${this.state.mode === 'quick' ? 'Enter basic details for instant AI-powered predictions.' : 'Manually configure labor wages and material costs for precise estimates.'}
                    </p>
                </div>
                <div style="padding:2rem;">
                    ${this.state.mode === 'quick' ? `
                        <div style="background:linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%);border:1px solid #7dd3fc;border-radius:10px;padding:1rem 1.25rem;margin-bottom:1.5rem;display:flex;align-items:center;gap:0.75rem;">
                            <div style="background:#0ea5e9;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">${icons.bolt.replace('stroke="currentColor"', 'stroke="white"')}</div>
                            <div>
                                <div style="font-weight:600;color:#0369a1;font-size:0.95rem;">Quick Predict Mode</div>
                                <div style="font-size:0.85rem;color:#0c4a6e;">Just enter 3 parameters - we'll predict everything else automatically!</div>
                            </div>
                        </div>
                    ` : ''}
                    <form id="project-form">
                        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:2rem;margin-bottom:2.5rem;">
                            <div class="form-group">
                                <label style="font-size:0.85rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);margin-bottom:0.5rem;display:block;">Built-up Area (sq yards) <span style="color:#ef4444;">*</span></label>
                                <div style="position:relative;">
                                    <input type="number" name="area" id="area" value="${this.state.formData.area}" min="100" max="10000" required style="padding-left:2.5rem;font-size:1.1rem;width:100%;">
                                    <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--text-light);">${icons.area}</span>
                                </div>
                            </div>
                            <div class="form-group">
                                <label style="font-size:0.85rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);margin-bottom:0.5rem;display:block;">Number of Floors <span style="color:#ef4444;">*</span></label>
                                <div style="position:relative;">
                                    <select name="floors" id="floors" style="padding-left:2.5rem;font-size:1.1rem;width:100%;cursor:pointer;">
                                        <option value="1" ${this.state.formData.floors === 1 ? 'selected' : ''}>G+0 (Ground Only)</option>
                                        <option value="2" ${this.state.formData.floors === 2 ? 'selected' : ''}>G+1 (Ground + 1)</option>
                                        <option value="3" ${this.state.formData.floors === 3 ? 'selected' : ''}>G+2 (Ground + 2)</option>
                                        <option value="4" ${this.state.formData.floors === 4 ? 'selected' : ''}>G+3 (Ground + 3)</option>
                                        <option value="5" ${this.state.formData.floors === 5 ? 'selected' : ''}>G+4 (Ground + 4)</option>
                                    </select>
                                    <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--text-light);">${icons.floors}</span>
                                </div>
                            </div>
                            <div class="form-group">
                                <label style="font-size:0.85rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-secondary);margin-bottom:0.5rem;display:block;">Timeline Goal (days)</label>
                                <div style="position:relative;">
                                    <input type="number" name="timeline" id="timeline" value="${this.state.formData.timeline || ''}" placeholder="Auto-calculated" min="30" max="365" style="padding-left:2.5rem;font-size:1.1rem;width:100%;">
                                    <span style="position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--text-light);">${icons.clock}</span>
                                </div>
                            </div>
                        </div>
                        
                        ${this.state.mode === 'advanced' ? `
                            <div style="border-top:1px solid var(--border);margin:0 -2rem;padding:0 2rem;"></div>
                            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));gap:2rem;margin-top:2rem;">
                                <div>
                                    <div id="wages-toggle" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;padding:1rem;background:${this.state.showWages ? 'var(--bg-body)' : 'transparent'};border-radius:var(--radius-md);">
                                        <div style="display:flex;align-items:center;gap:0.75rem;">
                                            <div style="padding:0.5rem;background:#e3f2fd;border-radius:4px;color:#1565c0;">${icons.dollar}</div>
                                            <div><span style="font-weight:600;font-size:0.95rem;display:block;">Labor Rates</span><span style="font-size:0.8rem;color:var(--text-light);">Daily wages per worker type</span></div>
                                        </div>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="transform:${this.state.showWages ? 'rotate(180deg)' : 'rotate(0deg)'};transition:transform 0.2s;color:var(--text-light);"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                    </div>
                                    ${this.state.showWages ? `
                                        <div class="animate-entry" style="padding:1rem;background:var(--bg-body);border-radius:0 0 8px 8px;margin-top:-4px;">
                                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                                                ${Object.entries(wages).map(([key, val]) => `
                                                    <div>
                                                        <label style="display:block;font-size:0.75rem;text-transform:capitalize;color:var(--text-secondary);margin-bottom:4px;">${key.replace('_', ' ')}</label>
                                                        <input type="number" class="wage-input" data-key="${key}" value="${val}" style="padding:0.4rem 0.75rem;font-size:0.9rem;width:100%;">
                                                    </div>
                                                `).join('')}
                                            </div>
                                        </div>
                                    ` : ''}
                                </div>
                                <div>
                                    <div id="materials-toggle" style="display:flex;justify-content:space-between;align-items:center;cursor:pointer;padding:1rem;background:${this.state.showMaterials ? 'var(--bg-body)' : 'transparent'};border-radius:var(--radius-md);">
                                        <div style="display:flex;align-items:center;gap:0.75rem;">
                                            <div style="padding:0.5rem;background:#fff3e0;border-radius:4px;color:#ef6c00;">${icons.package}</div>
                                            <div><span style="font-weight:600;font-size:0.95rem;display:block;">Material Costs</span><span style="font-size:0.8rem;color:var(--text-light);">Unit costs for raw materials</span></div>
                                        </div>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="transform:${this.state.showMaterials ? 'rotate(180deg)' : 'rotate(0deg)'};transition:transform 0.2s;color:var(--text-light);"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                    </div>
                                    ${this.state.showMaterials ? `
                                        <div class="animate-entry" style="padding:1rem;background:var(--bg-body);border-radius:0 0 8px 8px;margin-top:-4px;">
                                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;">
                                                <div class="form-group"><label style="display:block;font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">Steel (₹/kg)</label><input type="number" class="cost-input" data-key="steel_per_kg" value="${costs.steel_per_kg}" style="padding:0.4rem 0.75rem;font-size:0.9rem;width:100%;"></div>
                                                <div class="form-group"><label style="display:block;font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">Cement (₹/bag)</label><input type="number" class="cost-input" data-key="cement_per_bag" value="${costs.cement_per_bag}" style="padding:0.4rem 0.75rem;font-size:0.9rem;width:100%;"></div>
                                                <div class="form-group"><label style="display:block;font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">Sand (₹/ft³)</label><input type="number" class="cost-input" data-key="sand_per_cubic_ft" value="${costs.sand_per_cubic_ft}" style="padding:0.4rem 0.75rem;font-size:0.9rem;width:100%;"></div>
                                                <div class="form-group"><label style="display:block;font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">Aggregate (₹/ft³)</label><input type="number" class="cost-input" data-key="aggregate_per_cubic_ft" value="${costs.aggregate_per_cubic_ft}" style="padding:0.4rem 0.75rem;font-size:0.9rem;width:100%;"></div>
                                                <div class="form-group"><label style="display:block;font-size:0.75rem;color:var(--text-secondary);margin-bottom:4px;">Water (₹/L)</label><input type="number" step="0.1" class="cost-input" data-key="water_per_liter" value="${costs.water_per_liter}" style="padding:0.4rem 0.75rem;font-size:0.9rem;width:100%;"></div>
                                            </div>
                                        </div>
                                    ` : ''}
                                </div>
                            </div>
                        ` : ''}
                        
                        <div class="form-actions" style="margin-top:2.5rem;display:flex;gap:1rem;justify-content:flex-end;">
                            <button type="button" class="btn btn-secondary" id="reset-btn">Reset Defaults</button>
                            <button type="submit" class="btn btn-primary" id="submit-btn" style="min-width:220px;justify-content:center;background:linear-gradient(135deg, ${this.state.mode === 'quick' ? '#0ea5e9' : 'var(--secondary)'} 0%, ${this.state.mode === 'quick' ? '#0284c7' : 'var(--secondary)'} 100%);box-shadow:0 4px 14px rgba(14,165,233,0.4);color:${this.state.mode === 'advanced' ? 'var(--text)' : 'white'};">${this.state.isLoading ? '<span class="animate-spin" style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.3);border-top-color:white;border-radius:50%;"></span> Processing...' : (this.state.mode === 'quick' ? icons.bolt + ' QUICK PREDICT' : 'GENERATE BLUEPRINT ' + icons.arrowRight)}</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }
    
    attachInputListeners(container) {
        const form = container.querySelector('#project-form');
        const resetBtn = container.querySelector('#reset-btn');
        const modeQuickBtn = container.querySelector('#mode-quick');
        const modeAdvancedBtn = container.querySelector('#mode-advanced');
        
        // Mode toggle handlers
        if (modeQuickBtn) {
            modeQuickBtn.addEventListener('click', () => {
                this.setState({ mode: 'quick' });
                this.renderInput();
            });
        }
        if (modeAdvancedBtn) {
            modeAdvancedBtn.addEventListener('click', () => {
                this.setState({ mode: 'advanced' });
                this.renderInput();
            });
        }
        
        // Wages toggle
        const wagesToggle = container.querySelector('#wages-toggle');
        if (wagesToggle) {
            wagesToggle.addEventListener('click', () => {
                this.setState({ showWages: !this.state.showWages });
                this.renderInput();
            });
        }
        
        // Materials toggle
        const materialsToggle = container.querySelector('#materials-toggle');
        if (materialsToggle) {
            materialsToggle.addEventListener('click', () => {
                this.setState({ showMaterials: !this.state.showMaterials });
                this.renderInput();
            });
        }
        
        // Wage input handlers
        const wageInputs = container.querySelectorAll('.wage-input');
        wageInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const key = e.target.dataset.key;
                const value = parseFloat(e.target.value) || 0;
                this.setState({
                    formData: {
                        ...this.state.formData,
                        wages: { ...this.state.formData.wages, [key]: value }
                    }
                });
            });
        });
        
        // Cost input handlers
        const costInputs = container.querySelectorAll('.cost-input');
        costInputs.forEach(input => {
            input.addEventListener('change', (e) => {
                const key = e.target.dataset.key;
                const value = parseFloat(e.target.value) || 0;
                this.setState({
                    formData: {
                        ...this.state.formData,
                        costs: { ...this.state.formData.costs, [key]: value }
                    }
                });
            });
        });
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const area = parseFloat(container.querySelector('#area').value) || 0;
            const floors = parseInt(container.querySelector('#floors').value) || 1;
            const timeline = container.querySelector('#timeline').value;
            
            this.setState({
                formData: { ...this.state.formData, area, floors, timeline: timeline ? parseFloat(timeline) : '' },
                isLoading: true, error: null
            });
            this.calculatePlan();
        });
        
        resetBtn.addEventListener('click', () => {
            this.setState({
                formData: { area: 1000, floors: 3, timeline: '', wages: { ...DEFAULT_WAGES }, costs: { ...DEFAULT_COSTS } },
                results: null, error: null, mode: 'quick', showWages: false, showMaterials: false
            });
            this.renderInput();
        });
    }
    
    async calculatePlan() {
        try {
            const quickData = {
                area: this.state.formData.area,
                floors: this.state.formData.floors,
                timeline: this.state.formData.timeline || '',
                wages: this.state.mode === 'quick' ? { ...DEFAULT_WAGES } : this.state.formData.wages,
                costs: this.state.mode === 'quick' ? { ...DEFAULT_COSTS } : this.state.formData.costs
            };
            
            const response = await fetch('http://localhost:5000/calculate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quickData)
            });
            
            if (!response.ok) throw new Error(`Calculation failed: ${response.statusText}`);
            
            const data = await response.json();
            this.setState({ results: data, isLoading: false });
            router.navigate('/results');
        } catch (err) {
            console.error(err);
            this.setState({ error: err.message || 'Failed to generate plan. Ensure backend is running on port 5000.', isLoading: false });
            this.renderInput();
        }
    }
    
    renderResults() {
        this.clearApp();
        if (!this.state.results) { router.navigate('/app'); return; }
        
        const layout = document.createElement('div');
        layout.className = 'app-layout';
        
        const info = this.state.results.project_info || {};
        const costs = this.state.results.costs || {};
        const workers = this.state.results.workers || {};
        const materials = this.state.results.materials || {};
        
        layout.innerHTML = `
            <header class="glass-panel sticky-header">
                <div class="container" style="display:flex;align-items:center;justify-content:space-between;">
                    <div style="display:flex;align-items:center;gap:1rem;">
                        <div style="background:var(--primary);width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:4px;color:var(--accent);">${icons.logo}</div>
                        <div><h1 style="margin:0;font-size:1.25rem;color:var(--primary-dark);">BUILDWISE</h1><span style="font-size:0.75rem;color:var(--text-secondary);">Results</span></div>
                    </div>
                    <div style="display:flex;gap:1rem;align-items:center;">
                        <button class="btn btn-secondary" style="font-size:0.85rem;" onclick="router.navigate('/app')">${icons.back}Back</button>
                        <button class="btn btn-primary" style="font-size:0.85rem;" onclick="window.buildWiseApp.setState({formData:{area:1000,floors:3,timeline:'',wages:{...DEFAULT_WAGES},costs:{...DEFAULT_COSTS}},results:null});router.navigate('/app')">${icons.plus}New Project</button>
                        <button class="btn btn-secondary" style="font-size:0.85rem;color:#dc3545;border-color:#dc3545;" onclick="auth.logout();router.navigate('/')">${icons.logout}Logout</button>
                    </div>
                </div>
            </header>
            <main class="container">
                <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:1.5rem;margin-bottom:2rem;">
                    <div class="industrial-card" style="padding:1.5rem;background:linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);color:white;">
                        <div style="font-size:0.8rem;opacity:0.9;margin-bottom:0.5rem;">TOTAL COST</div>
                        <div style="font-size:1.75rem;font-weight:700;">₹${(costs.total_cost || 0).toLocaleString()}</div>
                    </div>
                    <div class="industrial-card" style="padding:1.5rem;">
                        <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.5rem;">AREA</div>
                        <div style="font-size:1.5rem;font-weight:700;color:var(--primary);">${info.area} sq ft</div>
                    </div>
                    <div class="industrial-card" style="padding:1.5rem;">
                        <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.5rem;">FLOORS</div>
                        <div style="font-size:1.5rem;font-weight:700;color:var(--primary);">${info.floors}</div>
                    </div>
                    <div class="industrial-card" style="padding:1.5rem;">
                        <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:0.5rem;">DURATION</div>
                        <div style="font-size:1.5rem;font-weight:700;color:var(--primary);">${info.timeline} days</div>
                    </div>
                </div>
                
                <h3 style="margin:1.5rem 0 1rem;color:var(--primary-dark);">Workers Required</h3>
                <div class="worker-grid">
                    ${Object.entries(workers).map(([type, data]) => `
                        <div class="worker-card">
                            <div class="worker-icon">${icons.worker}</div>
                            <div class="worker-details">
                                <h3 style="text-transform:capitalize;margin:0;">${type.replace('_', ' ')}</h3>
                                <p class="worker-count">${data.count}</p>
                                <p style="font-size:0.8rem;color:var(--text-secondary);margin:0;">${data.days} days</p>
                                <p style="color:var(--primary);font-weight:500;margin:0;">₹${data.cost.toLocaleString()}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <h3 style="margin:1.5rem 0 1rem;color:var(--primary-dark);">Materials Required</h3>
                <div class="materials-grid">
                    ${Object.entries(materials).map(([type, data]) => `
                        <div class="material-card">
                            <div class="material-icon ${type}">${icons.material}</div>
                            <div class="material-details">
                                <h3 style="text-transform:capitalize;margin:0;">${type.replace('_', ' ')}</h3>
                                <p class="material-quantity">${data.quantity.toLocaleString()}</p>
                                <p style="font-size:0.8rem;color:var(--text-secondary);margin:0;">${data.unit}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </main>
            <footer>&copy; ${new Date().getFullYear()} Construction Planning System. Powered by Pixl Minds</footer>
        `;
        
        this.app.appendChild(layout);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.buildWiseApp = new BuildWiseApp();
    } catch (err) {
        console.error('Failed to initialize app:', err);
        document.getElementById('app').innerHTML = `<div style="padding:2rem;text-align:center;"><h2>Error</h2><p>${err.message}</p></div>`;
    }
});
