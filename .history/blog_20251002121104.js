// Blog articles data
const blogArticles = [
    {
        id: '1',
        title: '15 Reasons Why Real Estate is the Best Investment',
        excerpt: 'Discover why real estate continues to be one of the most reliable and profitable investment strategies available today.',
        date: '4 February 2024',
        category: 'tips',
        categoryName: 'Tips',
        image: './images/blog-7.jpg',
        featured: true,
        readTime: '5 min read'
    },
    {
        id: '2',
        title: 'Renters Are Still Moving—These Markets Are Hot',
        excerpt: 'Analysis of the current rental market trends and which cities are experiencing the highest demand.',
        date: '28 January 2024',
        category: 'market',
        categoryName: 'Market Trends',
        image: './images/blog-8.jpg',
        featured: false,
        readTime: '4 min read'
    },
    {
        id: '3',
        title: 'Every Major U.S. City Where It\'s More Expensive to Rent Than Buy',
        excerpt: 'Breaking down the numbers to help you make informed decisions about renting vs buying in different markets.',
        date: '21 January 2024',
        category: 'invest',
        categoryName: 'Invest Strategies',
        image: './images/blog-9.jpg',
        featured: false,
        readTime: '6 min read'
    },
    {
        id: '4',
        title: 'Redfin Report Shows Investors Flocking to Low-Cost Properties',
        excerpt: 'Latest market analysis reveals shifting investment strategies in the current economic climate.',
        date: '15 January 2024',
        category: 'invest',
        categoryName: 'Invest Strategies',
        image: './images/blog-10.jpg',
        featured: false,
        readTime: '3 min read'
    },
    {
        id: '5',
        title: 'Low-Cost Properties Are Actually the Most Expensive',
        excerpt: 'Why the initial purchase price doesn\'t always reflect the true cost of property ownership.',
        date: '6 January 2024',
        category: 'tips',
        categoryName: 'Tips',
        image: './images/blog-11.jpg',
        featured: false,
        readTime: '7 min read'
    },
    {
        id: '6',
        title: 'Unlocking the Secrets of Successful Home Staging',
        excerpt: 'Professional tips and strategies to make your property stand out in any market condition.',
        date: '31 December 2023',
        category: 'tips',
        categoryName: 'Tips',
        image: './images/blog-12.jpg',
        featured: false,
        readTime: '4 min read'
    },
    {
        id: '7',
        title: 'Strategic Tips for Buying Your First House',
        excerpt: 'A comprehensive guide for first-time home buyers navigating the complex real estate market.',
        date: '24 December 2023',
        category: 'tips',
        categoryName: 'Tips',
        image: './images/blog-13.jpg',
        featured: false,
        readTime: '8 min read'
    },
    {
        id: '8',
        title: 'It\'s Time to Prepare Your House for a Spring Listing',
        excerpt: 'Get your property market-ready with these essential pre-listing preparations.',
        date: '17 December 2023',
        category: 'tips',
        categoryName: 'Tips',
        image: './images/blog-14.jpg',
        featured: false,
        readTime: '5 min read'
    }
];

// Initialize blog page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Blog Page Initialized');
    initializeBlog();
});

function initializeBlog() {
    loadRecentArticles();
    setupEventListeners();
    setupCategoryFilters();
    setupSearchFunctionality();
}

// Load recent articles
function loadRecentArticles() {
    const container = document.getElementById('articlesGrid');
    
    if (!container) {
        console.error('Articles grid container not found');
        return;
    }
    
    displayArticles(blogArticles, container);
}

// Display articles in grid
function displayArticles(articles, container) {
    if (articles.length === 0) {
        container.innerHTML = '<div class="no-articles">No articles found matching your criteria.</div>';
        return;
    }
    
    container.innerHTML = articles.map(article => `
        <div class="article-card" data-id="${article.id}" data-category="${article.category}">
            <div class="article-image">
                <img src="${article.image}" alt="${article.title}" 
                     onerror="this.src='./images/blog-placeholder.jpg'">
                ${article.featured ? '<div class="article-badge">Featured</div>' : ''}
            </div>
            <div class="article-content">
                <div class="article-meta">
                    <span class="date">${article.date}</span>
                    <span class="category-tag ${article.category}">${article.categoryName}</span>
                </div>
                <h3 class="article-title">${article.title}</h3>
                <p class="article-excerpt">${article.excerpt}</p>
                <div class="article-footer">
                    <span class="read-time">${article.readTime}</span>
                    <a href="./article2.html" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>
                </div>
            </div>
        </div>
    `).join('');
}

// Setup event listeners
function setupEventListeners() {
    // Mobile menu toggle
    const mobileMenu = document.querySelector('.mobile-menu');
    const navLinks = document.querySelector('.nav-links');
    
    if (mobileMenu && navLinks) {
        mobileMenu.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        });
    }
    
    // Close modal when clicking outside
    document.addEventListener('click', (e) => {
        const modal = document.getElementById('modal');
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

// Setup category filters
function setupCategoryFilters() {
    const categories = document.querySelectorAll('.category');
    
    categories.forEach(category => {
        category.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all categories
            categories.forEach(c => c.classList.remove('active'));
            // Add active class to clicked category
            this.classList.add('active');
            
            const selectedCategory = this.getAttribute('data-category');
            filterArticles(selectedCategory);
        });
    });
}

// Filter articles by category
function filterArticles(category) {
    const container = document.getElementById('articlesGrid');
    let filteredArticles;
    
    if (category === 'all') {
        filteredArticles = blogArticles;
    } else {
        filteredArticles = blogArticles.filter(article => article.category === category);
    }
    
    displayArticles(filteredArticles, container);
}

// Setup search functionality
function setupSearchFunctionality() {
    const searchInput = document.getElementById('searchInput');
    
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            if (this.value.length >= 3) {
                searchArticles(this.value);
            } else if (this.value.length === 0) {
                // Reset to all articles when search is cleared
                const container = document.getElementById('articlesGrid');
                displayArticles(blogArticles, container);
            }
        });
        
        // Allow Enter key to trigger search
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                searchArticles(this.value);
            }
        });
    }
}

// Search articles
function searchArticles(query = null) {
    const searchTerm = query || document.getElementById('searchInput').value;
    const container = document.getElementById('articlesGrid');
    
    if (!searchTerm || searchTerm.length < 3) {
        // Show all articles if search term is too short
        displayArticles(blogArticles, container);
        return;
    }
    
    const searchResults = blogArticles.filter(article => 
        article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        article.categoryName.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    displayArticles(searchResults, container);
    
    // Update URL without reloading page
    const url = new URL(window.location);
    url.searchParams.set('search', searchTerm);
    window.history.pushState({}, '', url);
}

// Modal functions
function showModal(content) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    
    if (modal && modalBody) {
        modalBody.innerHTML = content;
        modal.style.display = 'flex';
    }
}

function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Show contact modal
function showContactModal() {
    showModal(`
        <h2>Contact Us</h2>
        <p><strong>Email:</strong> hello.ayestate@example.com</p>
        <p><strong>Phone:</strong> (+1) 2345 6789</p>
        <p><strong>Address:</strong> 4140 Parker Rd. Allentown, New Mexico 31134</p>
        <button class="btn" onclick="closeModal()" style="margin-top: 1rem; width: 100%;">
            Close
        </button>
    `);
}

// Check URL for search parameters on load
function checkUrlParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    const searchParam = urlParams.get('search');
    const categoryParam = urlParams.get('category');
    
    if (searchParam) {
        document.getElementById('searchInput').value = searchParam;
        searchArticles(searchParam);
    }
    
    if (categoryParam) {
        const categoryElement = document.querySelector(`[data-category="${categoryParam}"]`);
        if (categoryElement) {
            categoryElement.click();
        }
    }
}

// Initialize URL parameter checking
checkUrlParameters();

// Make functions globally available
window.searchArticles = searchArticles;
window.showContactModal = showContactModal;
window.closeModal = closeModal;

console.log('Blog JavaScript loaded successfully');