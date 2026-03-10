// website-data.js - Loads data from admin to display on main website
class WebsiteData {
    constructor() {
        this.websiteData = this.getDefaultData();
        this.init();
    }

    init() {
        this.loadWebsiteData();
        this.displayDataOnPage();
    }

    getDefaultData() {
        return {
            properties: [],
            articles: [],
            pages: {
                homepage: {
                    title: 'Discover Your Dream Home',
                    description: 'Find the perfect property that suits your lifestyle',
                    featuredTitle: 'Featured Properties'
                },
                properties: {
                    title: 'Our Properties',
                    description: 'Browse our collection of premium properties'
                },
                blog: {
                    title: 'Real Estate Blog',
                    description: 'Latest news and insights from the real estate world'
                }
            },
            theme: {
                primary: '#B7E08A',
                secondary: '#2D5016'
            }
        };
    }

    loadWebsiteData() {
        const savedData = localStorage.getItem('ayestateWebsiteData');
        if (savedData) {
            try {
                const parsedData = JSON.parse(savedData);
                this.websiteData = this.mergeDeep(this.getDefaultData(), parsedData);
                console.log('✅ Website data loaded successfully');
            } catch (e) {
                console.error('Error loading website data:', e);
            }
        }
        this.applyTheme();
    }

    mergeDeep(target, source) {
        const output = Object.assign({}, target);
        if (this.isObject(target) && this.isObject(source)) {
            Object.keys(source).forEach(key => {
                if (this.isObject(source[key])) {
                    if (!(key in target))
                        Object.assign(output, { [key]: source[key] });
                    else
                        output[key] = this.mergeDeep(target[key], source[key]);
                } else {
                    Object.assign(output, { [key]: source[key] });
                }
            });
        }
        return output;
    }

    isObject(item) {
        return item && typeof item === 'object' && !Array.isArray(item);
    }

    applyTheme() {
        if (this.websiteData.theme) {
            document.documentElement.style.setProperty('--primary-color', this.websiteData.theme.primary);
            document.documentElement.style.setProperty('--secondary-color', this.websiteData.theme.secondary);
        }
    }

    displayDataOnPage() {
        const page = this.getCurrentPage();
        
        // Update page titles and content
        this.updatePageContent();
        
        switch(page) {
            case 'index':
                this.displayFeaturedProperties();
                this.displayLatestArticles();
                break;
            case 'properties':
                this.displayAllProperties();
                break;
            case 'blog':
                this.displayAllArticles();
                break;
        }
    }

    getCurrentPage() {
        const path = window.location.pathname;
        if (path.includes('properties.html')) return 'properties';
        if (path.includes('blog.html')) return 'blog';
        return 'index'; // homepage
    }

    updatePageContent() {
        const page = this.getCurrentPage();
        const pageData = this.websiteData.pages[page];
        
        if (pageData) {
            // Update page title
            const titleElement = document.getElementById('page-title');
            if (titleElement) titleElement.textContent = pageData.title;
            
            // Update page description
            const descElement = document.getElementById('page-description');
            if (descElement) descElement.textContent = pageData.description;
            
            // Update meta title
            if (pageData.title) {
                document.title = pageData.title + ' - AyEstate';
            }
        }
    }

    displayFeaturedProperties() {
        const container = document.getElementById('featuredProperties');
        if (!container) return;

        const properties = this.websiteData.properties || [];
        const featuredProperties = properties.slice(0, 6); // Show first 6 properties

        if (featuredProperties.length === 0) {
            container.innerHTML = this.getNoPropertiesHTML();
            return;
        }

        container.innerHTML = featuredProperties.map(property => `
            <div class="property-card">
                <div class="property-image">
                    <img src="${property.images[0]}" alt="${property.title}" 
                         onerror="this.src='https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=500'">
                    <div class="property-status ${property.status}">${property.status}</div>
                </div>
                <div class="property-content">
                    <h3>${property.title}</h3>
                    <p class="property-location">
                        <i class="fas fa-map-marker-alt"></i> ${property.location}
                    </p>
                    <p class="property-price">${property.price}</p>
                    <div class="property-features">
                        <span><i class="fas fa-bed"></i> ${property.bedrooms} beds</span>
                        <span><i class="fas fa-bath"></i> ${property.bathrooms} baths</span>
                        <span><i class="fas fa-ruler-combined"></i> ${property.area}</span>
                    </div>
                    <p class="property-description">${property.description || 'Beautiful property in a great location.'}</p>
                    <button class="btn btn-primary" onclick="viewPropertyDetails(${property.id})">
                        View Details
                    </button>
                </div>
            </div>
        `).join('');
    }

    displayAllProperties() {
        const container = document.getElementById('propertiesGrid');
        if (!container) return;

        const properties = this.websiteData.properties || [];

        if (properties.length === 0) {
            container.innerHTML = this.getNoPropertiesHTML();
            return;
        }

        container.innerHTML = properties.map(property => `
            <div class="property-card">
                <div class="property-image">
                    <img src="${property.images[0]}" alt="${property.title}" 
                         onerror="this.src='https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=500'">
                    <div class="property-status ${property.status}">${property.status}</div>
                </div>
                <div class="property-content">
                    <h3>${property.title}</h3>
                    <p class="property-location">
                        <i class="fas fa-map-marker-alt"></i> ${property.location}
                    </p>
                    <p class="property-price">${property.price}</p>
                    <div class="property-features">
                        <span><i class="fas fa-bed"></i> ${property.bedrooms} beds</span>
                        <span><i class="fas fa-bath"></i> ${property.bathrooms} baths</span>
                        <span><i class="fas fa-ruler-combined"></i> ${property.area}</span>
                    </div>
                    <p class="property-description">${property.description || 'Beautiful property in a great location.'}</p>
                    <button class="btn btn-primary" onclick="viewPropertyDetails(${property.id})">
                        View Details
                    </button>
                </div>
            </div>
        `).join('');
    }

    displayLatestArticles() {
        const container = document.getElementById('latestArticles');
        if (!container) return;

        const articles = this.websiteData.articles || [];
        const latestArticles = articles.slice(0, 3); // Show first 3 articles

        if (latestArticles.length === 0) {
            container.innerHTML = this.getNoArticlesHTML();
            return;
        }

        container.innerHTML = latestArticles.map(article => `
            <div class="article-card">
                <div class="article-image">
                    <img src="${article.image}" alt="${article.title}" 
                         onerror="this.src='https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500'">
                    <div class="article-category ${article.category}">${article.category}</div>
                </div>
                <div class="article-content">
                    <h3>${article.title}</h3>
                    <p class="article-excerpt">${article.excerpt}</p>
                    <div class="article-meta">
                        <span><i class="far fa-user"></i> ${article.author}</span>
                        <span><i class="far fa-calendar"></i> ${new Date(article.date).toLocaleDateString()}</span>
                    </div>
                    <a href="#" class="read-more" onclick="viewArticle(${article.id})">
                        Read More <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        `).join('');
    }

    displayAllArticles() {
        const container = document.getElementById('articlesGrid');
        if (!container) return;

        const articles = this.websiteData.articles || [];

        if (articles.length === 0) {
            container.innerHTML = this.getNoArticlesHTML();
            return;
        }

        container.innerHTML = articles.map(article => `
            <div class="article-card">
                <div class="article-image">
                    <img src="${article.image}" alt="${article.title}" 
                         onerror="this.src='https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=500'">
                    <div class="article-category ${article.category}">${article.category}</div>
                </div>
                <div class="article-content">
                    <h3>${article.title}</h3>
                    <p class="article-excerpt">${article.excerpt}</p>
                    <div class="article-meta">
                        <span><i class="far fa-user"></i> ${article.author}</span>
                        <span><i class="far fa-calendar"></i> ${new Date(article.date).toLocaleDateString()}</span>
                        <span><i class="far fa-eye"></i> ${article.views} views</span>
                    </div>
                    <a href="#" class="read-more" onclick="viewArticle(${article.id})">
                        Read More <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        `).join('');
    }

    getNoPropertiesHTML() {
        return `
            <div class="no-data">
                <i class="fas fa-home"></i>
                <h3>No Properties Available</h3>
                <p>Properties will appear here once added through the admin panel</p>
                <a href="admin.html" class="btn btn-secondary">Go to Admin Panel</a>
            </div>
        `;
    }

    getNoArticlesHTML() {
        return `
            <div class="no-data">
                <i class="fas fa-newspaper"></i>
                <h3>No Articles Yet</h3>
                <p>Blog articles will appear here once published through the admin panel</p>
                <a href="admin.html" class="btn btn-secondary">Go to Admin Panel</a>
            </div>
        `;
    }
}

// Initialize when page loads
let websiteData;
document.addEventListener('DOMContentLoaded', function() {
    websiteData = new WebsiteData();
});

// Global functions for main website
function viewPropertyDetails(propertyId) {
    // Implement property details view
    const properties = websiteData.websiteData.properties || [];
    const property = properties.find(p => p.id === propertyId);
    if (property) {
        alert(`Property Details:\n${property.title}\nPrice: ${property.price}\nLocation: ${property.location}`);
        // Or redirect to property details page: window.location.href = `property-details.html?id=${propertyId}`;
    }
}

function viewArticle(articleId) {
    // Implement article view
    const articles = websiteData.websiteData.articles || [];
    const article = articles.find(a => a.id === articleId);
    if (article) {
        alert(`Article: ${article.title}\n\n${article.content.substring(0, 200)}...`);
        // Or redirect to article page: window.location.href = `article.html?id=${articleId}`;
    }
}