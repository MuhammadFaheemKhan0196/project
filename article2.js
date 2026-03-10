// Initialize single article page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Single Article Page Initialized');
    initializeArticlePage();
});

function initializeArticlePage() {
    setupEventListeners();
    loadArticleContent();
    setupShareFunctionality();
}

// Load article content based on URL parameters
function loadArticleContent() {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');
    
    if (articleId) {
        // In a real application, this would fetch the specific article from an API
        console.log('Loading article:', articleId);
        // For now, we'll use the content that's already in the HTML
    }
    
    // Update reading progress
    setupReadingProgress();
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
    
    // Newsletter form submission
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            subscribeToNewsletter(email);
        });
    }
}

// Setup reading progress
function setupReadingProgress() {
    const articleBody = document.querySelector('.article-body');
    
    if (articleBody) {
        window.addEventListener('scroll', function() {
            const articleRect = articleBody.getBoundingClientRect();
            const scrollPosition = window.scrollY;
            const articleTop = articleRect.top + scrollPosition;
            const articleHeight = articleRect.height;
            const windowHeight = window.innerHeight;
            
            if (scrollPosition > articleTop) {
                const progress = ((scrollPosition - articleTop) / articleHeight) * 100;
                // You could update a progress bar here
                console.log('Reading progress:', Math.min(progress, 100).toFixed(1) + '%');
            }
        });
    }
}

// Setup share functionality
function setupShareFunctionality() {
    // This would integrate with social media APIs in a real application
    console.log('Share functionality initialized');
}

// Share article
function shareArticle() {
    const articleTitle = document.querySelector('.article-title').textContent;
    const articleUrl = window.location.href;
    
    if (navigator.share) {
        // Use Web Share API if available
        navigator.share({
            title: articleTitle,
            url: articleUrl
        })
        .then(() => console.log('Article shared successfully'))
        .catch((error) => console.log('Error sharing article:', error));
    } else {
        // Fallback: show share options in modal
        showModal(`
            <h2>Share This Article</h2>
            <p>Share "${articleTitle}" with others:</p>
            <div style="display: flex; gap: 1rem; margin: 1.5rem 0; flex-wrap: wrap;">
                <button class="btn" onclick="shareToTwitter()" style="background: #1DA1F2; color: white;">
                    <i class="fab fa-twitter"></i> Twitter
                </button>
                <button class="btn" onclick="shareToFacebook()" style="background: #1877F2; color: white;">
                    <i class="fab fa-facebook"></i> Facebook
                </button>
                <button class="btn" onclick="shareToLinkedIn()" style="background: #0077B5; color: white;">
                    <i class="fab fa-linkedin"></i> LinkedIn
                </button>
                <button class="btn" onclick="copyArticleLink()">
                    <i class="fas fa-link"></i> Copy Link
                </button>
            </div>
        `);
    }
}

// Bookmark article
function bookmarkArticle() {
    const articleTitle = document.querySelector('.article-title').textContent;
    const articleUrl = window.location.href;
    
    // Get existing bookmarks from localStorage
    const bookmarks = JSON.parse(localStorage.getItem('articleBookmarks')) || [];
    
    // Check if article is already bookmarked
    const existingIndex = bookmarks.findIndex(bookmark => bookmark.url === articleUrl);
    
    if (existingIndex > -1) {
        // Remove from bookmarks
        bookmarks.splice(existingIndex, 1);
        localStorage.setItem('articleBookmarks', JSON.stringify(bookmarks));
        showToast('Article removed from bookmarks');
        updateBookmarkButton(false);
    } else {
        // Add to bookmarks
        bookmarks.push({
            title: articleTitle,
            url: articleUrl,
            date: new Date().toISOString()
        });
        localStorage.setItem('articleBookmarks', JSON.stringify(bookmarks));
        showToast('Article saved to bookmarks');
        updateBookmarkButton(true);
    }
}

// Update bookmark button state
function updateBookmarkButton(isBookmarked) {
    const bookmarkBtn = document.querySelector('.action-btn[onclick="bookmarkArticle()"]');
    if (bookmarkBtn) {
        const icon = bookmarkBtn.querySelector('i');
        if (isBookmarked) {
            icon.className = 'fas fa-bookmark';
            bookmarkBtn.innerHTML = '<i class="fas fa-bookmark"></i> Saved';
        } else {
            icon.className = 'far fa-bookmark';
            bookmarkBtn.innerHTML = '<i class="far fa-bookmark"></i> Save';
        }
    }
}

// Share to social media platforms
function shareToTwitter() {
    const articleTitle = document.querySelector('.article-title').textContent;
    const articleUrl = window.location.href;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(articleTitle)}&url=${encodeURIComponent(articleUrl)}`;
    window.open(twitterUrl, '_blank');
    closeModal();
}

function shareToFacebook() {
    const articleUrl = window.location.href;
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`;
    window.open(facebookUrl, '_blank');
    closeModal();
}

function shareToLinkedIn() {
    const articleUrl = window.location.href;
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(articleUrl)}`;
    window.open(linkedInUrl, '_blank');
    closeModal();
}

function copyArticleLink() {
    const articleUrl = window.location.href;
    navigator.clipboard.writeText(articleUrl)
        .then(() => {
            showToast('Link copied to clipboard!');
            closeModal();
        })
        .catch(() => {
            showToast('Failed to copy link');
        });
}

// Subscribe to newsletter
function subscribeToNewsletter(email) {
    // In a real application, this would send the email to your backend
    console.log('Subscribing email:', email);
    
    showToast('Thank you for subscribing to our newsletter!');
    
    // Clear the form
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.reset();
    }
}

// Show toast notification
function showToast(message) {
    // Create toast element
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: var(--primary-color);
        color: var(--text-dark);
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: var(--shadow);
        z-index: 1001;
        font-weight: 600;
        transform: translateY(100px);
        opacity: 0;
        transition: all 0.3s ease;
    `;
    
    document.body.appendChild(toast);
    
    // Animate in
    setTimeout(() => {
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.transform = 'translateY(100px)';
        toast.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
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

// Check if current article is bookmarked on page load
function checkBookmarkStatus() {
    const articleUrl = window.location.href;
    const bookmarks = JSON.parse(localStorage.getItem('articleBookmarks')) || [];
    const isBookmarked = bookmarks.some(bookmark => bookmark.url === articleUrl);
    updateBookmarkButton(isBookmarked);
}

// Initialize bookmark status check
checkBookmarkStatus();

// Make functions globally available
window.shareArticle = shareArticle;
window.bookmarkArticle = bookmarkArticle;
window.shareToTwitter = shareToTwitter;
window.shareToFacebook = shareToFacebook;
window.shareToLinkedIn = shareToLinkedIn;
window.copyArticleLink = copyArticleLink;
window.showContactModal = showContactModal;
window.closeModal = closeModal;

console.log('Single Article JavaScript loaded successfully');