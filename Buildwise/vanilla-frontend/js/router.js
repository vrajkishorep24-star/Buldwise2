/**
 * Simple hash-based router for vanilla JS
 */
class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = null;
        this.beforeEachGuard = null;
        
        // Listen for hash changes
        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
    }
    
    /**
     * Register a route
     * @param {string} path - Route path (e.g., '/', '/app', '/results')
     * @param {Function} handler - Route handler function
     */
    on(path, handler) {
        this.routes[path] = handler;
        return this;
    }
    
    /**
     * Set a guard function to run before each route
     * @param {Function} guard - Guard function receiving (to, from, next)
     */
    beforeEach(guard) {
        this.beforeEachGuard = guard;
        return this;
    }
    
    /**
     * Navigate to a route
     * @param {string} path - Path to navigate to
     */
    navigate(path) {
        window.location.hash = path;
    }
    
    /**
     * Get current route path
     * @returns {string}
     */
    getCurrentPath() {
        return window.location.hash.slice(1) || '/';
    }
    
    /**
     * Handle route change
     */
    handleRoute() {
        const path = this.getCurrentPath();
        const from = this.currentRoute;
        const to = { path };
        
        const next = (newPath) => {
            if (newPath === false) {
                // Navigation cancelled
                return;
            }
            if (typeof newPath === 'string') {
                this.navigate(newPath);
                return;
            }
            
            // Execute route handler
            this.currentRoute = to;
            const handler = this.routes[path] || this.routes['*'];
            if (handler) {
                handler(to, from);
            }
        };
        
        if (this.beforeEachGuard) {
            this.beforeEachGuard(to, from, next);
        } else {
            next();
        }
    }
}

// Export singleton instance
export const router = new Router();
export default router;
