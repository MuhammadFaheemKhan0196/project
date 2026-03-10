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

// Complete Website CMS - Controls ALL Pages
class AdminPanel {
    constructor() {
        this.currentSection = 'dashboard';
        this.websiteData = this.getDefaultData();
        this.init();
    }

    getDefaultData() {
        return {
            // Global Theme - Applies to ALL pages
            theme: {
                primary: '#B7E08A',
                secondary: '#2D5016',
                accent: '#FF6B35',
                background: '#FFFFFF',
                backgroundLight: '#F6F8F9',
                textDark: '#111111',
                textLight: '#7F879E',
                border: '#E4E9EE',
                success: '#27ae60',
                error: '#e74c3c'
            },
            
            // Homepage Content
            homepage: {
                hero: {
                    heading: 'Discover Your Dream Home Today',
                    subheading: 'Find the perfect property that suits your lifestyle',
                    description: 'Our real estate service offers unique selling propositions that set us apart from the competition.',
                    buttonText: 'Explore Properties',
                    backgroundImage: 'hero-bg.jpg'
                },
                featured: {
                    title: 'Featured Properties',
                    subtitle: 'Handpicked selections of premium homes',
                    showCount: 6
                },
                stats: {
                    title: 'Why Choose Us',
                    items: [
                        { number: '2,500+', label: 'Happy Clients' },
                        { number: '1,200+', label: 'Properties Sold' },
                        { number: '50+', label: 'Cities Covered' },
                        { number: '98%', label: 'Success Rate' }
                    ]
                },
                cta: {
                    title: 'Ready to Find Your Dream Home?',
                    description: 'Contact us today and let us help you find the perfect property',
                    buttonText: 'Get Started'
                }
            },

            // About Page Content
            about: {
                title: 'About AyEstate',
                description: 'We are a premier real estate agency dedicated to helping you find your perfect home.',
                mission: {
                    title: 'Our Mission',
                    content: 'To make property buying and selling transparent, efficient, and rewarding for everyone.'
                },
                vision: {
                    title: 'Our Vision',
                    content: 'To be the most trusted real estate partner for families and investors worldwide.'
                },
                team: {
                    title: 'Meet Our Team',
                    members: [
                        {
                            name: 'John Smith',
                            role: 'CEO & Founder',
                            bio: '20+ years of experience in real estate with a passion for helping families find their dream homes.',
                            image: 'team1.jpg'
                        },
                        {
                            name: 'Sarah Johnson',
                            role: 'Senior Property Manager',
                            bio: 'Specialized in luxury properties and commercial real estate investments.',
                            image: 'team2.jpg'
                        }
                    ]
                }
            },

            // Properties Page Content
            properties: {
                title: 'Browse Properties',
                description: 'Find your perfect home from our extensive collection of properties',
                filters: ['All', 'House', 'Apartment', 'Villa', 'Commercial', 'Luxury'],
                sortOptions: ['Newest', 'Price: Low to High', 'Price: High to Low', 'Most Popular']
            },

            // Blog Page Content
            blog: {
                title: 'Real Estate Insights',
                description: 'Latest news, tips, and market trends from our experts',
                categories: ['Market News', 'Home Tips', 'Investment', 'Lifestyle', 'Legal']
            },

            // Contact Page Content
            contact: {
                title: 'Get In Touch',
                description: 'We would love to hear from you. Contact us for any inquiries.',
                info: {
                    address: '123 Real Estate Avenue, New York, NY 10001',
                    phone: '+1 (555) 123-4567',
                    email: 'hello@ayestate.com',
                    hours: 'Mon - Fri: 9am - 6pm'
                },
                form: {
                    title: 'Send us a Message',
                    fields: ['Name', 'Email', 'Phone', 'Message']
                }
            },

            // Global Settings - Applies to ALL pages
            settings: {
                siteTitle: 'AyEstate - Find Your Dream Home',
                metaDescription: 'Discover luxury properties and find your dream home with AyEstate Real Estate',
                logo: 'logo.png',
                favicon: 'favicon.ico',
                social: {
                    facebook: 'https://facebook.com/ayestate',
                    twitter: 'https://twitter.com/ayestate',
                    instagram: 'https://instagram.com/ayestate',
                    linkedin: 'https://linkedin.com/company/ayestate'
                }
            },

            // Dynamic Content - Properties & Articles
            propertiesList: [],
            articlesList: [],
            mediaLibrary: []
        };
    }

    init() {
        this.loadWebsiteData();
        this.setupEventListeners();
        this.updateUserInfo();
        this.applyCurrentTheme();
        console.log('Complete Website CMS Initialized');
    }

    loadWebsiteData() {
        const savedData = localStorage.getItem('ayestateWebsiteData');
        if (savedData) {
            try {
                const parsedData = JSON.parse(savedData);
                this.websiteData = { ...this.getDefaultData(), ...parsedData };
                this.populateAllEditors();
                this.showNotification('Website data loaded successfully!', 'success');
            } catch (e) {
                console.error('Error loading website data:', e);
                this.showNotification('Error loading saved data', 'error');
            }
        } else {
            this.populateAllEditors();
        }
    }

    saveWebsiteData() {
        try {
            localStorage.setItem('ayestateWebsiteData', JSON.stringify(this.websiteData));
            this.applyCurrentTheme();
            this.showNotification('All website changes saved!', 'success');
        } catch (e) {
            console.error('Error saving website data:', e);
            this.showNotification('Error saving data', 'error');
        }
    }

    setupEventListeners() {
        // Menu toggle
        const menuToggle = document.getElementById('menuToggle');
        if (menuToggle) {
            menuToggle.addEventListener('click', () => this.toggleSidebar());
        }

        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Auto-save for all content inputs
        document.addEventListener('input', (e) => {
            if (e.target.classList.contains('content-input')) {
                this.handleContentChange(e.target);
            }
        });

        // Theme color pickers
        document.querySelectorAll('.color-picker').forEach(picker => {
            picker.addEventListener('input', (e) => {
                this.updateThemePreview();
            });
        });

        // Image upload
        const uploadInput = document.getElementById('imageUpload');
        if (uploadInput) {
            uploadInput.addEventListener('change', (e) => {
                this.handleImageUpload(e.target.files);
            });
        }

        // Quick actions
        document.querySelectorAll('.action-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const section = card.getAttribute('data-section');
                if (section) this.showSection(section);
            });
        });
    }

    // Section Management
    showSection(sectionName) {
        console.log(`Showing section: ${sectionName}`);
        
        const targetSection = document.getElementById(sectionName);
        if (!targetSection) {
            console.warn(`Section '${sectionName}' not found`);
            return;
        }

        // Hide all sections
        document.querySelectorAll('.admin-section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active class from all nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        targetSection.classList.add('active');

        // Add active class to clicked nav item
        const navItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (navItem) navItem.classList.add('active');

        this.currentSection = sectionName;

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    loadSectionData(sectionName) {
        switch(sectionName) {
            case 'content-editor':
                this.populateContentEditors();
                break;
            case 'theme':
                this.populateThemeEditors();
                break;
            case 'properties':
                this.loadPropertiesManager();
                break;
            case 'articles':
                this.loadArticlesManager();
                break;
            case 'images':
                this.loadImageGallery();
                break;
        }
    }

    // Content Management for ALL Pages
    populateContentEditors() {
        // Homepage Content
        this.setInputValue('home-hero-heading', this.websiteData.homepage.hero.heading);
        this.setInputValue('home-hero-subheading', this.websiteData.homepage.hero.subheading);
        this.setInputValue('home-hero-description', this.websiteData.homepage.hero.description);
        this.setInputValue('home-hero-button', this.websiteData.homepage.hero.buttonText);
        this.setInputValue('home-featured-title', this.websiteData.homepage.featured.title);
        this.setInputValue('home-featured-subtitle', this.websiteData.homepage.featured.subtitle);

        // About Page Content
        this.setInputValue('about-title', this.websiteData.about.title);
        this.setInputValue('about-description', this.websiteData.about.description);
        this.setInputValue('about-mission-title', this.websiteData.about.mission.title);
        this.setInputValue('about-mission-content', this.websiteData.about.mission.content);
        this.setInputValue('about-vision-title', this.websiteData.about.vision.title);
        this.setInputValue('about-vision-content', this.websiteData.about.vision.content);

        // Properties Page Content
        this.setInputValue('properties-title', this.websiteData.properties.title);
        this.setInputValue('properties-description', this.websiteData.properties.description);

        // Blog Page Content
        this.setInputValue('blog-title', this.websiteData.blog.title);
        this.setInputValue('blog-description', this.websiteData.blog.description);

        // Contact Page Content
        this.setInputValue('contact-title', this.websiteData.contact.title);
        this.setInputValue('contact-description', this.websiteData.contact.description);
        this.setInputValue('contact-address', this.websiteData.contact.info.address);
        this.setInputValue('contact-phone', this.websiteData.contact.info.phone);
        this.setInputValue('contact-email', this.websiteData.contact.info.email);
        this.setInputValue('contact-hours', this.websiteData.contact.info.hours);

        // Global Settings
        this.setInputValue('site-title', this.websiteData.settings.siteTitle);
        this.setInputValue('meta-description', this.websiteData.settings.metaDescription);
    }

    handleContentChange(input) {
        const key = input.id;
        const value = input.value;

        // Update the corresponding data in websiteData
        const dataMap = {
            // Homepage
            'home-hero-heading': 'homepage.hero.heading',
            'home-hero-subheading': 'homepage.hero.subheading',
            'home-hero-description': 'homepage.hero.description',
            'home-hero-button': 'homepage.hero.buttonText',
            'home-featured-title': 'homepage.featured.title',
            'home-featured-subtitle': 'homepage.featured.subtitle',
            
            // About Page
            'about-title': 'about.title',
            'about-description': 'about.description',
            'about-mission-title': 'about.mission.title',
            'about-mission-content': 'about.mission.content',
            'about-vision-title': 'about.vision.title',
            'about-vision-content': 'about.vision.content',
            
            // Properties Page
            'properties-title': 'properties.title',
            'properties-description': 'properties.description',
            
            // Blog Page
            'blog-title': 'blog.title',
            'blog-description': 'blog.description',
            
            // Contact Page
            'contact-title': 'contact.title',
            'contact-description': 'contact.description',
            'contact-address': 'contact.info.address',
            'contact-phone': 'contact.info.phone',
            'contact-email': 'contact.info.email',
            'contact-hours': 'contact.info.hours',
            
            // Global Settings
            'site-title': 'settings.siteTitle',
            'meta-description': 'settings.metaDescription'
        };

        if (dataMap[key]) {
            this.setNestedValue(this.websiteData, dataMap[key], value);
            this.saveWebsiteData();
        }
    }

    // Theme Management - Applies to ALL Pages
    populateThemeEditors() {
        const theme = this.websiteData.theme;
        this.setInputValue('primaryColor', theme.primary);
        this.setInputValue('secondaryColor', theme.secondary);
        this.setInputValue('accentColor', theme.accent);
        this.setInputValue('backgroundColor', theme.background);
        this.setInputValue('backgroundLightColor', theme.backgroundLight);
        this.setInputValue('textDarkColor', theme.textDark);
        this.setInputValue('textLightColor', theme.textLight);
        this.updateThemePreview();
    }

    updateThemePreview() {
        const theme = this.websiteData.theme;
        
        // Update color pickers if they exist
        ['primaryColor', 'secondaryColor', 'accentColor', 'backgroundColor', 'backgroundLightColor', 'textDarkColor', 'textLightColor'].forEach(color => {
            const picker = document.getElementById(color);
            if (picker) {
                theme[color.replace('Color', '')] = picker.value;
            }
        });

        // Update preview
        document.documentElement.style.setProperty('--preview-primary', theme.primary);
        document.documentElement.style.setProperty('--preview-secondary', theme.secondary);
        document.documentElement.style.setProperty('--preview-accent', theme.accent);
        document.documentElement.style.setProperty('--preview-bg', theme.background);
        document.documentElement.style.setProperty('--preview-bg-light', theme.backgroundLight);
        document.documentElement.style.setProperty('--preview-text-dark', theme.textDark);
        document.documentElement.style.setProperty('--preview-text-light', theme.textLight);

        // Update color value displays
        document.querySelectorAll('.color-value').forEach(span => {
            const picker = span.previousElementSibling;
            if (picker && picker.id) {
                span.textContent = picker.value;
            }
        });
    }

    applyCurrentTheme() {
        const theme = this.websiteData.theme;
        document.documentElement.style.setProperty('--primary-color', theme.primary);
        document.documentElement.style.setProperty('--secondary-color', theme.secondary);
        document.documentElement.style.setProperty('--accent-color', theme.accent);
        document.documentElement.style.setProperty('--background', theme.background);
        document.documentElement.style.setProperty('--background-light', theme.backgroundLight);
        document.documentElement.style.setProperty('--text-dark', theme.textDark);
        document.documentElement.style.setProperty('--text-light', theme.textLight);
        document.documentElement.style.setProperty('--border', theme.border);
        document.documentElement.style.setProperty('--success-color', theme.success);
        document.documentElement.style.setProperty('--error-color', theme.error);
    }

    saveTheme() {
        this.saveWebsiteData();
        this.showNotification('Theme saved! Changes apply to ALL pages.', 'success');
    }

    // Properties Management
    loadPropertiesManager() {
        const container = document.getElementById('propertiesList');
        if (!container) return;

        if (this.websiteData.propertiesList.length === 0) {
            container.innerHTML = '<div class="no-data">No properties added yet.</div>';
            return;
        }

        container.innerHTML = this.websiteData.propertiesList.map(property => `
            <div class="property-item">
                <div class="property-image">
                    <img src="${property.images[0] || 'placeholder.jpg'}" alt="${property.title}">
                    <span class="property-status ${property.status}">${property.status}</span>
                </div>
                <div class="property-details">
                    <h3>${property.title}</h3>
                    <p class="property-location">${property.location}</p>
                    <p class="property-price">${property.price}</p>
                    <div class="property-meta">
                        <span><i class="fas fa-bed"></i> ${property.bedrooms} beds</span>
                        <span><i class="fas fa-bath"></i> ${property.bathrooms} baths</span>
                        <span><i class="fas fa-ruler"></i> ${property.area}</span>
                    </div>
                </div>
                <div class="property-actions">
                    <button class="action-btn edit" onclick="adminPanel.editProperty(${property.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="adminPanel.deleteProperty(${property.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Articles Management
    loadArticlesManager() {
        const container = document.getElementById('articlesList');
        if (!container) return;

        if (this.websiteData.articlesList.length === 0) {
            container.innerHTML = '<div class="no-data">No articles published yet.</div>';
            return;
        }

        container.innerHTML = this.websiteData.articlesList.map(article => `
            <div class="article-item">
                <div class="article-image">
                    <img src="${article.image || 'article-placeholder.jpg'}" alt="${article.title}">
                </div>
                <div class="article-details">
                    <h3>${article.title}</h3>
                    <p class="article-excerpt">${article.excerpt}</p>
                    <div class="article-meta">
                        <span class="article-category ${article.category}">${article.category}</span>
                        <span class="article-date">${new Date(article.date).toLocaleDateString()}</span>
                        <span class="article-author">By ${article.author}</span>
                    </div>
                </div>
                <div class="article-actions">
                    <button class="action-btn edit" onclick="adminPanel.editArticle(${article.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="adminPanel.deleteArticle(${article.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    // Image Management
    handleImageUpload(files) {
        if (files.length === 0) return;

        Array.from(files).forEach(file => {
            if (!file.type.startsWith('image/')) {
                this.showNotification('Please upload only image files', 'error');
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = {
                    id: Date.now(),
                    name: file.name,
                    url: e.target.result,
                    size: this.formatFileSize(file.size),
                    type: file.type,
                    uploadDate: new Date().toISOString(),
                    category: 'general'
                };

                this.websiteData.mediaLibrary.push(imageData);
                this.saveWebsiteData();
                this.loadImageGallery();
                this.showNotification(`"${file.name}" uploaded successfully!`, 'success');
            };
            reader.readAsDataURL(file);
        });
    }

    loadImageGallery() {
        const container = document.getElementById('galleryGrid');
        if (!container) return;

        if (this.websiteData.mediaLibrary.length === 0) {
            container.innerHTML = '<div class="no-data">No images uploaded yet.</div>';
            return;
        }

        container.innerHTML = this.websiteData.mediaLibrary.map(image => `
            <div class="image-item">
                <div class="image-container">
                    <img src="${image.url}" alt="${image.name}" loading="lazy">
                    <div class="image-overlay">
                        <button class="image-action" onclick="adminPanel.deleteImage(${image.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                        <button class="image-action" onclick="adminPanel.setFeaturedImage(${image.id})">
                            <i class="fas fa-star"></i>
                        </button>
                    </div>
                </div>
                <div class="image-info">
                    <div class="image-name">${image.name}</div>
                    <div class="image-details">
                        <span class="image-size">${image.size}</span>
                        <span class="image-date">${new Date(image.uploadDate).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Utility Methods
    setInputValue(id, value) {
        const element = document.getElementById(id);
        if (element) element.value = value;
    }

    setNestedValue(obj, path, value) {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
    }

    toggleSidebar() {
        const sidebar = document.getElementById('adminSidebar');
        const main = document.querySelector('.admin-main');
        if (sidebar && main) {
            sidebar.classList.toggle('collapsed');
            main.classList.toggle('expanded');
        }
    }

    updateUserInfo() {
        const userNameElement = document.getElementById('adminUserName');
        if (userNameElement) {
            userNameElement.textContent = 'Administrator';
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showNotification(message, type = 'info') {
        // Remove existing notifications
        document.querySelectorAll('.admin-notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `admin-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
        `;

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

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) notification.remove();
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = { success: 'check-circle', error: 'exclamation-circle', warning: 'exclamation-triangle', info: 'info-circle' };
        return icons[type] || 'info-circle';
    }

    getNotificationColor(type) {
        const colors = { success: '#27ae60', error: '#e74c3c', warning: '#f39c12', info: '#3498db' };
        return colors[type] || '#3498db';
    }

    showSettings() {
        document.getElementById('settingsModal').classList.add('show');
    }

    closeSettings() {
        document.getElementById('settingsModal').classList.remove('show');
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            window.location.href = 'login.html';
        }
    }

    // Export website data (for use in actual website pages)
    exportWebsiteData() {
        return JSON.stringify(this.websiteData, null, 2);
    }

    // Import website data
    importWebsiteData(jsonData) {
        try {
            const importedData = JSON.parse(jsonData);
            this.websiteData = { ...this.getDefaultData(), ...importedData };
            this.saveWebsiteData();
            this.populateAllEditors();
            this.showNotification('Website data imported successfully!', 'success');
        } catch (e) {
            this.showNotification('Error importing data', 'error');
        }
    }
}

// Initialize CMS
let adminPanel;

document.addEventListener('DOMContentLoaded', function() {
    adminPanel = new AdminPanel();
    
    // Add notification animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
});

// Global functions
function showSection(section) { adminPanel?.showSection(section); }
function showSettings() { adminPanel?.showSettings(); }
function closeSettings() { adminPanel?.closeSettings(); }
function logout() { adminPanel?.logout(); }
function saveContent(type) { adminPanel?.saveWebsiteData(); }
function saveTheme() { adminPanel?.saveTheme(); }
function resetTheme() { 
    adminPanel.websiteData.theme = adminPanel.getDefaultData().theme;
    adminPanel.saveTheme();
}
function applyPreset(preset) {
    const presets = {
        green: { primary: '#B7E08A', secondary: '#2D5016', accent: '#FF6B35' },
        blue: { primary: '#4A90E2', secondary: '#2C3E50', accent: '#E74C3C' },
        purple: { primary: '#9B59B6', secondary: '#34495E', accent: '#E67E22' }
    };
    if (presets[preset]) {
        Object.assign(adminPanel.websiteData.theme, presets[preset]);
        adminPanel.saveTheme();
    }
}

console.log('Complete Website CMS Loaded');

console.log('Admin Panel JavaScript loaded successfully');