// Initialize detail property page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Detail Property Page Initialized');
    initializeDetailPage();
});

function initializeDetailPage() {
    setupEventListeners();
    loadPropertyDetails();
}

// Load property details
function loadPropertyDetails() {
    // In a real application, this would fetch data from an API
    // For now, we'll use the data that's already in the HTML
    
    console.log('Property details loaded');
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
    
    // Gallery image click handlers
    const galleryImages = document.querySelectorAll('.gallery-image img');
    galleryImages.forEach((img, index) => {
        img.addEventListener('click', () => {
            showImageModal(img.src, `Property Image ${index + 1}`);
        });
    });
}

// Show image in modal
function showImageModal(imageSrc, imageAlt) {
    showModal(`
        <img src="${imageSrc}" alt="${imageAlt}" style="width: 100%; border-radius: 8px;">
        <p style="text-align: center; margin-top: 1rem; color: var(--text-light);">${imageAlt}</p>
    `);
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
        <h2>Contact Agent</h2>
        <p><strong>Property:</strong> Luxury Beach Villa</p>
        <p><strong>Price:</strong> $3,000,000</p>
        <p><strong>Location:</strong> Bali, Indonesia</p>
        <div style="margin: 1.5rem 0;">
            <p>Interested in this property? Contact our agent for more details:</p>
            <p><strong>Email:</strong> agent@ayestate.com</p>
            <p><strong>Phone:</strong> (+1) 2345 6789</p>
        </div>
        <button class="btn" onclick="scheduleViewing()" style="width: 100%; margin-bottom: 0.5rem;">
            Schedule Viewing
        </button>
        <button class="btn" onclick="requestInfo()" style="width: 100%; background: var(--background); border: 2px solid var(--primary-color);">
            Request More Info
        </button>
    `);
}

// Show learn more modal
function showLearnMoreModal() {
    showModal(`
        <h2>About This Property</h2>
        <p>This luxury beach villa offers:</p>
        <ul style="margin: 1rem 0; padding-left: 1.5rem;">
            <li>Direct beach access with private pathway</li>
            <li>Infinity pool with ocean views</li>
            <li>Smart home automation system</li>
            <li>Professional-grade kitchen</li>
            <li>Home theater and entertainment room</li>
            <li>Private spa and wellness area</li>
            <li>Landscaped gardens with outdoor dining</li>
            <li>24/7 security and surveillance</li>
        </ul>
        <p>Perfect for luxury living or as a premium vacation rental investment.</p>
        <button class="btn" onclick="showContactModal()" style="width: 100%; margin-top: 1rem;">
            Contact Agent
        </button>
    `);
}

// Schedule viewing
function scheduleViewing() {
    alert('Viewing scheduled!\n\nOur agent will contact you within 24 hours to confirm the appointment.\n\nThank you for your interest in the Luxury Beach Villa!');
    closeModal();
}

// Request info
function requestInfo() {
    alert('Information request sent!\n\nOur agent will send you the complete property portfolio, including floor plans, amenities list, and investment analysis.\n\nYou should receive the information within 1-2 business days.');
    closeModal();
}

// Make functions globally available
window.showContactModal = showContactModal;
window.showLearnMoreModal = showLearnMoreModal;
window.closeModal = closeModal;
window.scheduleViewing = scheduleViewing;
window.requestInfo = requestInfo;

console.log('Detail Property JavaScript loaded successfully');