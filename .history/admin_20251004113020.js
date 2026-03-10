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
                    related: 'Related Articles'
                }
            },
            properties: [],
            articles: [],
            mediaLibrary: [],
            settings: {
                siteTitle: 'AyEstate - Find Your Dream Home',
                metaDescription: 'Discover luxury properties and find your dream home with AyEstate Real Estate'
            },
            activityLog: []
        };
    }

    init() {
        this.loadWebsiteData();
        this.setupEventListeners();
        this.updateUserInfo();
        this.updateDashboardStats();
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
            this.updateDashboardStats();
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

        // Image upload
        const uploadInput = document.getElementById('imageUpload');
        const uploadArea = document.getElementById('uploadArea');
        
        if (uploadInput && uploadArea) {
            uploadInput.addEventListener('change', (e) => {
                this.handleImageUpload(e.target.files);
            });
            
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.style.borderColor = this.websiteData.theme.primary;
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

        // Load section-specific data
        this.loadSectionData(sectionName);
    }

    loadSectionData(sectionName) {
        switch(sectionName) {
            case 'properties':
                this.loadProperties();
                break;
            case 'articles':
                this.loadArticles();
                break;
            case 'images':
                this.loadImageGallery();
                break;
            case 'dashboard':
                this.updateDashboardStats();
                break;
        }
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

        // Article Pages
        this.setInputValue('article-readmore', this.websiteData.pages.articles.readMore);
        this.setInputValue('article-share', this.websiteData.pages.articles.share);
        this.setInputValue('article-related', this.websiteData.pages.articles.related);

        // Theme
        this.setInputValue('primaryColor', this.websiteData.theme.primary);
        this.setInputValue('secondaryColor', this.websiteData.theme.secondary);
        this.setInputValue('backgroundColor', this.websiteData.theme.background);
        this.setInputValue('textColor', this.websiteData.theme.text);
        this.setInputValue('cardColor', this.websiteData.theme.card);
        this.setInputValue('buttonTextColor', this.websiteData.theme.buttonText);

        // Settings
        this.setInputValue('siteTitle', this.websiteData.settings.siteTitle);
        this.setInputValue('siteDescription', this.websiteData.settings.metaDescription);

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
            
            // Article Pages
            'article-readmore': 'pages.articles.readMore',
            'article-share': 'pages.articles.share',
            'article-related': 'pages.articles.related',
            
            // Theme
            'primaryColor': 'theme.primary',
            'secondaryColor': 'theme.secondary',
            'backgroundColor': 'theme.background',
            'textColor': 'theme.text',
            'cardColor': 'theme.card',
            'buttonTextColor': 'theme.buttonText',
            
            // Settings
            'siteTitle': 'settings.siteTitle',
            'siteDescription': 'settings.metaDescription'
        };

        if (dataMap[key]) {
            this.setNestedValue(this.websiteData, dataMap[key], value);
            this.saveWebsiteData();
            this.logActivity(`Updated ${key.split('-')[0]} page content`);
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

    // Properties Management
    showPropertyForm(propertyId = null) {
        const property = propertyId ? this.websiteData.properties.find(p => p.id === propertyId) : null;
        const modal = document.getElementById('propertyModal');
        const title = document.getElementById('propertyModalTitle');
        
        if (property) {
            title.textContent = 'Edit Property';
            this.setInputValue('propertyTitle', property.title);
            this.setInputValue('propertyPrice', property.price);
            this.setInputValue('propertyType', property.type);
            this.setInputValue('propertyBedrooms', property.bedrooms);
            this.setInputValue('propertyBathrooms', property.bathrooms);
            this.setInputValue('propertyArea', property.area);
            this.setInputValue('propertyLocation', property.location);
            this.setInputValue('propertyDescription', property.description);
            this.setInputValue('propertyStatus', property.status);
        } else {
            title.textContent = 'Add New Property';
            this.clearPropertyForm();
        }
        
        modal.classList.add('show');
    }

    clearPropertyForm() {
        document.getElementById('propertyTitle').value = '';
        document.getElementById('propertyPrice').value = '';
        document.getElementById('propertyType').value = 'house';
        document.getElementById('propertyBedrooms').value = '';
        document.getElementById('propertyBathrooms').value = '';
        document.getElementById('propertyArea').value = '';
        document.getElementById('propertyLocation').value = '';
        document.getElementById('propertyDescription').value = '';
        document.getElementById('propertyStatus').value = 'sale';
    }

    closePropertyModal() {
        document.getElementById('propertyModal').classList.remove('show');
    }

    saveProperty() {
        const title = document.getElementById('propertyTitle').value;
        const price = document.getElementById('propertyPrice').value;
        const type = document.getElementById('propertyType').value;
        const bedrooms = document.getElementById('propertyBedrooms').value;
        const bathrooms = document.getElementById('propertyBathrooms').value;
        const area = document.getElementById('propertyArea').value;
        const location = document.getElementById('propertyLocation').value;
        const description = document.getElementById('propertyDescription').value;
        const status = document.getElementById('propertyStatus').value;

        if (!title || !price || !location) {
            this.showNotification('Please fill in required fields', 'error');
            return;
        }

        const propertyData = {
            id: Date.now(),
            title,
            price,
            type,
            bedrooms: parseInt(bedrooms) || 0,
            bathrooms: parseInt(bathrooms) || 0,
            area,
            location,
            description,
            status,
            images: ['https://via.placeholder.com/400x300?text=Property+Image'],
            date: new Date().toISOString(),
            featured: false
        };

        if (!this.websiteData.properties) {
            this.websiteData.properties = [];
        }

        this.websiteData.properties.push(propertyData);
        this.saveWebsiteData();
        this.loadProperties();
        this.closePropertyModal();
        this.showNotification('Property added successfully!', 'success');
        this.logActivity(`Added new property: ${title}`);
    }

    loadProperties() {
        const container = document.getElementById('propertiesList');
        if (!container) return;

        if (!this.websiteData.properties || this.websiteData.properties.length === 0) {
            container.innerHTML = '<div class="no-data">No properties added yet. Click "Add New Property" to get started.</div>';
            return;
        }

        container.innerHTML = this.websiteData.properties.map(property => `
            <div class="property-item">
                <div class="property-image">
                    <img src="${property.images[0]}" alt="${property.title}">
                </div>
                <div class="property-details">
                    <h3>${property.title}</h3>
                    <p class="property-location">${property.location}</p>
                    <p class="property-price">${property.price}</p>
                    <div class="property-meta">
                        <span><i class="fas fa-bed"></i> ${property.bedrooms} beds</span>
                        <span><i class="fas fa-bath"></i> ${property.bathrooms} baths</span>
                        <span><i class="fas fa-ruler-combined"></i> ${property.area}</span>
                    </div>
                </div>
                <div class="property-actions">
                    <span class="property-status ${property.status}">${property.status}</span>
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

    editProperty(propertyId) {
        this.showPropertyForm(propertyId);
    }

    deleteProperty(propertyId) {
        if (confirm('Are you sure you want to delete this property?')) {
            const property = this.websiteData.properties.find(p => p.id === propertyId);
            this.websiteData.properties = this.websiteData.properties.filter(p => p.id !== propertyId);
            this.saveWebsiteData();
            this.loadProperties();
            this.showNotification('Property deleted successfully!', 'success');
            this.logActivity(`Deleted property: ${property.title}`);
        }
    }

    // Articles Management
    showArticleForm(articleId = null) {
        const article = articleId ? this.websiteData.articles.find(a => a.id === articleId) : null;
        const modal = document.getElementById('articleModal');
        const title = document.getElementById('articleModalTitle');
        
        if (article) {
            title.textContent = 'Edit Article';
            this.setInputValue('articleTitle', article.title);
            this.setInputValue('articleCategory', article.category);
            this.setInputValue('articleAuthor', article.author);
            this.setInputValue('articleExcerpt', article.excerpt);
            this.setInputValue('articleContent', article.content);
        } else {
            title.textContent = 'Create New Article';
            this.clearArticleForm();
        }
        
        modal.classList.add('show');
    }

    clearArticleForm() {
        document.getElementById('articleTitle').value = '';
        document.getElementById('articleCategory').value = 'market';
        document.getElementById('articleAuthor').value = 'Admin';
        document.getElementById('articleExcerpt').value = '';
        document.getElementById('articleContent').value = '';
    }

    closeArticleModal() {
        document.getElementById('articleModal').classList.remove('show');
    }

    saveArticle() {
        const title = document.getElementById('articleTitle').value;
        const category = document.getElementById('articleCategory').value;
        const author = document.getElementById('articleAuthor').value;
        const excerpt = document.getElementById('articleExcerpt').value;
        const content = document.getElementById('articleContent').value;

        if (!title || !excerpt || !content) {
            this.showNotification('Please fill in required fields', 'error');
            return;
        }

        const articleData = {
            id: Date.now(),
            title,
            category,
            author: author || 'Admin',
            excerpt,
            content,
            image: 'https://via.placeholder.com/400x300?text=Article+Image',
            date: new Date().toISOString(),
            views: Math.floor(Math.random() * 1000),
            featured: false
        };

        if (!this.websiteData.articles) {
            this.websiteData.articles = [];
        }

        this.websiteData.articles.push(articleData);
        this.saveWebsiteData();
        this.loadArticles();
        this.closeArticleModal();
        this.showNotification('Article published successfully!', 'success');
        this.logActivity(`Published new article: ${title}`);
    }

    loadArticles() {
        const container = document.getElementById('articlesList');
        if (!container) return;

        if (!this.websiteData.articles || this.websiteData.articles.length === 0) {
            container.innerHTML = '<div class="no-data">No articles published yet. Click "Create New Article" to get started.</div>';
            return;
        }

        container.innerHTML = this.websiteData.articles.map(article => `
            <div class="article-item">
                <div class="article-image">
                    <img src="${article.image}" alt="${article.title}">
                </div>
                <div class="article-details">
                    <h3>${article.title}</h3>
                    <p class="article-excerpt">${article.excerpt}</p>
                    <div class="article-meta">
                        <span class="article-category ${article.category}">${article.category}</span>
                        <span><i class="far fa-user"></i> ${article.author}</span>
                        <span><i class="far fa-calendar"></i> ${new Date(article.date).toLocaleDateString()}</span>
                        <span><i class="far fa-eye"></i> ${article.views} views</span>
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

    editArticle(articleId) {
        this.showArticleForm(articleId);
    }

    deleteArticle(articleId) {
        if (confirm('Are you sure you want to delete this article?')) {
            const article = this.websiteData.articles.find(a => a.id === articleId);
            this.websiteData.articles = this.websiteData.articles.filter(a => a.id !== articleId);
            this.saveWebsiteData();
            this.loadArticles();
            this.showNotification('Article deleted successfully!', 'success');
            this.logActivity(`Deleted article: ${article.title}`);
        }
    }

    // Image Management
    handleImageUpload(files) {
        if (files.length === 0) return;

        const progressBar = document.getElementById('uploadProgress');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        progressBar.style.display = 'block';

        Array.from(files).forEach((file, index) => {
            if (!file.type.startsWith('image/')) {
                this.showNotification('Please upload only image files', 'error');
                return;
            }

            // Simulate upload progress
            let progress = 0;
            const interval = setInterval(() => {
                progress += 10;
                progressFill.style.width = `${progress}%`;
                progressText.textContent = `${progress}%`;

                if (progress >= 100) {
                    clearInterval(interval);
                    
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const imageData = {
                            id: Date.now() + index,
                            name: file.name,
                            url: e.target.result,
                            size: this.formatFileSize(file.size),
                            type: file.type,
                            uploadDate: new Date().toISOString(),
                            category: 'general'
                        };

                        if (!this.websiteData.mediaLibrary) {
                            this.websiteData.mediaLibrary = [];
                        }

                        this.websiteData.mediaLibrary.push(imageData);
                        this.saveWebsiteData();
                        this.loadImageGallery();

                        if (index === files.length - 1) {
                            setTimeout(() => {
                                progressBar.style.display = 'none';
                                progressFill.style.width = '0%';
                                progressText.textContent = '0%';
                            }, 500);
                            
                            this.showNotification(`${files.length} image(s) uploaded successfully!`, 'success');
                            this.logActivity(`Uploaded ${files.length} image(s)`);
                        }
                    };
                    reader.readAsDataURL(file);
                }
            }, 100);
        });
    }

    loadImageGallery() {
        const container = document.getElementById('galleryGrid');
        if (!container) return;

        if (!this.websiteData.mediaLibrary || this.websiteData.mediaLibrary.length === 0) {
            container.innerHTML = '<div class="no-data">No images uploaded yet. Upload some images to get started.</div>';
            return;
        }

        container.innerHTML = this.websiteData.mediaLibrary.map(image => `
            <div class="image-item" data-category="${image.category}">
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

    deleteImage(imageId) {
        if (confirm('Are you sure you want to delete this image?')) {
            const image = this.websiteData.mediaLibrary.find(img => img.id === imageId);
            this.websiteData.mediaLibrary = this.websiteData.mediaLibrary.filter(img => img.id !== imageId);
            this.saveWebsiteData();
            this.loadImageGallery();
            this.showNotification('Image deleted successfully!', 'success');
            this.logActivity(`Deleted image: ${image.name}`);
        }
    }

    setFeaturedImage(imageId) {
        const image = this.websiteData.mediaLibrary.find(img => img.id === imageId);
        if (image) {
            this.showNotification(`"${image.name}" set as featured image!`, 'success');
            this.logActivity(`Set featured image: ${image.name}`);
        }
    }

    // Dashboard
    updateDashboardStats() {
        const propertiesCount = document.getElementById('propertiesCount');
        const articlesCount = document.getElementById('articlesCount');
        const imagesCount = document.getElementById('imagesCount');
        const activityContainer = document.getElementById('recentActivity');

        if (propertiesCount) {
            propertiesCount.textContent = this.websiteData.properties?.length || 0;
        }
        if (articlesCount) {
            articlesCount.textContent = this.websiteData.articles?.length || 0;
        }
        if (imagesCount) {
            imagesCount.textContent = this.websiteData.mediaLibrary?.length || 0;
        }
        if (activityContainer) {
            this.loadRecentActivity(activityContainer);
        }
    }

    loadRecentActivity(container) {
        const activities = this.websiteData.activityLog || [];
        const recentActivities = activities.slice(-5).reverse();

        if (recentActivities.length === 0) {
            container.innerHTML = '<div class="no-data">No recent activity</div>';
            return;
        }

        container.innerHTML = recentActivities.map(activity => `
            <div class="activity-item">
                <div class="activity-time">${new Date(activity.timestamp).toLocaleTimeString()}</div>
                <div class="activity-content">
                    <i class="fas fa-${this.getActivityIcon(activity.type)} activity-icon"></i>
                    <div class="activity-text">
                        ${activity.message}
                    </div>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(type) {
        const icons = {
            content: 'edit',
            property: 'home',
            article: 'newspaper',
            image: 'image',
            theme: 'palette',
            settings: 'cog'
        };
        return icons[type] || 'info-circle';
    }

    logActivity(message, type = 'content') {
        if (!this.websiteData.activityLog) {
            this.websiteData.activityLog = [];
        }

        this.websiteData.activityLog.push({
            message,
            type,
            timestamp: new Date().toISOString()
        });

        // Keep only last 50 activities
        if (this.websiteData.activityLog.length > 50) {
            this.websiteData.activityLog = this.websiteData.activityLog.slice(-50);
        }

        this.saveWebsiteData();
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
            if (!current[keys[i]]) {
                current[keys[i]] = {};
            }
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
        document.getElementById('settingsModal').classList.add('show');
    }

    closeSettings() {
        document.getElementById('settingsModal').classList.remove('show');
    }

    saveSettings() {
        this.saveWebsiteData();
        this.closeSettings();
        this.showNotification('Settings saved successfully!', 'success');
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            window.location.href = 'login.html';
        }
    }

    // Filter functions
    filterProperties() {
        const search = document.getElementById('propertySearch').value.toLowerCase();
        const filter = document.getElementById('propertyFilter').value;
        
        document.querySelectorAll('.property-item').forEach(item => {
            const title = item.querySelector('h3').textContent.toLowerCase();
            const location = item.querySelector('.property-location').textContent.toLowerCase();
            const status = item.querySelector('.property-status').textContent.toLowerCase();
            
            const matchesSearch = title.includes(search) || location.includes(search);
            const matchesFilter = filter === 'all' || status === filter;
            
            item.style.display = matchesSearch && matchesFilter ? 'flex' : 'none';
        });
    }

    filterArticles() {
        const search = document.getElementById('articleSearch').value.toLowerCase();
        const filter = document.getElementById('articleFilter').value;
        
        document.querySelectorAll('.article-item').forEach(item => {
            const title = item.querySelector('h3').textContent.toLowerCase();
            const excerpt = item.querySelector('.article-excerpt').textContent.toLowerCase();
            const category = item.querySelector('.article-category').textContent.toLowerCase();
            
            const matchesSearch = title.includes(search) || excerpt.includes(search);
            const matchesFilter = filter === 'all' || category === filter;
            
            item.style.display = matchesSearch && matchesFilter ? 'flex' : 'none';
        });
    }

    filterImages() {
        const search = document.getElementById('searchImages').value.toLowerCase();
        const filter = document.getElementById('categoryFilter').value;
        
        document.querySelectorAll('.image-item').forEach(item => {
            const name = item.querySelector('.image-name').textContent.toLowerCase();
            const category = item.getAttribute('data-category');
            
            const matchesSearch = name.includes(search);
            const matchesFilter = filter === 'all' || category === filter;
            
            item.style.display = matchesSearch && matchesFilter ? 'block' : 'none';
        });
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
function closeSettings() { adminPanel?.closeSettings(); }
function saveSettings() { adminPanel?.saveSettings(); }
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

// Properties Management
function showPropertyForm() { adminPanel?.showPropertyForm(); }
function closePropertyModal() { adminPanel?.closePropertyModal(); }
function saveProperty() { adminPanel?.saveProperty(); }
function filterProperties() { adminPanel?.filterProperties(); }

// Articles Management
function showArticleForm() { adminPanel?.showArticleForm(); }
function closeArticleModal() { adminPanel?.closeArticleModal(); }
function saveArticle() { adminPanel?.saveArticle(); }
function filterArticles() { adminPanel?.filterArticles(); }

// Image Management
function filterImages() { adminPanel?.filterImages(); }

console.log('Complete Website CMS Loaded');