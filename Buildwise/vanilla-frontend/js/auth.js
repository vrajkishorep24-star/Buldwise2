/**
 * Authentication module - replaces React AuthContext
 * Storage key for persisting auth state
 */
const AUTH_STORAGE_KEY = 'buildwise_auth';

class AuthManager {
    constructor() {
        this.user = null;
        this.isLoading = true;
        this.listeners = [];
        
        // Check for existing auth on init
        this.restoreAuth();
    }
    
    /**
     * Subscribe to auth changes
     * @param {Function} callback 
     * @returns {Function} Unsubscribe function
     */
    subscribe(callback) {
        this.listeners.push(callback);
        // Immediately call with current state
        callback(this.getState());
        
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }
    
    /**
     * Notify all listeners of state change
     */
    notify() {
        const state = this.getState();
        this.listeners.forEach(cb => cb(state));
    }
    
    /**
     * Get current auth state
     */
    getState() {
        return {
            user: this.user,
            isAuthenticated: !!this.user,
            isLoading: this.isLoading
        };
    }
    
    /**
     * Restore auth from localStorage
     */
    restoreAuth() {
        try {
            const stored = localStorage.getItem(AUTH_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.email) {
                    this.user = parsed;
                }
            }
        } catch (e) {
            console.error('Failed to restore auth state:', e);
            localStorage.removeItem(AUTH_STORAGE_KEY);
        } finally {
            this.isLoading = false;
            this.notify();
        }
    }
    
    /**
     * Login with Google credentials
     * @param {Object} credentialResponse - Google credential response
     * @returns {Object} Result object with success flag
     */
    loginWithGoogle(credentialResponse) {
        try {
            // Decode the JWT to get user info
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
            console.error('Failed to process Google login:', e);
            return { success: false, error: 'Failed to process login' };
        }
    }
    
    /**
     * Demo login (no real auth)
     * @returns {Object} Result object with success flag
     */
    loginAsDemo() {
        const demoUser = {
            email: 'demo@buildwise.app',
            name: 'Demo User',
            picture: null,
            isDemo: true,
            loginTime: Date.now()
        };
        
        this.user = demoUser;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
        this.notify();
        
        return { success: true, user: demoUser };
    }
    
    /**
     * Email/password login (simulated)
     * @param {string} email 
     * @returns {Object} Result object with success flag
     */
    loginWithEmail(email) {
        const userData = {
            email: email,
            name: email.split('@')[0],
            picture: null,
            isEmailLogin: true,
            loginTime: Date.now()
        };
        
        this.user = userData;
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
        this.notify();
        
        return { success: true, user: userData };
    }
    
    /**
     * Logout
     */
    logout() {
        this.user = null;
        localStorage.removeItem(AUTH_STORAGE_KEY);
        this.notify();
    }
}

// Export singleton instance
export const auth = new AuthManager();
export default auth;
