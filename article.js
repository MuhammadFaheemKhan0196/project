// Articles data for article listing page
const allArticles = [
    {
        id: '1',
        title: 'From $0 to $40 Million: How a 10-Year Old Orphan Became a Successful Investor',
        excerpt: 'Discover the incredible journey of overcoming adversity and achieving real estate success against all odds through strategic investments and unwavering determination.',
        date: '8 February 2024',
        category: 'success',
        categoryName: 'Success Stories',
        image: './images/blog-featured.jpg',
        featured: true,
        readTime: '8 min read'
    },
    {
        id: '2',
        title: 'The Quick Guide to Virtual House Flipping',
        excerpt: 'Learn how to profit from real estate without ever setting foot in a property through virtual house flipping strategies.',
        date: '2 February 2024',
        category: 'invest',
        categoryName: 'Invest Strategies',
        image: './images/blog-2.jpg',
        featured: false,
        readTime: '6 min read'
    },
    {
        id: '3',
        title: 'Expert Home Price Forecasts for 2024 Revised Up',
        excerpt: 'Market analysts update their predictions as economic indicators show stronger than expected growth in the housing sector.',
        date: '28 January 2024',
        category: 'market',
        categoryName: 'Market Trends',
        image: './images/blog-3.jpg',
        featured: false,
        readTime: '5 min read'
    },
    {
        id: '4',
        title: 'How to Choose the Right Real Estate Agent for Your Needs',
        excerpt: 'Essential factors to consider when selecting a real estate professional to represent your buying or selling interests.',
        date: '25 January 2024',
        category: 'tips',
        categoryName: 'Tips',
        image: './images/blog-4.jpg',
        featured: false,
        readTime: '7 min read'
    },
    {
        id: '5',
        title: 'Luxury Living: Exploring High-End Real Estate Markets',
        excerpt: 'An in-depth look at what defines luxury real estate and current trends in premium property markets worldwide.',
        date: '20 January 2024',
        category: 'market',
        categoryName: 'Market Trends',
        image: './images/blog-5.jpg',
        featured: false,
        readTime: '9 min read'
    },
    {
        id: '6',
        title: 'Smart Homes: Innovations in Real Estate Technology',
        excerpt: 'How emerging technologies are revolutionizing modern living spaces and creating new opportunities for investors.',
        date: '15 January 2024',
        category: 'tips',
        categoryName: 'Tips',
        image: './images/blog-6.jpg',
        featured: false,
        readTime: '6 min read'
    },
    {
        id: '7',
        title: '15 Reasons Why Real Estate is the Best Investment',
        excerpt: 'Comprehensive analysis of why real estate continues to outperform other investment vehicles over the long term.',
        date: '10 January 2024',
        category: 'invest',
        categoryName: 'Invest Strategies',
        image: './images/blog-7.jpg',
        featured: false,
        readTime: '10 min read'
    },
    {
        id: '8',
        title: 'Renters Are Still Moving—These Markets Are Hot',
        excerpt: 'Current analysis of rental market dynamics and which cities are experiencing unprecedented demand.',
        date: '5 January 2024',
        category: 'market',
        categoryName: 'Market Trends',
        image: './images/blog-8.jpg',
        featured: false,
        readTime: '5 min read'
    },
    {
        id: '9',
        title: 'Every Major U.S. City Where It\'s More Expensive to Rent Than Buy',
        excerpt: 'Detailed breakdown of rental vs ownership costs across major metropolitan areas in the United States.',
        date: '30 December 2023',
        category: 'invest',
        categoryName: 'Invest Strategies',
        image: './images/blog-9.jpg',
        featured: false,
        readTime: '7 min read'
    }
];

// Initialize article listing page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Article Listing Page Initialized');
    initializeArticleListing();
});

function initializeArticleListing() {
    loadAllArticles();
    setupEventListeners();
    setupPagination();
}

// Load all articles
function loadAllArticles() {
    const container = document.getElementById('articlesGrid');
    
    if (!container) {
        console.error('Articles grid container not found');
        return;
    }
    
    displayAllArticles(allArticles, container);
}

// Display articles in grid
function displayAllArticles(articles, container) {
    if (articles.length === 0) {
        container.innerHTML = '<div class="no-articles">No articles available at the moment.</div>';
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
                    <span class="article-date">${article.date}</span>
                    <span class="article-category ${article.category}">${article.categoryName}</span>
                </div>
                <h3 class="article-title">${article.title}</h3>
                <p class="article-excerpt">${article.excerpt}</p>
                <div class="article-footer">
                    <span class="read-time">${article.readTime}</span>
                    <a href="./article2.html?id=${article.id}" class="read-more">
                        Read More <i class="fas fa-arrow-right"></i>
                    </a>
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
    
    // Article card click handlers
    const articleCards = document.querySelectorAll('.article-card');
    articleCards.forEach(card => {
        card.addEventListener('click', function() {
            const articleId = this.getAttribute('data-id');
            viewArticle(articleId);
        });
    });
}

// Setup pagination
function setupPagination() {
    const pageBtns = document.querySelectorAll('.page-btn');
    
    pageBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            if (this.classList.contains('active')) return;
            
            // Remove active class from all buttons
            pageBtns.forEach(b => b.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            // In a real application, this would load the corresponding page
            console.log('Loading page:', this.textContent.trim());
        });
    });
}

// View article details
function viewArticle(articleId) {
    const article = allArticles.find(a => a.id === articleId);
    
    if (article) {
        // Redirect to article detail page
        window.location.href = `./article2.html?id=${articleId}`;
    }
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

// Make functions globally available
window.showContactModal = showContactModal;
window.closeModal = closeModal;

console.log('Article Listing JavaScript loaded successfully');