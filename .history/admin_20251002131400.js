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

        // Navigation - with error handling
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = item.getAttribute('data-section');
                if (section) {
                    this.showSection(section);
                }
            });
        });

        // Theme color pickers
        document.querySelectorAll('.color-picker').forEach(picker => {
            picker.addEventListener('input', (e) => {
                this.updateThemePreview();
            });
        });

        // Image upload
        const uploadInput = document.getElementById('imageUpload');
        const uploadArea = document.getElementById('uploadArea');

        if (uploadInput) {
            uploadInput.addEventListener('change', (e) => {
                this.handleImageUpload(e.target.files);
            });
        }

        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = this.themeColors.primary;
                uploadArea.style.background = 'var(--background-light)';
            });

            uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '';
                uploadArea.style.background = '';
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = '';
                uploadArea.style.background = '';
                this.handleImageUpload(e.dataTransfer.files);
            });
        }

        // Content editor auto-save
        document.querySelectorAll('.content-input').forEach(input => {
            input.addEventListener('blur', () => {
                this.autoSaveContent();
            });
        });

        // Search and filter
        const searchImages = document.getElementById('searchImages');
        if (searchImages) {
            searchImages.addEventListener('input', (e) => {
                this.filterImages(e.target.value);
            });
        }

        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.filterImagesByCategory(e.target.value);
            });
        }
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
            console.warn(`Section '${sectionName}' not found - showing dashboard instead`);
            this.showSection('dashboard');
            this.showNotification(`The "${sectionName}" section is not available yet`, 'info');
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

        // Special initialization for certain sections
        if (sectionName === 'images') {
            this.loadImageGallery();
        }
        
        console.log(`Section '${sectionName}' shown successfully`);
    }

    updateUserInfo() {
        const userNameElement = document.getElementById('adminUserName');
        if (userNameElement) {
            const savedUser = localStorage.getItem('adminUser') || 'Administrator';
            userNameElement.textContent = savedUser;
        }
    }

    // Content Management
    autoSaveContent() {
        const contentData = {};
        document.querySelectorAll('.content-input').forEach(input => {
            const key = input.getAttribute('data-key');
            contentData[key] = input.value;
        });

        localStorage.setItem('websiteContent', JSON.stringify(contentData));
        this.showNotification('Content auto-saved', 'success');
    }

    saveContent(type) {
        const contentData = {};
        document.querySelectorAll('.content-input').forEach(input => {
            const key = input.getAttribute('data-key');
            contentData[key] = input.value;
        });

        localStorage.setItem('websiteContent', JSON.stringify(contentData));
        this.showNotification(`${type} content saved successfully!`, 'success');
    }

    loadSavedData() {
        // Load saved content
        const savedContent = localStorage.getItem('websiteContent');
        if (savedContent) {
            const contentData = JSON.parse(savedContent);
            Object.keys(contentData).forEach(key => {
                const input = document.querySelector(`[data-key="${key}"]`);
                if (input) {
                    input.value = contentData[key];
                }
            });
        }

        // Load saved theme
        const savedTheme = localStorage.getItem('websiteTheme');
        if (savedTheme) {
            const themeData = JSON.parse(savedTheme);
            this.applyTheme(themeData);
        }

        // Load uploaded images
        const savedImages = localStorage.getItem('uploadedImages');
        if (savedImages) {
            this.uploadedImages = JSON.parse(savedImages);
        }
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

        localStorage.setItem('websiteTheme', JSON.stringify(themeData));
        
        // Apply theme to actual website
        this.applyThemeToWebsite(themeData);
        
        this.showNotification('Theme saved successfully!', 'success');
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
        
        // Update CSS variables for the admin panel itself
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

    // Image Management
    handleImageUpload(files) {
        if (files.length === 0) return;

        const progressBar = document.getElementById('uploadProgress');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        if (progressBar) {
            progressBar.style.display = 'block';
        }

        Array.from(files).forEach((file, index) => {
            if (!file.type.startsWith('image/')) {
                this.showNotification('Please upload only image files', 'error');
                return;
            }

            // Simulate upload progress
            let progress = 0;
            const interval = setInterval(() => {
                progress += 10;
                if (progressFill) {
                    progressFill.style.width = `${progress}%`;
                }
                if (progressText) {
                    progressText.textContent = `${progress}%`;
                }

                if (progress >= 100) {
                    clearInterval(interval);
                    
                    // Create image object
                    const imageObj = {
                        id: Date.now() + index,
                        name: file.name,
                        url: URL.createObjectURL(file),
                        size: this.formatFileSize(file.size),
                        category: 'general',
                        uploadDate: new Date().toLocaleDateString(),
                        type: file.type
                    };

                    this.uploadedImages.push(imageObj);
                    this.saveImages();
                    this.loadImageGallery();

                    if (index === files.length - 1) {
                        setTimeout(() => {
                            if (progressBar) {
                                progressBar.style.display = 'none';
                            }
                            if (progressFill) {
                                progressFill.style.width = '0%';
                            }
                            if (progressText) {
                                progressText.textContent = '0%';
                            }
                        }, 500);
                        
                        this.showNotification(`${files.length} image(s) uploaded successfully!`, 'success');
                    }
                }
            }, 100);
        });
    }

    loadImageGallery() {
        const galleryGrid = document.getElementById('galleryGrid');
        const noImages = document.getElementById('noImages');

        if (!galleryGrid) return;

        if (this.uploadedImages.length === 0) {
            if (noImages) {
                noImages.style.display = 'block';
            }
            galleryGrid.innerHTML = '';
            if (noImages) {
                galleryGrid.appendChild(noImages);
            }
            return;
        }

        if (noImages) {
            noImages.style.display = 'none';
        }
        
        galleryGrid.innerHTML = this.uploadedImages.map(image => `
            <div class="image-item" data-category="${image.category}">
                <div class="image-container">
                    <img src="${image.url}" alt="${image.name}" loading="lazy">
                    <div class="image-overlay">
                        <button class="image-action" onclick="adminPanel.deleteImage(${image.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                        <button class="image-action" onclick="adminPanel.editImage(${image.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </div>
                <div class="image-info">
                    <div class="image-name">${image.name}</div>
                    <div class="image-details">
                        <span class="image-size">${image.size}</span>
                        <span class="image-date">${image.uploadDate}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    deleteImage(imageId) {
        if (confirm('Are you sure you want to delete this image?')) {
            this.uploadedImages = this.uploadedImages.filter(img => img.id !== imageId);
            this.saveImages();
            this.loadImageGallery();
            this.showNotification('Image deleted successfully!', 'success');
        }
    }

    editImage(imageId) {
        const image = this.uploadedImages.find(img => img.id === imageId);
        if (image) {
            const newCategory = prompt('Enter new category for this image:', image.category);
            if (newCategory !== null) {
                image.category = newCategory || 'general';
                this.saveImages();
                this.loadImageGallery();
                this.showNotification('Image category updated!', 'success');
            }
        }
    }

    filterImages(searchTerm) {
        const imageItems = document.querySelectorAll('.image-item');
        const lowerSearchTerm = searchTerm.toLowerCase();

        imageItems.forEach(item => {
            const imageName = item.querySelector('.image-name');
            if (imageName) {
                const name = imageName.textContent.toLowerCase();
                if (name.includes(lowerSearchTerm)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            }
        });
    }

    filterImagesByCategory(category) {
        const imageItems = document.querySelectorAll('.image-item');

        imageItems.forEach(item => {
            const imageCategory = item.getAttribute('data-category');
            if (category === 'all' || imageCategory === category) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }

    saveImages() {
        localStorage.setItem('uploadedImages', JSON.stringify(this.uploadedImages));
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
            <button class="notification-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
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

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentElement) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => {
                    if (notification.parentElement) {
                        notification.remove();
                    }
                }, 300);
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
let adminPanel;

document.addEventListener('DOMContentLoaded', function() {
    adminPanel = new AdminPanel();
    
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
        
        @keyframes slideOutRight {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .notification-close {
            background: none;
            border: none;
            color: white;
            cursor: pointer;
            padding: 0.25rem;
            border-radius: 4px;
            transition: background-color 0.3s ease;
        }
        
        .notification-close:hover {
            background: rgba(255, 255, 255, 0.2);
        }
        
        .image-item {
            background: var(--background);
            border-radius: 8px;
            overflow: hidden;
            box-shadow: var(--shadow);
            border: 1px solid var(--border);
            transition: var(--transition);
        }
        
        .image-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.15);
        }
        
        .image-container {
            position: relative;
            aspect-ratio: 1;
            overflow: hidden;
        }
        
        .image-container img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        
        .image-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0,0,0,0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
            opacity: 0;
            transition: var(--transition);
        }
        
        .image-container:hover .image-overlay {
            opacity: 1;
        }
        
        .image-action {
            background: var(--primary-color);
            color: var(--text-dark);
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: var(--transition);
        }
        
        .image-action:hover {
            background: #a0d071;
            transform: scale(1.1);
        }
        
        .image-info {
            padding: 1rem;
        }
        
        .image-name {
            font-weight: 600;
            margin-bottom: 0.5rem;
            color: var(--text-dark);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        
        .image-details {
            display: flex;
            justify-content: space-between;
            font-size: 0.8rem;
            color: var(--text-light);
        }
    `;
    document.head.appendChild(style);
});

// Global functions for HTML onclick handlers
function showSection(sectionName) {
    if (adminPanel) {
        adminPanel.showSection(sectionName);
    }
}

function showSettings() {
    if (adminPanel) {
        adminPanel.showSettings();
    }
}

function closeSettings() {
    if (adminPanel) {
        adminPanel.closeSettings();
    }
}

function logout() {
    if (adminPanel) {
        adminPanel.logout();
    }
}

function saveContent(type) {
    if (adminPanel) {
        adminPanel.saveContent(type);
    }
}

function saveTheme() {
    if (adminPanel) {
        adminPanel.saveTheme();
    }
}

function resetTheme() {
    if (adminPanel) {
        adminPanel.resetTheme();
    }
}

function applyPreset(presetName) {
    if (adminPanel) {
        adminPanel.applyPreset(presetName);
    }
}

console.log('Admin Panel JavaScript loaded successfully');