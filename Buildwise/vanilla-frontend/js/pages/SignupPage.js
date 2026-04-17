import auth from '../auth.js';
import router from '../router.js';

const GOOGLE_CLIENT_ID = window.BUILDWISE_GOOGLE_CLIENT_ID || '549589911421-h4gblu4ar0rlsdkpkbjt2qu4lbt4khq7.apps.googleusercontent.com';

// SVG Icons
const icons = {
    building: `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20"></path><path d="M5 20V8.6a1 1 0 0 1 .4-.8l6-4.5a1 1 0 0 1 1.2 0l6 4.5a1 1 0 0 1 .4.8V20"></path><path d="M9 20v-6h6v6"></path><path d="M9 11h6"></path></svg>`,
    check: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
    user: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
    email: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>`,
    company: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"></path><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"></path><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"></path><path d="M10 6h4"></path><path d="M10 10h4"></path><path d="M10 14h4"></path><path d="M10 18h4"></path></svg>`,
    lock: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
    shield: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path><path d="m9 12 2 2 4-4"></path></svg>`,
    arrowRight: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`
};

/**
 * SignupPage component - Vanilla JS version
 */
export class SignupPage {
    constructor() {
        this.isLoading = false;
        this.formData = {
            fullName: '',
            email: '',
            company: '',
            password: '',
            confirmPassword: ''
        };
        this.agreeTerms = false;
    }
    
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
            <div class="login-container signup-container">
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
                                <span>Free 14-day trial</span>
                            </div>
                            <div class="feature-item">
                                ${icons.check}
                                <span>No credit card required</span>
                            </div>
                            <div class="feature-item">
                                ${icons.check}
                                <span>Unlimited projects</span>
                            </div>
                            <div class="feature-item">
                                ${icons.check}
                                <span>Priority support</span>
                            </div>
                        </div>

                        <div class="testimonial-card">
                            <p>"BuildWise transformed how we plan construction projects. The AI predictions are remarkably accurate."</p>
                            <div class="testimonial-author">
                                <div class="author-avatar">
                                    ${icons.user}
                                </div>
                                <div>
                                    <strong>Rajesh Kumar</strong>
                                    <span>Project Manager, BuildCorp</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="branding-footer">
                        <p>Join 10,000+ construction professionals</p>
                    </div>
                </div>

                <!-- Right Panel - Signup Form -->
                <div class="login-form-panel">
                    <div class="login-form-container signup-form-container">
                        <div class="login-header">
                            <h2>Create Account</h2>
                            <p>Start your free trial today</p>
                        </div>

                        <!-- Google Sign Up -->
                        <div id="google-signup-btn" class="google-oauth-wrapper"></div>
                        <p id="google-signup-hint" class="oauth-helper-text"></p>

                        <div class="divider">
                            <span>or sign up with email</span>
                        </div>

                        <form id="signup-form" class="login-form signup-form">
                            <div class="form-field">
                                <label for="fullName">Full Name</label>
                                <div class="input-wrapper">
                                    ${icons.user}
                                    <input type="text" id="fullName" name="fullName" placeholder="John Doe" autocomplete="name">
                                </div>
                            </div>

                            <div class="form-field">
                                <label for="signup-email">Work Email</label>
                                <div class="input-wrapper">
                                    ${icons.email}
                                    <input type="email" id="signup-email" name="email" placeholder="you@company.com" autocomplete="email">
                                </div>
                            </div>

                            <div class="form-field">
                                <label for="company">Company Name</label>
                                <div class="input-wrapper">
                                    ${icons.company}
                                    <input type="text" id="company" name="company" placeholder="Your Company Ltd." autocomplete="organization">
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-field">
                                    <label for="signup-password">Password</label>
                                    <div class="input-wrapper">
                                        ${icons.lock}
                                        <input type="password" id="signup-password" name="password" placeholder="Min. 8 characters" autocomplete="new-password">
                                    </div>
                                </div>

                                <div class="form-field">
                                    <label for="confirmPassword">Confirm Password</label>
                                    <div class="input-wrapper">
                                        ${icons.shield}
                                        <input type="password" id="confirmPassword" name="confirmPassword" placeholder="Confirm password" autocomplete="new-password">
                                    </div>
                                </div>
                            </div>

                            <div class="terms-checkbox">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="agree-terms">
                                    <span>
                                        I agree to the <a href="#" onclick="event.preventDefault()">Terms of Service</a> and <a href="#" onclick="event.preventDefault()">Privacy Policy</a>
                                    </span>
                                </label>
                            </div>

                            <button type="submit" class="login-btn primary" id="signup-btn">
                                <span>Create Account</span>
                                ${icons.arrowRight}
                            </button>
                        </form>

                        <p class="signup-prompt">
                            Already have an account? <a href="#/">Sign In</a>
                        </p>
                    </div>
                </div>
            </div>
        `;
        
        this.attachEventListeners(container);
        setTimeout(() => this.initGoogleButton(container), 100);
        
        setTimeout(() => {
            const loginContainer = container.querySelector('.login-container');
            if (loginContainer) {
                loginContainer.classList.add('login-animated');
            }
        }, 50);
        
        return container;
    }
    
    attachEventListeners(container) {
        const form = container.querySelector('#signup-form');
        form.addEventListener('submit', (e) => this.handleSignup(e, container));
        
        // Input handlers
        const inputs = ['fullName', 'signup-email', 'company', 'signup-password', 'confirmPassword'];
        inputs.forEach(id => {
            const input = container.querySelector(`#${id}`);
            if (input) {
                input.addEventListener('input', (e) => {
                    const name = id.replace('signup-', '');
                    this.formData[name] = e.target.value;
                });
            }
        });
        
        const termsCheckbox = container.querySelector('#agree-terms');
        termsCheckbox.addEventListener('change', (e) => {
            this.agreeTerms = e.target.checked;
        });
    }
    
    initGoogleButton(container) {
        const googleBtnContainer = container.querySelector('#google-signup-btn');
        const hintEl = container.querySelector('#google-signup-hint');
        if (!googleBtnContainer || !window.google) return;

        if (hintEl) {
            hintEl.innerHTML = `If Google sign-up shows <strong>origin_mismatch</strong>, add <strong>${window.location.origin}</strong> to Authorized JavaScript origins in Google Cloud Console.`;
        }
        
        try {
            window.google.accounts.id.initialize({
                client_id: GOOGLE_CLIENT_ID,
                callback: (response) => this.handleGoogleSuccess(response, container),
                auto_select: false,
                ux_mode: 'popup'
            });
            
            window.google.accounts.id.renderButton(googleBtnContainer, {
                text: 'signup_with',
                shape: 'rectangular',
                size: 'large',
                width: '100%',
                logo_alignment: 'left'
            });
        } catch (e) {
            console.error('Failed to initialize Google button:', e);
            if (hintEl) {
                hintEl.innerHTML = `Google sign-up is unavailable right now. You can continue with email signup. Current origin: <strong>${window.location.origin}</strong>.`;
            }
        }
    }
    
    handleSignup(e, container) {
        e.preventDefault();
        this.setLoading(container, true);
        
        // Simulate account creation
        setTimeout(() => {
            this.setLoading(container, false);
            router.navigate('/app');
        }, 800);
    }
    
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
        }
    }
    
    setLoading(container, loading) {
        this.isLoading = loading;
        const signupBtn = container.querySelector('#signup-btn');
        
        if (signupBtn) {
            signupBtn.disabled = loading;
            if (loading) {
                signupBtn.innerHTML = `<span class="spinner"></span> Creating account...`;
            } else {
                signupBtn.innerHTML = `<span>Create Account</span> ${icons.arrowRight}`;
            }
        }
    }
}

export default SignupPage;
