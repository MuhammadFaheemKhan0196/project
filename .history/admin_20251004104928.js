// Complete Website CMS - Controls ALL Pages
class AdminPanel {
    constructor() {
        this.currentSection = 'dashboard';
        this.websiteData = this.getDefaultData();
        this.init();
    }

    getDefaultData() {
        return {
            theme: {
                primary: '#B7E08A',
                secondary: '#2D5016',
                background: '#F6F8F9',
                text: '#111111',
                card: '#FFFFFF',
                buttonText: '#111111'
            },
            pages: {
                homepage: {
                    title: 'Discover Your Dream Home',
                    description: 'Find the perfect property that suits your lifestyle',
                    button: 'View Properties',
                    featuredTitle: 'Featured Properties'
                },
                about: {
                    title: 'About AyEstate',
                    description: 'We are a premier real estate agency dedicated to helping you find your perfect home.',
                    mission: 'Our mission is to make property buying and selling seamless and enjoyable.',
                    teamTitle: 'Meet Our Team'
                },
                properties: {
                    title: 'Our Properties',
                    description: 'Browse our collection of premium properties',
                    filterTitle: 'Filter Properties',
                    search: 'Search properties...'
                },
                blog: {
                    title: 'Real Estate Blog',
                    description: 'Latest news and insights from the real estate world',
                    categories: 'Categories',
                    recent: 'Recent Posts'
                },
                contact: {
                    title: 'Contact Us',
                    description: 'Get in touch with our team for any inquiries',
                    email: 'hello@ayestate.com',
                    phone: '+1 (555) 123-4567',
                    address: '123 Real Estate Ave, New York, NY 10001',
                    formTitle: 'Send us a Message'
                },
                articles: {
                    readMore: 'Read More',
                    share: 'Share this article',
                    related: 'Related Articles',
                    author: 'Written by'
                },
                listing: {
                    title: 'Property Listings',
                    description: 'View all available properties in our portfolio',
                    sort: 'Sort by',
                    results: 'properties found'
                }
            }
        };
    }

    init() {
        this.loadWebsiteData();
        this.setupEventListeners();
        this.updateUserInfo();
        console.log('Complete Website CMS Initialized');
    }

    loadWebsiteData() {
        const savedData = localStorage.getItem('ayestateWebsiteData');
        if (savedData) {
            try {
                this.websiteData = JSON.parse(savedData);
                this.populateAllEditors();
                this.applyCurrentTheme();
                this.showNotification('Website data loaded!', 'success');
            } catch (e) {
                console.error('Error loading data:', e);
            }
        } else {
            this.populateAllEditors();
        }
    }

    saveWebsiteData() {
        try {
            localStorage.setItem('ayestateWebsiteData', JSON.stringify(this.websiteData));
            this.applyCurrentTheme();
            this.showNotification('All changes saved to ALL pages!', 'success');
        } catch (e) {
            console.error('Error saving data:', e);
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

        // Auto-save content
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

        // Quick actions
        document.querySelectorAll('.action-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const section = card.getAttribute('onclick')?.match(/showSection\('([^']+)'\)/)?.[1];
                if (section) this.showSection(section);
            });
        });
    }

    showSection(sectionName) {
        const targetSection = document.getElementById(sectionName);
        if (!targetSection) return;

        // Hide all sections
        document.querySelectorAll('.admin-section').forEach(section => {
            section.classList.remove('active');
        });

        // Remove active class from nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });

        // Show selected section
        targetSection.classList.add('active');

        // Activate nav item
        const navItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (navItem) navItem.classList.add('active');

        this.currentSection = sectionName;
    }

    populateAllEditors() {
        // Homepage
        this.setInputValue('home-title', this.websiteData.pages.homepage.title);
        this.setInputValue('home-description', this.websiteData.pages.homepage.description);
        this.setInputValue('home-button', this.websiteData.pages.homepage.button);
        this.setInputValue('home-featured-title', this.websiteData.pages.homepage.featuredTitle);

        // About Page
        this.setInputValue('about-title', this.websiteData.pages.about.title);
        this.setInputValue('about-description', this.websiteData.pages.about.description);
        this.setInputValue('about-mission', this.websiteData.pages.about.mission);
        this.setInputValue('about-team-title', this.websiteData.pages.about.teamTitle);

        // Properties Page
        this.setInputValue('properties-title', this.websiteData.pages.properties.title);
        this.setInputValue('properties-description', this.websiteData.pages.properties.description);
        this.setInputValue('properties-filter-title', this.websiteData.pages.properties.filterTitle);
        this.setInputValue('properties-search', this.websiteData.pages.properties.search);

        // Blog Page
        this.setInputValue('blog-title', this.websiteData.pages.blog.title);
        this.setInputValue('blog-description', this.websiteData.pages.blog.description);
        this.setInputValue('blog-categories', this.websiteData.pages.blog.categories);
        this.setInputValue('blog-recent', this.websiteData.pages.blog.recent);

        // Contact Page
        this.setInputValue('contact-title', this.websiteData.pages.contact.title);
        this.setInputValue('contact-description', this.websiteData.pages.contact.description);
        this.setInputValue('contact-email', this.websiteData.pages.contact.email);
        this.setInputValue('contact-phone', this.websiteData.pages.contact.phone);
        this.setInputValue('contact-address', this.websiteData.pages.contact.address);
        this.setInputValue('contact-form-title', this.websiteData.pages.contact.formTitle);

        // Article Pages
        this.setInputValue('article-readmore', this.websiteData.pages.articles.readMore);
        this.setInputValue('article-share', this.websiteData.pages.articles.share);
        this.setInputValue('article-related', this.websiteData.pages.articles.related);
        this.setInputValue('article-author', this.websiteData.pages.articles.author);

        // Listing Page
        this.setInputValue('listing-title', this.websiteData.pages.listing.title);
        this.setInputValue('listing-description', this.websiteData.pages.listing.description);
        this.setInputValue('listing-sort', this.websiteData.pages.listing.sort);
        this.setInputValue('listing-results', this.websiteData.pages.listing.results);

        // Theme
        this.setInputValue('primaryColor', this.websiteData.theme.primary);
        this.setInputValue('secondaryColor', this.websiteData.theme.secondary);
        this.setInputValue('backgroundColor', this.websiteData.theme.background);
        this.setInputValue('textColor', this.websiteData.theme.text);
        this.setInputValue('cardColor', this.websiteData.theme.card);
        this.setInputValue('buttonTextColor', this.websiteData.theme.buttonText);

        this.updateThemePreview();
    }

    handleContentChange(input) {
        const key = input.id;
        const value = input.value;

        const dataMap = {
            // Homepage
            'home-title': 'pages.homepage.title',
            'home-description': 'pages.homepage.description',
            'home-button': 'pages.homepage.button',
            'home-featured-title': 'pages.homepage.featuredTitle',
            
            // About Page
            'about-title': 'pages.about.title',
            'about-description': 'pages.about.description',
            'about-mission': 'pages.about.mission',
            'about-team-title': 'pages.about.teamTitle',
            
            // Properties Page
            'properties-title': 'pages.properties.title',
            'properties-description': 'pages.properties.description',
            'properties-filter-title': 'pages.properties.filterTitle',
            'properties-search': 'pages.properties.search',
            
            // Blog Page
            'blog-title': 'pages.blog.title',
            'blog-description': 'pages.blog.description',
            'blog-categories': 'pages.blog.categories',
            'blog-recent': 'pages.blog.recent',
            
            // Contact Page
            'contact-title': 'pages.contact.title',
            'contact-description': 'pages.contact.description',
            'contact-email': 'pages.contact.email',
            'contact-phone': 'pages.contact.phone',
            'contact-address': 'pages.contact.address',
            'contact-form-title': 'pages.contact.formTitle',
            
            // Article Pages
            'article-readmore': 'pages.articles.readMore',
            'article-share': 'pages.articles.share',
            'article-related': 'pages.articles.related',
            'article-author': 'pages.articles.author',
            
            // Listing Page
            'listing-title': 'pages.listing.title',
            'listing-description': 'pages.listing.description',
            'listing-sort': 'pages.listing.sort',
            'listing-results': 'pages.listing.results',
            
            // Theme
            'primaryColor': 'theme.primary',
            'secondaryColor': 'theme.secondary',
            'backgroundColor': 'theme.background',
            'textColor': 'theme.text',
            'cardColor': 'theme.card',
            'buttonTextColor': 'theme.buttonText'
        };

        if (dataMap[key]) {
            this.setNestedValue(this.websiteData, dataMap[key], value);
            this.saveWebsiteData();
        }
    }

    updateThemePreview() {
        const theme = this.websiteData.theme;
        
        // Update preview
        document.documentElement.style.setProperty('--preview-primary', theme.primary);
        document.documentElement.style.setProperty('--preview-secondary', theme.secondary);
        document.documentElement.style.setProperty('--preview-bg', theme.background);
        document.documentElement.style.setProperty('--preview-text', theme.text);
        document.documentElement.style.setProperty('--preview-card', theme.card);
        document.documentElement.style.setProperty('--preview-button-text', theme.buttonText);
        document.documentElement.style.setProperty('--preview-text-light', '#7F879E');
        document.documentElement.style.setProperty('--preview-border', '#E4E9EE');

        // Update color values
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
        document.documentElement.style.setProperty('--background-light', theme.background);
        document.documentElement.style.setProperty('--text-dark', theme.text);
        document.documentElement.style.setProperty('--background', theme.card);
    }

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

    showNotification(message, type = 'info') {
        document.querySelectorAll('.admin-notification').forEach(n => n.remove());

        const notification = document.createElement('div');
        notification.className = `admin-notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">&times;</button>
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

        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });

        document.body.appendChild(notification);

        setTimeout(() => {
            if (notification.parentElement) notification.remove();
        }, 5000);
    }

    getNotificationIcon(type) {
        const icons = { success: 'check-circle', error: 'exclamation-circle', info: 'info-circle' };
        return icons[type] || 'info-circle';
    }

    getNotificationColor(type) {
        const colors = { success: '#27ae60', error: '#e74c3c', info: '#3498db' };
        return colors[type] || '#3498db';
    }

    showSettings() {
        alert('Settings modal would open here');
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            window.location.href = 'login.html';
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
    `;
    document.head.appendChild(style);
});

// Global functions
function showSection(section) { adminPanel?.showSection(section); }
function showSettings() { adminPanel?.showSettings(); }
function logout() { adminPanel?.logout(); }
function saveContent(type) { adminPanel?.saveWebsiteData(); }
function saveTheme() { adminPanel?.saveWebsiteData(); }
function resetTheme() { 
    adminPanel.websiteData.theme = adminPanel.getDefaultData().theme;
    adminPanel.saveWebsiteData();
}
function applyPreset(preset) {
    const presets = {
        green: { primary: '#B7E08A', secondary: '#2D5016', background: '#F6F8F9' },
        blue: { primary: '#4A90E2', secondary: '#2C3E50', background: '#FFFFFF' },
        purple: { primary: '#9B59B6', secondary: '#34495E', background: '#F8F9FA' }
    };
    if (presets[preset]) {
        Object.assign(adminPanel.websiteData.theme, presets[preset]);
        adminPanel.saveWebsiteData();
    }
}

console.log('Complete Website CMS Loaded');