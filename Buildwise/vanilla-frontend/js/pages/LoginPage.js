import auth from '../auth.js';
import router from '../router.js';

const GOOGLE_CLIENT_ID = window.BUILDWISE_GOOGLE_CLIENT_ID || '549589911421-h4gblu4ar0rlsdkpkbjt2qu4lbt4khq7.apps.googleusercontent.com';

// SVG Icons as template literals
const icons = {
    building: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20"></path><path d="M5 20V8.6a1 1 0 0 1 .4-.8l6-4.5a1 1 0 0 1 1.2 0l6 4.5a1 1 0 0 1 .4.8V20"></path><path d="M9 20v-6h6v6"></path><path d="M9 11h6"></path></svg>`,
    check: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    email: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>`,
    lock: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
    arrowRight: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`,
    bolt: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`
};

/**
 * LoginPage component - Vanilla JS version
 */
export class LoginPage {
    constructor() {
        this.isLoading = false;
        this.email = '';
        this.password = '';
        this.unsubscribeAuth = null;
    }
    
    /**
     * Render the login page
     * @returns {HTMLElement}
     */
    render() {
        // Check if already authenticated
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
                <!-- Left Panel - Branding -->
                <div class="login-branding">
                    <div class="branding-content">
                        <div class="brand-logo">
                            ${icons.building}
                        </div>
                        <h1 class="brand-name">BuildWise</h1>
                        <p class="brand-tagline">AI-Powered Construction Planning</p>
                        <p class="powered-by">powered by <strong>Pixl Minds</strong></p>
                        
                        <div class="brand-features">
                            <div class="feature-item">
                                ${icons.check}
                                <span>Intelligent Cost Estimation</span>
                            </div>
                            <div class="feature-item">
                                ${icons.check}
                                <span>AI-Generated Blueprints</span>
                            </div>
                            <div class="feature-item">
                                ${icons.check}
                                <span>Risk Assessment & Strategy</span>
                            </div>
                            <div class="feature-item">
                                ${icons.check}
                                <span>Resource & Schedule Planning</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="branding-footer">
                        <p>Trusted by construction professionals worldwide</p>
                    </div>
                </div>

                <!-- Right Panel - Login Form -->
                <div class="login-form-panel">
                    <div class="login-form-container">
                        <div class="login-header">
                            <h2>Welcome Back</h2>
                            <p>Sign in to access your construction projects</p>
                        </div>

                        <form id="login-form" class="login-form">
                            <div class="form-field">
                                <label for="email">Email Address</label>
                                <div class="input-wrapper">
                                    ${icons.email}
                                    <input type="email" id="email" placeholder="you@company.com" autocomplete="email" required>
                                </div>
                            </div>

                            <div class="form-field">
                                <label for="password">Password</label>
                                <div class="input-wrapper">
                                    ${icons.lock}
                                    <input type="password" id="password" placeholder="Enter your password" autocomplete="current-password">
                                </div>
                            </div>

                            <div class="form-options">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="remember-me">
                                    <span>Remember me</span>
                                </label>
                                <a href="#" class="forgot-link" onclick="event.preventDefault()">Forgot password?</a>
                            </div>

                            <button type="submit" class="login-btn primary" id="login-btn">
                                <span>Sign In</span>
                                ${icons.arrowRight}
                            </button>
                        </form>

                        <div class="divider">
                            <span>or continue with</span>
                        </div>

                        <!-- Google OAuth Login -->
                        <div class="social-login-buttons">
                            <div id="google-login-btn" class="google-login-wrapper"></div>
                            <p id="google-login-hint" class="oauth-helper-text"></p>
                        </div>

                        <div class="divider">
                            <span>or</span>
                        </div>

                        <button type="button" class="login-btn demo" id="demo-btn">
                            ${icons.bolt}
                            Continue as Demo User
                        </button>

                        <p class="signup-prompt">
                            Don't have an account? <a href="#/signup">Create Account</a>
                        </p>
                    </div>
                </div>
            </div>
        `;
        
        // Add event listeners
        this.attachEventListeners(container);
        
        // Initialize Google button after render
        setTimeout(() => this.initGoogleButton(container), 100);
        
        // Trigger animation
        setTimeout(() => {
            const loginContainer = container.querySelector('.login-container');
            if (loginContainer) {
                loginContainer.classList.add('login-animated');
            }
        }, 50);
        
        return container;
    }
    
    /**
     * Attach event listeners to the form
     */
    attachEventListeners(container) {
        // Form submission
        const form = container.querySelector('#login-form');
        form.addEventListener('submit', (e) => this.handleLogin(e, container));
        
        // Email input
        const emailInput = container.querySelector('#email');
        emailInput.addEventListener('input', (e) => {
            this.email = e.target.value;
        });
        
        // Password input
        const passwordInput = container.querySelector('#password');
        passwordInput.addEventListener('input', (e) => {
            this.password = e.target.value;
        });
        
        // Demo button
        const demoBtn = container.querySelector('#demo-btn');
        demoBtn.addEventListener('click', () => this.handleDemoLogin(container));
    }
    
    /**
     * Initialize Google Sign-In button
     */
    initGoogleButton(container) {
        const googleBtnContainer = container.querySelector('#google-login-btn');
        const hintEl = container.querySelector('#google-login-hint');
        if (!googleBtnContainer || !window.google) return;

        if (hintEl) {
            hintEl.innerHTML = `If Google sign-in shows <strong>origin_mismatch</strong>, add <strong>${window.location.origin}</strong> to Authorized JavaScript origins in Google Cloud Console.`;
        }
        
        try {
            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: (response) => this.handleGoogleSuccess(response, container),
                auto_select: false,
                cancel_on_tap_outside: true,
                ux_mode: 'popup'
            });
            
            window.google.accounts.id.renderButton(googleBtnContainer, {
                theme: 'outline',
                size: 'large',
                width: '100%',
                text: 'signin_with',
                shape: 'rectangular'
            });
        } catch (e) {
            console.error('Failed to initialize Google button:', e);
            if (hintEl) {
                hintEl.innerHTML = `Google sign-in is unavailable right now. You can continue using Email or Demo login. Current origin: <strong>${window.location.origin}</strong>.`;
            }
        }
    }
    
    /**
     * Handle email login
     */
    handleLogin(e, container) {
        e.preventDefault();
        
        if (!this.email) return;
        
        this.setLoading(container, true);
        
        // Brief delay for UX polish
        setTimeout(() => {
            auth.loginWithEmail(this.email);
            this.setLoading(container, false);
            router.navigate('/app');
        }, 600);
    }
    
    /**
     * Handle Google login success
     */
    handleGoogleSuccess(credentialResponse, container) {
        this.setLoading(container, true);
        
        const result = auth.loginWithGoogle(credentialResponse);
        
        if (result.success) {
            setTimeout(() => {
                this.setLoading(container, false);
                router.navigate('/app');
            }, 400);
        } else {
            this.setLoading(container, false);
            console.error('Google login failed');
        }
    }
    
    /**
     * Handle demo login
     */
    handleDemoLogin(container) {
        this.setLoading(container, true);
        
        setTimeout(() => {
            auth.loginAsDemo();
            this.setLoading(container, false);
            router.navigate('/app');
        }, 400);
    }
    
    /**
     * Set loading state
     */
    setLoading(container, loading) {
        this.isLoading = loading;
        const loginBtn = container.querySelector('#login-btn');
        const demoBtn = container.querySelector('#demo-btn');
        
        if (loginBtn) {
            loginBtn.disabled = loading;
            if (loading) {
                loginBtn.innerHTML = `<span class="spinner"></span> Signing in...`;
            } else {
                loginBtn.innerHTML = `<span>Sign In</span> ${icons.arrowRight}`;
            }
        }
        
        if (demoBtn) {
            demoBtn.disabled = loading;
        }
    }
}

export default LoginPage;
