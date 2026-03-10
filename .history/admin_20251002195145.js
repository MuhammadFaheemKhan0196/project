// Admin Panel JavaScript
class AdminPanel {
    constructor() {
        this.currentSection = 'dashboard';
        this.themeColors = {
            primary: '#B7E08A',
            background: '#F6F8F9',
            text: '#111111',
            textLight: '#7F879E'
        };
        this.uploadedImages = [];
        this.init();
    }

    init() {
        console.log('Admin Panel Initializing...');
        this.setupEventListeners();
        this.loadSavedData();
        this.updateUserInfo();
        console.log('Admin Panel Initialized');
    }

    setupEventListeners() {
        // Menu toggle
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                if (section) {
                    this.showSection(section);
                }
            });
        });

        // Quick actions
        document.querySelectorAll('.action-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const section = card.getAttribute('onclick')?.match(/showSection\('([^']+)'\)/)?.[1];
                if (section) {
                    this.showSection(section);
                }
            });
        });
    }

    toggleSidebar() {
        const sidebar = document.getElementById('adminSidebar');
        const main = document.querySelector('.admin-main');
        
        if (sidebar && main) {
            sidebar.classList.toggle('collapsed');
            main.classList.toggle('expanded');
        }
    }

    showSection(sectionName) {
        console.log(`Attempting to show section: ${sectionName}`);
        
        // Check if section exists
        const targetSection = document.getElementById(sectionName);
        if (!targetSection) {
            console.warn(`Section '${sectionName}' not found`);
            this.showNotification(`The "${sectionName}" section is not available yet`, 'info');
            // Show dashboard as fallback
            this.showSection('dashboard');
            return;
        }

        // Hide all sections
        document.querySelectorAll('.admin-section').forEach(section => {
            if (section) {
                section.classList.remove('active');
            }
        });

        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            if (item) {
                item.classList.remove('active');
            }
        });

        // Show selected section
        targetSection.classList.add('active');

        // Add active class to clicked nav item
        const navItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (navItem) {
            navItem.classList.add('active');
        }

        this.currentSection = sectionName;
        
        console.log(`Section '${sectionName}' shown successfully`);
    }

    updateUserInfo() {
        const userNameElement = document.getElementById('adminUserName');
        if (userNameElement) {
            const savedUser = localStorage.getItem('adminUser') || 'Administrator';
            userNameElement.textContent = savedUser;
        }
    }

    loadSavedData() {
        console.log('Loading saved data...');
        // Load saved content
        const savedContent = localStorage.getItem('websiteContent');
        if (savedContent) {
            try {
                const contentData = JSON.parse(savedContent);
                Object.keys(contentData).forEach(key => {
                    const input = document.querySelector(`[data-key="${key}"]`);
                    if (input) {
                        input.value = contentData[key];
                    }
                });
            } catch (e) {
                console.error('Error loading saved content:', e);
            }
        }

        // Load saved theme
        const savedTheme = localStorage.getItem('websiteTheme');
        if (savedTheme) {
            try {
                const themeData = JSON.parse(savedTheme);
                this.applyTheme(themeData);
            } catch (e) {
                console.error('Error loading saved theme:', e);
            }
        }

        // Load uploaded images
        const savedImages = localStorage.getItem('uploadedImages');
        if (savedImages) {
            try {
                this.uploadedImages = JSON.parse(savedImages);
            } catch (e) {
                console.error('Error loading saved images:', e);
            }
        }
    }

    // Content Management
    autoSaveContent() {
        const contentData = {};
        document.querySelectorAll('.content-input').forEach(input => {
            const key = input.getAttribute('data-key');
            if (key) {
                contentData[key] = input.value;
            }
        });

        try {
            localStorage.setItem('websiteContent', JSON.stringify(contentData));
            this.showNotification('Content auto-saved', 'success');
        } catch (e) {
            console.error('Error saving content:', e);
        }
    }

    saveContent(type) {
        this.autoSaveContent();
        this.showNotification(`${type} content saved successfully!`, 'success');
    }

    // Theme Management
    updateThemePreview() {
        const primaryColor = document.getElementById('primaryColor');
        const backgroundColor = document.getElementById('backgroundColor');
        const textColor = document.getElementById('textColor');
        const textLightColor = document.getElementById('textLightColor');

        if (primaryColor && backgroundColor && textColor && textLightColor) {
            // Update preview
            document.documentElement.style.setProperty('--preview-primary', primaryColor.value);
            document.documentElement.style.setProperty('--preview-bg', backgroundColor.value);
            document.documentElement.style.setProperty('--preview-text', textColor.value);
            document.documentElement.style.setProperty('--preview-text-light', textLightColor.value);

            // Update color values display
            document.querySelectorAll('.color-value').forEach(span => {
                const picker = span.previousElementSibling;
                if (picker && picker.id) {
                    const value = document.getElementById(picker.id)?.value;
                    if (value) {
                        span.textContent = value;
                    }
                }
            });
        }
    }

    saveTheme() {
        const primaryColor = document.getElementById('primaryColor');
        const backgroundColor = document.getElementById('backgroundColor');
        const textColor = document.getElementById('textColor');
        const textLightColor = document.getElementById('textLightColor');

        if (!primaryColor || !backgroundColor || !textColor || !textLightColor) {
            this.showNotification('Theme controls not found', 'error');
            return;
        }

        const themeData = {
            primary: primaryColor.value,
            background: backgroundColor.value,
            text: textColor.value,
            textLight: textLightColor.value
        };

        try {
            localStorage.setItem('websiteTheme', JSON.stringify(themeData));
            this.applyThemeToWebsite(themeData);
            this.showNotification('Theme saved successfully!', 'success');
        } catch (e) {
            console.error('Error saving theme:', e);
        }
    }

    applyTheme(themeData) {
        const primaryColor = document.getElementById('primaryColor');
        const backgroundColor = document.getElementById('backgroundColor');
        const textColor = document.getElementById('textColor');
        const textLightColor = document.getElementById('textLightColor');

        if (primaryColor) primaryColor.value = themeData.primary;
        if (backgroundColor) backgroundColor.value = themeData.background;
        if (textColor) textColor.value = themeData.text;
        if (textLightColor) textLightColor.value = themeData.textLight;
        
        this.updateThemePreview();
    }

    applyThemeToWebsite(themeData) {
        console.log('Applying theme to website:', themeData);
        document.documentElement.style.setProperty('--primary-color', themeData.primary);
        document.documentElement.style.setProperty('--background-light', themeData.background);
        document.documentElement.style.setProperty('--text-dark', themeData.text);
        document.documentElement.style.setProperty('--text-light', themeData.textLight);
        
        this.showNotification('Theme applied to website!', 'success');
    }

    applyPreset(presetName) {
        const presets = {
            green: {
                primary: '#B7E08A',
                background: '#F6F8F9',
                text: '#111111',
                textLight: '#7F879E'
            },
            blue: {
                primary: '#4A90E2',
                background: '#FFFFFF',
                text: '#2C3E50',
                textLight: '#7F8C8D'
            },
            purple: {
                primary: '#9B59B6',
                background: '#F8F9FA',
                text: '#2C3E50',
                textLight: '#7F8C8D'
            }
        };

        if (presets[presetName]) {
            this.applyTheme(presets[presetName]);
            this.showNotification(`${presetName} theme applied!`, 'success');
        }
    }

    resetTheme() {
        const defaultTheme = {
            primary: '#B7E08A',
            background: '#F6F8F9',
            text: '#111111',
            textLight: '#7F879E'
        };
        
        this.applyTheme(defaultTheme);
        this.showNotification('Theme reset to default!', 'success');
    }

    // Utility Functions
    showNotification(message, type = 'info') {
        // Remove existing notifications
        const existingNotifications = document.querySelectorAll('.admin-notification');
        existingNotifications.forEach(notification => {
            notification.remove();
        });

        // Create notification element
        const notification = document.createElement('div');
        notification.className = `admin-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 90px;
            right: 20px;
            background: ${this.getNotificationColor(type)};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        // Add close functionality
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    getNotificationColor(type) {
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            warning: '#f39c12',
            info: '#3498db'
        };
        return colors[type] || '#3498db';
    }

    // Settings Modal
    showSettings() {
        const settingsModal = document.getElementById('settingsModal');
        if (settingsModal) {
            settingsModal.classList.add('show');
        }
    }

    closeSettings() {
        const settingsModal = document.getElementById('settingsModal');
        if (settingsModal) {
            settingsModal.classList.remove('show');
        }
    }

    // Logout
    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('adminLogin');
            sessionStorage.removeItem('adminLogin');
            window.location.href = './admin-login.html';
        }
    }
}

// Initialize Admin Panel when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.adminPanel = new AdminPanel();
    
    // Add CSS animations for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
});

// Global functions for HTML onclick handlers
function showSection(sectionName) {
    if (window.adminPanel) {
        window.adminPanel.showSection(sectionName);
    }
}

function showSettings() {
    if (window.adminPanel) {
        window.adminPanel.showSettings();
    }
}

function closeSettings() {
    if (window.adminPanel) {
        window.adminPanel.closeSettings();
    }
}

function logout() {
    if (window.adminPanel) {
        window.adminPanel.logout();
    }
}

function saveContent(type) {
    if (window.adminPanel) {
        window.adminPanel.saveContent(type);
    }
}

function saveTheme() {
    if (window.adminPanel) {
        window.adminPanel.saveTheme();
    }
}

function resetTheme() {
    if (window.adminPanel) {
        window.adminPanel.resetTheme();
    }
}

function applyPreset(presetName) {
    if (window.adminPanel) {
        window.adminPanel.applyPreset(presetName);
    }
}

console.log('Admin Panel JavaScript loaded successfully');