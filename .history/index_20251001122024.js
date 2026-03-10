// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    getDocs, 
    onSnapshot 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAu25-5RST6LsGygx40MwanDOZ1vS76pVg",
    authDomain: "eyestate.firebaseapp.com",
    projectId: "eyestate",
    storageBucket: "eyestate.appspot.com",
    messagingSenderId: "105659833041",
    appId: "1:105659833041:web:474a65b22b452c45cb83f0"
};

// Initialize Firebase
let db;
try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
    db = null;
}

// Sample properties data as fallback
const sampleProperties = [
    {
        id: '1',
        name: 'Luxury Villa',
        category: 'Oceanfront',
        price: 1000000,
        image: './images/property1.jpg'
    },
    {
        id: '2',
        name: 'Modern Apartment',
        category: 'City Center',
        price: 500000,
        image: './images/property2.png.jpg'
    },
    {
        id: '3',
        name: 'Family House',
        category: 'Suburban',
        price: 750000,
        image: './images/property3.png.jpg'
    },
    {
        id: '4',
        name: 'Beach House',
        category: 'Beachfront',
        price: 1200000,
        image: './images/property4.png.jpg'
    }
];

// Initialize website when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('AyEstate Website Initialized');
    
    // Load all functionality
    initializeWebsite();
    loadDynamicContent();
    loadProperties();
    applyThemeColors();
    setupEventListeners();
    setupMobileMenu();
});

// Initialize website functionality
function initializeWebsite() {
    // Apply admin-managed content and images
    applyAdminContent();
    applyAdminImages();
    
    console.log('Website functionality loaded successfully');
}

// Load dynamic content from localStorage (set by admin)
function loadDynamicContent() {
    // Content sections that can be edited by admin
    const contentSections = [
        'hero-heading', 'hero-para',
        'discover-heading', 'discover-para', 
        'innovative-heading', 'innovative-para',
        'property-heading', 'property-para'
    ];
    
    contentSections.forEach(section => {
        const savedContent = localStorage.getItem(section);
        if (savedContent && savedContent !== 'null') {
            const element = document.getElementById(section);
            if (element) {
                element.textContent = savedContent;
                console.log(`Loaded content for: ${section}`);
            }
        }
    });
}

// Load properties from Firebase or use sample data
async function loadProperties() {
    const cardsContainer = document.getElementById('cardsContainer');
    
    if (!cardsContainer) {
        console.error('Properties container not found');
        return;
    }
    
    // Show loading state
    cardsContainer.innerHTML = '<div class="loading-properties">Loading properties...</div>';
    
    try {
        // Check if Firebase is available
        if (!db) {
            throw new Error('Firebase not initialized');
        }
        
        // Get properties from Firestore
        const querySnapshot = await getDocs(collection(db, "items"));
        const properties = [];
        
        querySnapshot.forEach((doc) => {
            const propertyData = doc.data();
            properties.push({ 
                id: doc.id, 
                ...propertyData 
            });
        });
        
        // Display properties
        if (properties.length > 0) {
            displayProperties(properties);
            console.log(`Loaded ${properties.length} properties from Firebase`);
            
            // Set up real-time listener for updates
            setupRealTimeListener();
        } else {
            // If no properties in Firebase, use sample data
            console.log('No properties found in Firebase, using sample data');
            displayProperties(sampleProperties);
        }
        
    } catch (error) {
        console.error('Error loading properties from Firebase:', error);
        console.log('Using sample properties data instead');
        
        // Use sample data as fallback
        displayProperties(sampleProperties);
        
        // Show warning message
        const warningMessage = document.createElement('div');
        warningMessage.className = 'firebase-warning';
        warningMessage.innerHTML = `
            <p style="text-align: center; color: #666; font-size: 14px; margin-top: 10px;">
                ⚠️ Using sample data. Check Firebase configuration.
            </p>
        `;
        cardsContainer.appendChild(warningMessage);
    }
}

// Display properties in the grid
function displayProperties(properties) {
    const cardsContainer = document.getElementById('cardsContainer');
    
    if (!cardsContainer) {
        console.error('Properties container not found');
        return;
    }
    
    if (properties.length === 0) {
        cardsContainer.innerHTML = '<div class="loading-properties">No properties available at the moment. Check back soon!</div>';
        return;
    }
    
    cardsContainer.innerHTML = '';
    
    properties.forEach(property => {
        const propertyCard = createPropertyCard(property);
        cardsContainer.appendChild(propertyCard);
    });
}

// Create property card HTML
function createPropertyCard(property) {
    const card = document.createElement('div');
    card.className = 'property-grid-card';
    card.innerHTML = `
        <div class="img">
            <img src="${property.image || './images/property1.jpg'}" 
                 alt="${property.name || 'Property'}" 
                 loading="lazy"
                 onerror="this.src='./images/property1.jpg'">
        </div>
        <div class="content">
            <div class="para1">
                <p>${property.name || 'Luxury Property'}</p>
            </div>
            <div class="para2">
                <p>${property.category || 'Premium'}</p>
            </div>
            <div class="para3">
                <p>$${(property.price || 0).toLocaleString()}</p>
            </div>
            <button onclick="viewPropertyDetail('${property.id}')">
                View Details
            </button>
        </div>
    `;
    return card;
}

// Set up real-time listener for property updates
function setupRealTimeListener() {
    try {
        if (!db) {
            console.log('Firebase not available for real-time updates');
            return;
        }
        
        const itemsCol = collection(db, "items");
        
        onSnapshot(itemsCol, (snapshot) => {
            const properties = [];
            snapshot.forEach((doc) => {
                properties.push({ id: doc.id, ...doc.data() });
            });
            
            if (properties.length > 0) {
                displayProperties(properties);
                console.log('Real-time update: Properties refreshed from Firebase');
            }
        }, (error) => {
            console.error('Real-time listener error:', error);
        });
        
    } catch (error) {
        console.error('Error setting up real-time listener:', error);
    }
}

// Apply theme colors from admin settings
function applyThemeColors() {
    const savedColor = localStorage.getItem('themeColor') || '#B7E08A';
    
    // Update CSS variable
    document.documentElement.style.setProperty('--primary-color', savedColor);
    
    // Update specific elements
    updateButtonColors(savedColor);
    
    console.log(`Applied theme color: ${savedColor}`);
}

// Update button colors dynamically
function updateButtonColors(color) {
    const buttons = document.querySelectorAll('.btn1, .btn6, .quote-btn, .nav-bar .btn, .Discover .btn1, .cta-content button');
    buttons.forEach(button => {
        if (button) {
            button.style.backgroundColor = color;
            if (button.classList.contains('property-grid-card')) {
                button.style.borderColor = color;
            }
        }
    });
}

// Apply admin-managed content
function applyAdminContent() {
    // This is handled in loadDynamicContent()
    console.log('Admin content applied');
}

// Apply admin-managed images
function applyAdminImages() {
    const imageTypes = [
        'hero-image',
        'simplify-image-1', 'simplify-image-2', 'simplify-image-3',
        'customer-image'
    ];
    
    imageTypes.forEach(imageType => {
        const savedImage = localStorage.getItem(imageType);
        if (savedImage && savedImage !== 'null') {
            const imgElement = document.getElementById(imageType);
            if (imgElement) {
                imgElement.src = savedImage;
                imgElement.onerror = function() {
                    console.warn(`Failed to load admin image: ${imageType}`);
                    this.src = this.getAttribute('data-fallback') || './images/placeholder.jpg';
                };
                console.log(`Loaded admin image for: ${imageType}`);
            }
        }
    });
}

// Setup event listeners
function setupEventListeners() {
    // Contact button
    const contactBtn = document.querySelector('.nav-bar .btn');
    if (contactBtn) {
        contactBtn.addEventListener('click', function() {
            showContactModal();
        });
    }
    
    // Explore Now button
    const exploreBtn = document.querySelector('.flex-container .btn1');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', function() {
            scrollToSection('property');
        });
    }
    
    // Learn More buttons
    const learnMoreBtns = document.querySelectorAll('.btn2, .btn6, .Discover .btn2');
    learnMoreBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', function() {
                showLearnMoreModal();
            });
        }
    });
    
    // Give a Quote button
    const quoteBtn = document.querySelector('.quote-btn');
    if (quoteBtn) {
        quoteBtn.addEventListener('click', function() {
            showQuoteModal();
        });
    }
    
    // Start Project button
    const startProjectBtn = document.querySelector('.cta-content button');
    if (startProjectBtn) {
        startProjectBtn.addEventListener('click', function() {
            showProjectModal();
        });
    }
    
    // Read More buttons in FAQ
    const readMoreBtns = document.querySelectorAll('.read-more');
    readMoreBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                showFaqDetail(this.closest('.faq-grid1').querySelector('.heading').textContent);
            });
        }
    });
    
    // FAQ cards click events
    const faqCards = document.querySelectorAll('.faq-grid2, .faq-grid3, .faq-grid4, .faq-grid5');
    faqCards.forEach(card => {
        if (card) {
            card.addEventListener('click', function() {
                const question = this.textContent.trim();
                showFaqAnswer(question);
            });
        }
    });
    
    console.log('All event listeners setup successfully');
}

// Mobile menu functionality
function setupMobileMenu() {
    const barIcon = document.querySelector('.bar');
    const navLinks = document.querySelector('.link');
    const navBar = document.querySelector('.nav-bar');
    
    if (barIcon && navLinks) {
        barIcon.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            barIcon.classList.toggle('active');
            
            // Add mobile menu styles if needed
            if (navLinks.classList.contains('active')) {
                navLinks.style.display = 'flex';
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '100%';
                navLinks.style.left = '0';
                navLinks.style.right = '0';
                navLinks.style.background = 'white';
                navLinks.style.padding = '20px';
                navLinks.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
            } else {
                navLinks.style.display = '';
            }
        });
    }
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (navLinks && navLinks.classList.contains('active')) {
            if (!navBar.contains(event.target)) {
                navLinks.classList.remove('active');
                navLinks.style.display = '';
            }
        }
    });
}

// View property details
function viewPropertyDetail(propertyId) {
    showPropertyModal(propertyId);
}

// Show property modal
function showPropertyModal(propertyId) {
    const modalHTML = `
        <div class="modal-overlay" id="propertyModal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h3>Property Details</h3>
                <p>Property ID: ${propertyId}</p>
                <p>This would show detailed information about the property in a complete implementation.</p>
                <button class="btn-primary" onclick="contactAgent('${propertyId}')">Contact Agent</button>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

// Show contact modal
function showContactModal() {
    const modalHTML = `
        <div class="modal-overlay" id="contactModal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h3>Contact Us</h3>
                <p><strong>Email:</strong> hello.ayestate@example.com</p>
                <p><strong>Phone:</strong> (+1) 2345 6789</p>
                <p><strong>Address:</strong> 4140 Parker Rd. Allentown, New Mexico 31134</p>
                <button class="btn-primary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

// Show learn more modal
function showLearnMoreModal() {
    const modalHTML = `
        <div class="modal-overlay" id="learnModal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h3>About Our Services</h3>
                <p>We offer comprehensive real estate services to help you find your dream property.</p>
                <button class="btn-primary" onclick="closeModal()">Close</button>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

// Show quote modal
function showQuoteModal() {
    const modalHTML = `
        <div class="modal-overlay" id="quoteModal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h3>Get a Custom Quote</h3>
                <p>Contact us for a personalized quote on our real estate services.</p>
                <button class="btn-primary" onclick="showContactModal()">Contact Us</button>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

// Show project modal
function showProjectModal() {
    const modalHTML = `
        <div class="modal-overlay" id="projectModal">
            <div class="modal-content">
                <span class="close-modal">&times;</span>
                <h3>Start Your Project</h3>
                <p>Let's begin your real estate journey together!</p>
                <button class="btn-primary" onclick="showContactModal()">Get Started</button>
            </div>
        </div>
    `;
    
    showModal(modalHTML);
}

// Generic modal function
function showModal(html) {
    // Remove existing modal
    const existingModal = document.querySelector('.modal-overlay');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', html);
    
    // Add modal styles if not already added
    if (!document.querySelector('#modal-styles')) {
        const modalStyles = `
            <style id="modal-styles">
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.7);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 10000;
                    padding: 20px;
                }
                .modal-content {
                    background: white;
                    padding: 30px;
                    border-radius: 12px;
                    max-width: 500px;
                    width: 100%;
                    max-height: 80vh;
                    overflow-y: auto;
                    position: relative;
                }
                .close-modal {
                    position: absolute;
                    top: 15px;
                    right: 15px;
                    font-size: 24px;
                    cursor: pointer;
                    color: #666;
                }
                .close-modal:hover {
                    color: #000;
                }
                .modal-content h3 {
                    margin-bottom: 15px;
                    color: #333;
                }
                .modal-content p {
                    margin-bottom: 15px;
                    line-height: 1.5;
                }
                .btn-primary {
                    background: var(--primary-color);
                    color: #000;
                    padding: 12px 24px;
                    border: none;
                    border-radius: 6px;
                    font-weight: 600;
                    cursor: pointer;
                    width: 100%;
                    margin-top: 15px;
                }
                .firebase-warning {
                    text-align: center;
                    margin-top: 20px;
                    padding: 10px;
                    background: #fff3cd;
                    border: 1px solid #ffeaa7;
                    border-radius: 5px;
                }
            </style>
        `;
        document.head.insertAdjacentHTML('beforeend', modalStyles);
    }
    
    // Add close functionality
    const modal = document.querySelector('.modal-overlay');
    const closeBtn = document.querySelector('.close-modal');
    
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.remove();
        });
    }
    
    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function closeOnEscape(e) {
        if (e.key === 'Escape') {
            modal.remove();
            document.removeEventListener('keydown', closeOnEscape);
        }
    });
}

// Scroll to section smoothly
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Contact agent function
function contactAgent(propertyId) {
    alert(`Contacting agent for property: ${propertyId}\n\nOur agent will contact you shortly with more details.`);
    closeModal();
}

// Close modal function
function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();
}

// Export functions for global access
window.viewPropertyDetail = viewPropertyDetail;
window.contactAgent = contactAgent;
window.showContactModal = showContactModal;
window.showLearnMoreModal = showLearnMoreModal;
window.showQuoteModal = showQuoteModal;
window.showProjectModal = showProjectModal;
window.closeModal = closeModal;

console.log('AyEstate JavaScript loaded successfully');