// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    console.log('Admin Panel Initialized');
    initializeAdminPanel();
});

function initializeAdminPanel() {
    checkAuthentication();
    setupEventListeners();
    loadDashboardData();
    updateUserInfo();
}

// Check authentication
function checkAuthentication() {
    const savedLogin = localStorage.getItem('adminLogin') || sessionStorage.getItem('adminLogin');
    
    if (!savedLogin) {
        window.location.href = './admin-login.html';
        return;
    }
    
    try {
        const loginData = JSON.parse(savedLogin);
        const currentTime = new Date().getTime();
        const loginTime = loginData.timestamp;
        const hoursSinceLogin = (currentTime - loginTime) / (1000 * 60 * 60);
        
        // Redirect to login if session expired (24 hours)
        if (hoursSinceLogin >= 24) {
            logout();
        }
    } catch (e) {
        console.error('Error checking authentication:', e);
        logout();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Navigation
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.querySelector('a').getAttribute('href').substring(1);
            showSection(target);
            
            // Update active state
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // User dropdown
    const adminUser = document.querySelector('.admin-user');
    if (adminUser) {
        adminUser.addEventListener('click', toggleUserDropdown);
    }
    
    // Mobile menu toggle (would be added for responsive design)
    setupMobileMenu();
}

// Show section
function showSection(sectionId) {
    const sections = document.querySelectorAll('.admin-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
}

// Toggle user dropdown
function toggleUserDropdown() {
    // This would show a dropdown menu in a real application
    console.log('User dropdown toggled');
}

// Setup mobile menu
function setupMobileMenu() {
    // This would handle mobile menu toggle in responsive design
    // For now, it's a placeholder for future implementation
}

// Load dashboard data
function loadDashboardData() {
    // In a real application, this would fetch data from an API
    console.log('Loading dashboard data...');
    
    // Simulate loading data
    setTimeout(() => {
        updateStats();
        updateRecentActivity();
    }, 1000);
}

// Update stats
function updateStats() {
    // This would update stats with real data from an API
    console.log('Stats updated');
}

// Update recent activity
function updateRecentActivity() {
    // This would update recent activity with real data from an API
    console.log('Recent activity updated');
}

// Update user info
function updateUserInfo() {
    const savedLogin = localStorage.getItem('adminLogin') || sessionStorage.getItem('adminLogin');
    
    if (savedLogin) {
        try {
            const loginData = JSON.parse(savedLogin);
            const userNameElement = document.getElementById('adminUserName');
            if (userNameElement) {
                userNameElement.textContent = loginData.username;
            }
        } catch (e) {
            console.error('Error updating user info:', e);
        }
    }
}

// Logout function
function logout() {
    // Clear login data
    localStorage.removeItem('adminLogin');
    sessionStorage.removeItem('adminLogin');
    
    // Redirect to login page
    window.location.href = './admin-login.html';
}

// Make functions globally available
window.showSection = showSection;
window.logout = logout;

console.log('Admin Panel JavaScript loaded successfully');