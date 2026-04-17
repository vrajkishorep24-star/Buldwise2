/**
 * InputPage component - Vanilla JS version
 * Acts as a container for the InputForm
 */
export class InputPage {
    constructor(props = {}) {
        this.formData = props.formData || {};
        this.onChange = props.onChange || (() => {});
        this.onSubmit = props.onSubmit || (() => {});
        this.onReset = props.onReset || (() => {});
        this.isLoading = props.isLoading || false;
        this.onQuickPredict = props.onQuickPredict || (() => {});
        this.error = props.error || null;
    }
    
    render() {
        const container = document.createElement('div');
        container.id = 'input-page';
        
        // Error message if present
        if (this.error) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.innerHTML = `<strong>Error:</strong> ${this.error}`;
            container.appendChild(errorDiv);
        }
        
        // The InputForm will be rendered separately and appended here
        // by the parent component that manages state
        
        return container;
    }
    
    /**
     * Update the page with new props
     */
    update(props) {
        if (props.error !== undefined) {
            this.error = props.error;
        }
        if (props.isLoading !== undefined) {
            this.isLoading = props.isLoading;
        }
        
        // Re-render if needed
        const container = document.getElementById('input-page');
        if (container) {
            // Clear and re-render error
            const existingError = container.querySelector('.error-message');
            if (existingError) {
                existingError.remove();
            }
            
            if (this.error) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'error-message';
                errorDiv.innerHTML = `<strong>Error:</strong> ${this.error}`;
                container.insertBefore(errorDiv, container.firstChild);
            }
        }
    }
}

export default InputPage;
