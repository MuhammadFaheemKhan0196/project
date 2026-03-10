// Properties data for listings page
const listingsProperties = [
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
        featured: true,
        rating: 4.8,
        tags: ['Beachfront', 'Luxury', 'Pool']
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
        featured: true,
        rating: 4.5,
        tags: ['City Center', 'Modern', 'Gym']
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
        featured: true,
        rating: 4.6,
        tags: ['Suburban', 'Family', 'Garden']
    },
    {
        id: '4',
        name: 'Mountain Retreat Cabin',
        location: 'Colorado, USA',
        price: 1200000,
        type: 'Cabin',
        bedrooms: 3,
        bathrooms: 2,
        area: '200m²',
        image: './images/property4.jpg',
        featured: false,
        rating: 4.9,
        tags: ['Mountain', 'Secluded', 'Nature']
    },
    {
        id: '5',
        name: 'Downtown Loft',
        location: 'Chicago, USA',
        price: 650000,
        type: 'Loft',
        bedrooms: 1,
        bathrooms: 1,
        area: '80m²',
        image: './images/property5.jpg',
        featured: false,
        rating: 4.3,
        tags: ['Downtown', 'Modern', 'Loft']
    },
    {
        id: '6',
        name: 'Lakeside Cottage',
        location: 'Michigan, USA',
        price: 750000,
        type: 'Cottage',
        bedrooms: 2,
        bathrooms: 1,
        area: '150m²',
        image: './images/property6.jpg',
        featured: false,
        rating: 4.7,
        tags: ['Lakeside', 'Cottage', 'Nature']
    },
    {
        id: '7',
        name: 'Penthouse Suite',
        location: 'Miami, USA',
        price: 3200000,
        type: 'Penthouse',
        bedrooms: 3,
        bathrooms: 3,
        area: '300m²',
        image: './images/property7.jpg',
        featured: true,
        rating: 4.9,
        tags: ['Penthouse', 'Luxury', 'Ocean View']
    },
    {
        id: '8',
        name: 'Country Estate',
        location: 'Virginia, USA',
        price: 1800000,
        type: 'Estate',
        bedrooms: 5,
        bathrooms: 4,
        area: '500m²',
        image: './images/property8.jpg',
        featured: false,
        rating: 4.8,
        tags: ['Country', 'Estate', 'Spacious']
    },
    {
        id: '9',
        name: 'Urban Studio',
        location: 'San Francisco, USA',
        price: 450000,
        type: 'Studio',
        bedrooms: 1,
        bathrooms: 1,
        area: '50m²',
        image: './images/property9.jpg',
        featured: false,
        rating: 4.2,
        tags: ['Urban', 'Studio', 'Central']
    },
    {
        id: '10',
        name: 'Beach House',
        location: 'California, USA',
        price: 1500000,
        type: 'House',
        bedrooms: 3,
        bathrooms: 2,
        area: '220m²',
        image: './images/property10.jpg',
        featured: true,
        rating: 4.7,
        tags: ['Beach', 'Modern', 'Ocean View']
    },
    {
        id: '11',
        name: 'Mountain Villa',
        location: 'Switzerland',
        price: 2800000,
        type: 'Villa',
        bedrooms: 4,
        bathrooms: 3,
        area: '350m²',
        image: './images/property11.jpg',
        featured: true,
        rating: 4.9,
        tags: ['Mountain', 'Luxury', 'Ski']
    },
    {
        id: '12',
        name: 'City Townhouse',
        location: 'Boston, USA',
        price: 950000,
        type: 'Townhouse',
        bedrooms: 3,
        bathrooms: 2,
        area: '180m²',
        image: './images/property12.jpg',
        featured: false,
        rating: 4.4,
        tags: ['City', 'Townhouse', 'Historic']
    }
];

// Initialize listings page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Listings Page Initialized');
    initializeListings();
});

function initializeListings() {
    loadListingsProperties();
    setupEventListeners();
    setupFilters();
    setupViewToggle();
}

// Load and display properties
function loadListingsProperties() {
    const container = document.getElementById('propertiesGrid');
    
    if (!container) {
        console.error('Properties grid container not found');
        return;
    }
    
    // Show loading state
    container.innerHTML = '<div class="loading">Loading properties...</div>';
    
    // Simulate API call delay
    setTimeout(() => {
        displayListingsProperties(listingsProperties);
    }, 1000);
}

function displayListingsProperties(properties) {
    const container = document.getElementById('propertiesGrid');
    
    if (!container) return;
    
    if (properties.length === 0) {
        container.innerHTML = '<div class="loading">No properties match your filters.</div>';
        return;
    }
    
    container.innerHTML = properties.map(property => `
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
                    <div class="feature">
                        <i class="fas fa-star"></i>
                        ${property.rating}
                    </div>
                </div>
                <button class="btn" onclick="viewProperty('${property.id}')">
                    View Details
                </button>
            </div>
        </div>
    `).join('');
    
    // Update property count
    updatePropertyCount(properties.length);
}

// Update property count in header
function updatePropertyCount(count) {
    const countElement = document.querySelector('.header-text p');
    if (countElement) {
        countElement.textContent = `Showing 1 - ${count} Properties`;
    }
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
    
    // Sort functionality
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            sortProperties(this.value);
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

// Setup filters
function setupFilters() {
    const filterGroups = document.querySelectorAll('.filter-group h4');
    
    filterGroups.forEach(header => {
        header.addEventListener('click', function() {
            const options = this.nextElementSibling;
            const icon = this.querySelector('i');
            
            // Toggle options visibility
            options.style.display = options.style.display === 'none' ? 'block' : 'none';
            
            // Rotate icon
            icon.style.transform = options.style.display === 'none' ? 'rotate(0deg)' : 'rotate(180deg)';
        });
    });
    
    // Filter checkboxes
    const checkboxes = document.querySelectorAll('.filter-checkbox input');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
    
    // Price presets
    const pricePresets = document.querySelectorAll('.price-preset');
    pricePresets.forEach(preset => {
        preset.addEventListener('click', function() {
            // Remove active class from all presets
            pricePresets.forEach(p => p.classList.remove('active'));
            // Add active class to clicked preset
            this.classList.add('active');
            applyFilters();
        });
    });
}

// Setup view toggle
function setupViewToggle() {
    const viewBtns = document.querySelectorAll('.view-btn');
    const propertiesGrid = document.getElementById('propertiesGrid');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const viewType = this.getAttribute('data-view');
            
            // Update active button
            viewBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Update grid view
            if (propertiesGrid) {
                if (viewType === 'list') {
                    propertiesGrid.classList.add('list-view');
                } else {
                    propertiesGrid.classList.remove('list-view');
                }
            }
        });
    });
}

// Apply filters
function applyFilters() {
    let filteredProperties = [...listingsProperties];
    
    // Get active filters
    const activeFilters = {
        category: [],
        location: [],
        features: []
    };
    
    // Collect checkbox values
    const checkboxes = document.querySelectorAll('.filter-checkbox input:checked');
    checkboxes.forEach(checkbox => {
        const name = checkbox.getAttribute('name');
        const value = checkbox.value;
        
        if (name === 'category') {
            activeFilters.category.push(value);
        } else if (name === 'location') {
            activeFilters.location.push(value);
        } else {
            activeFilters.features.push(value);
        }
    });
    
    // Apply category filter
    if (activeFilters.category.length > 0) {
        filteredProperties = filteredProperties.filter(property => 
            activeFilters.category.includes(property.type.toLowerCase())
        );
    }
    
    // Apply location filter (simplified)
    if (activeFilters.location.length > 0) {
        filteredProperties = filteredProperties.filter(property => 
            activeFilters.location.some(location => 
                property.location.toLowerCase().includes(location)
            )
        );
    }
    
    // Display filtered results
    displayListingsProperties(filteredProperties);
}

// Sort properties
function sortProperties(sortBy) {
    let sortedProperties = [...listingsProperties];
    
    switch (sortBy) {
        case 'price-low':
            sortedProperties.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sortedProperties.sort((a, b) => b.price - a.price);
            break;
        case 'newest':
            // For demo, sort by ID (assuming higher ID = newer)
            sortedProperties.sort((a, b) => b.id - a.id);
            break;
        default:
            // Relevant (default) - keep original order
            break;
    }
    
    displayListingsProperties(sortedProperties);
}

// View property details
function viewProperty(propertyId) {
    const property = listingsProperties.find(p => p.id === propertyId);
    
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
            <p><strong>Rating:</strong> ${property.rating} ⭐</p>
            <div style="margin: 1rem 0;">
                <strong>Features:</strong>
                <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">
                    ${property.tags.map(tag => `<span style="background: var(--primary-color); padding: 4px 8px; border-radius: 12px; font-size: 0.8rem;">${tag}</span>`).join('')}
                </div>
            </div>
            <button class="btn" onclick="contactAgent('${property.id}')" style="margin-top: 1rem; width: 100%;">
                Contact Agent
            </button>
        `);
    }
}

// Contact agent
function contactAgent(propertyId) {
    const property = listingsProperties.find(p => p.id === propertyId);
    alert(`Contacting agent for: ${property?.name || 'Property'}\n\nOur agent will contact you shortly with more details!`);
    closeModal();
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
window.viewProperty = viewProperty;
window.contactAgent = contactAgent;
window.showContactModal = showContactModal;
window.closeModal = closeModal;

console.log('Listings JavaScript loaded successfully');