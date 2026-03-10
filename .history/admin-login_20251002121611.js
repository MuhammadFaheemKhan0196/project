// Initialize admin login page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin Login Page Initialized');
    initializeAdminLogin();
});

function initializeAdminLogin() {
    setupEventListeners();
    checkRememberedUser();
}

// Setup event listeners
function setupEventListeners() {
    // Form submission
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Toggle password visibility
    const togglePassword = document.getElementById('togglePassword');
    if (togglePassword) {
        togglePassword.addEventListener('click', togglePasswordVisibility);
    }
    
    // Enter key to submit
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            const loginForm = document.getElementById('adminLoginForm');
            if (loginForm) {
                handleLogin(e);
            }
        }
    });
}

// Handle login form submission
function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const username = formData.get('username');
    const password = formData.get('password');
    const rememberMe = formData.get('rememberMe') === 'on';
    
    // Validate credentials
    if (validateCredentials(username, password)) {
        // Show loading state
        const submitBtn = form.querySelector('.login-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
        submitBtn.disabled = true;
        
        // Simulate API call
        setTimeout(() => {
            // Save login state
            saveLoginState(username, rememberMe);
            
            // Redirect to admin panel
            window.location.href = './admin-panel.html';
        }, 1500);
    } else {
        showError('Invalid username or password. Please try again.');
    }
}

// Validate credentials
function validateCredentials(username, password) {
    // Demo credentials - in production, this would validate against a backend
    const validCredentials = [
        { username: 'admin', password: 'admin123' },
        { username: 'manager', password: 'manager123' },
        { username: 'editor', password: 'editor123' }
    ];
    
    return validCredentials.some(cred => 
        cred.username === username && cred.password === password
    );
}

// Toggle password visibility
function togglePasswordVisibility() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = this.querySelector('i');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.className = 'fas fa-eye-slash';
    } else {
        passwordInput.type = 'password';
        toggleIcon.className = 'fas fa-eye';
    }
}

// Save login state
function saveLoginState(username, rememberMe) {
    const loginData = {
        username: username,
        timestamp: new Date().getTime(),
        remember: rememberMe
    };
    
    if (rememberMe) {
        localStorage.setItem('adminLogin', JSON.stringify(loginData));
    } else {
        sessionStorage.setItem('adminLogin', JSON.stringify(loginData));
    }
}

// Check remembered user
function checkRememberedUser() {
    const savedLogin = localStorage.getItem('adminLogin') || sessionStorage.getItem('adminLogin');
    
    if (savedLogin) {
        try {
            const loginData = JSON.parse(savedLogin);
            document.getElementById('username').value = loginData.username;
            document.getElementById('rememberMe').checked = loginData.remember;
        } catch (e) {
            console.error('Error parsing saved login data:', e);
        }
    }
}

// Show error message
function showError(message) {
    // Remove existing error messages
    const existingError = document.querySelector('.login-error');
    if (existingError) {
        existingError.remove();
    }
    
    // Create error element
    const errorElement = document.createElement('div');
    errorElement.className = 'login-error';
    errorElement.innerHTML = `
        <i class="fas fa-exclamation-circle"></i>
        <span>${message}</span>
    `;
    errorElement.style.cssText = `
        background: #f8d7da;
        color: #721c24;
        padding: 1rem;
        border-radius: 8px;
        border: 1px solid #f5c6cb;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 1rem;
        font-size: 0.9rem;
    `;
    
    // Insert before the form
    const form = document.getElementById('adminLoginForm');
    form.parentNode.insertBefore(errorElement, form);
    
    // Remove error after 5 seconds
    setTimeout(() => {
        if (errorElement.parentNode) {
            errorElement.style.opacity = '0';
            errorElement.style.transition = 'opacity 0.5s ease';
            setTimeout(() => {
                if (errorElement.parentNode) {
                    errorElement.parentNode.removeChild(errorElement);
                }
            }, 500);
        }
    }, 5000);
}

// Check if user is already logged in
function checkExistingLogin() {
    const savedLogin = localStorage.getItem('adminLogin') || sessionStorage.getItem('adminLogin');
    
    if (savedLogin) {
        try {
            const loginData = JSON.parse(savedLogin);
            const currentTime = new Date().getTime();
            const loginTime = loginData.timestamp;
            const hoursSinceLogin = (currentTime - loginTime) / (1000 * 60 * 60);
            
            // Auto-login if within 24 hours
            if (hoursSinceLogin < 24) {
                window.location.href = './admin-panel.html';
            }
        } catch (e) {
            console.error('Error checking existing login:', e);
        }
    }
}

// Initialize login check
checkExistingLogin();

console.log('Admin Login JavaScript loaded successfully');