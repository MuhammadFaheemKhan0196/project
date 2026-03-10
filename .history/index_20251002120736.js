// Firebase configuration and initialization
const firebaseConfig = {
    apiKey: "AIzaSyAu25-5RST6LsGygx40MwanDOZ1vS76pVg",
    authDomain: "eyestate.firebaseapp.com",
    projectId: "eyestate",
    storageBucket: "eyestate.appspot.com",
    messagingSenderId: "105659833041",
    appId: "1:105659833041:web:474a65b22b452c45cb83f0"
};

// Sample properties data
const sampleProperties = [
    {
        id: '1',
        name: 'Luxury Beach Villa',
        location: 'Bali, Indonesia',
        price: 2500000,
        type: 'Villa',
        bedrooms: 4,
        bathrooms: 3,
        area: '1400m²',
        image: './images/property1.jpg',
        featured: true
    },
    {
        id: '2',
        name: 'Modern City Apartment',
        location: 'New York, USA',
        price: 850000,
        type: 'Apartment',
        bedrooms: 2,
        bathrooms: 2,
        area: '120m²',
        image: './images/property2.jpg',
        featured: true
    },
    {
        id: '3',
        name: 'Family Suburban Home',
        location: 'Texas, USA',
        price: 550000,
        type: 'House',
        bedrooms: 3,
        bathrooms: 2,
        area: '180m²',
        image: './images/property3.jpg',
        featured: true
    },
    {
        id: '4',
        name: 'Mountain Retreat',
        location: 'Colorado, USA',
        price: 1200000,
        type: 'Cabin',
        bedrooms: 3,
        bathrooms: 2,
        area: '200m²',
        image: './images/property4.jpg',
        featured: false
    }
];

// Initialize website when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('AyEstate Website Initialized');
    initializeWebsite();
});

function initializeWebsite() {
    loadProperties();
    setupEventListeners();
    setupMobileMenu();
    applyThemeColors();
}

// Load and display properties
function loadProperties() {
    const container = document.getElementById('propertiesContainer');
    
    if (!container) {
        console.error('Properties container not found');
        return;
    }
    
    // Show loading state
    container.innerHTML = '<div class="loading">Loading properties...</div>';
    
    // Simulate API call delay
    setTimeout(() => {
        displayProperties(sampleProperties);
    }, 1000);
}

function displayProperties(properties) {
    const container = document.getElementById('propertiesContainer');
    
    if (!container) return;
    
    if (properties.length === 0) {
        container.innerHTML = '<div class="loading">No properties available at the moment.</div>';
        return;
    }
    
    const featuredProperties = properties.filter(prop => prop.featured);
    
    container.innerHTML = featuredProperties.map(property => `
        <div class="property-card" data-id="${property.id}">
            <div class="property-image">
                <img src="${property.image}" alt="${property.name}" 
                     onerror="this.src='./images/placeholder-property.jpg'">
            </div>
            <div class="property-content">
                <div class="property-price">$${property.price.toLocaleString()}</div>
                <h3 class="property-title">${property.name}</h3>
                <div class="property-location">
                    <i class="fas fa-map-marker-alt"></i>
                    ${property.location}
                </div>
                <div class="property-features">
                    <div class="feature">
                        <i class="fas fa-bed"></i>
                        ${property.bedrooms} Bed
                    </div>
                    <div class="feature">
                        <i class="fas fa-bath"></i>
                        ${property.bathrooms} Bath
                    </div>
                    <div class="feature">
                        <i class="fas fa-ruler-combined"></i>
                        ${property.area}
                    </div>
                </div>
                <button class="btn" onclick="viewProperty('${property.id}')">
                    View Details
                </button>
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

// Mobile menu setup
function setupMobileMenu() {
    const navLinks = document.querySelector('.nav-links');
    if (window.innerWidth <= 768 && navLinks) {
        navLinks.style.display = 'none';
    }
}

// Apply theme colors
function applyThemeColors() {
    const savedColor = localStorage.getItem('themeColor') || '#B7E08A';
    document.documentElement.style.setProperty('--primary-color', savedColor);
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

// View property details
function viewProperty(propertyId) {
    const property = sampleProperties.find(p => p.id === propertyId);
    
    if (property) {
        showModal(`
            <h2>${property.name}</h2>
            <img src="${property.image}" alt="${property.name}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin: 1rem 0;">
            <p><strong>Location:</strong> ${property.location}</p>
            <p><strong>Price:</strong> $${property.price.toLocaleString()}</p>
            <p><strong>Type:</strong> ${property.type}</p>
            <p><strong>Bedrooms:</strong> ${property.bedrooms}</p>
            <p><strong>Bathrooms:</strong> ${property.bathrooms}</p>
            <p><strong>Area:</strong> ${property.area}</p>
            <button class="btn" onclick="contactAgent('${property.id}')" style="margin-top: 1rem; width: 100%;">
                Contact Agent
            </button>
        `);
    }
}

// Contact agent
function contactAgent(propertyId) {
    const property = sampleProperties.find(p => p.id === propertyId);
    alert(`Contacting agent for: ${property?.name || 'Property'}\n\nOur agent will contact you shortly!`);
    closeModal();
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

// Show learn more modal
function showLearnMoreModal() {
    showModal(`
        <h2>About Our Services</h2>
        <p>We offer comprehensive real estate services:</p>
        <ul style="margin: 1rem 0; padding-left: 1.5rem;">
            <li>Property buying and selling assistance</li>
            <li>Professional property valuation</li>
            <li>Market analysis and consulting</li>
            <li>Legal documentation support</li>
            <li>Property management services</li>
        </ul>
        <button class="btn" onclick="showContactModal()" style="margin-top: 1rem; width: 100%;">
            Contact Us
        </button>
    `);
}

// Scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Make functions globally available
window.viewProperty = viewProperty;
window.contactAgent = contactAgent;
window.showContactModal = showContactModal;
window.showLearnMoreModal = showLearnMoreModal;
window.closeModal = closeModal;
window.scrollToSection = scrollToSection;

console.log('AyEstate JavaScript loaded successfully');