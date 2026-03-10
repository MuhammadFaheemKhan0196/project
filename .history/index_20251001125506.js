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
        name: 'Luxury Oceanfront Villa',
        category: 'Oceanfront',
        price: 2500000,
        image: './images/property1.jpg',
        description: 'Stunning oceanfront villa with panoramic views'
    },
    {
        id: '2',
        name: 'Modern City Apartment',
        category: 'City Center',
        price: 750000,
        image: './images/property2.png.jpg',
        description: 'Contemporary apartment in heart of city'
    },
    {
        id: '3',
        name: 'Family Suburban Home',
        category: 'Suburban',
        price: 550000,
        image: './images/property3.png.jpg',
        description: 'Spacious family home in quiet neighborhood'
    },
    {
        id: '4',
        name: 'Mountain Retreat',
        category: 'Mountain',
        price: 890000,
        image: './images/property4.png.jpg',
        description: 'Beautiful mountain retreat with stunning views'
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
    
    console.log(`Applied theme color: ${savedColor}`);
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
                console.log(`Loaded admin image for: ${imageType}`);
            }
        }
    });
}

// Setup event listeners
function setupEventListeners() {
    // Mobile menu
    const barIcon = document.querySelector('.bar');
    if (barIcon) {
        barIcon.addEventListener('click', function() {
            const navLinks = document.querySelector('.link');
            if (navLinks) {
                navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            }
        });
    }
    
    console.log('All event listeners setup successfully');
}

// Mobile menu functionality
function setupMobileMenu() {
    const barIcon = document.querySelector('.bar');
    const navLinks = document.querySelector('.link');
    
    if (barIcon && navLinks) {
        // Hide menu initially on mobile
        if (window.innerWidth <= 768) {
            navLinks.style.display = 'none';
        }
        
        // Handle window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth > 768) {
                navLinks.style.display = 'flex';
            } else {
                navLinks.style.display = 'none';
            }
        });
    }
}

// View property details
function viewPropertyDetail(propertyId) {
    showModal(`
        <h3>Property Details</h3>
        <p>Property ID: ${propertyId}</p>
        <p>This would show detailed information about the property including full description, location details, amenities, and contact information.</p>
        <button class="btn1" onclick="contactAgent('${propertyId}')" style="margin-top: 15px;">Contact Agent</button>
    `);
}

// Show modal function
function showModal(content) {
    const modalOverlay = document.getElementById('modalOverlay');
    const modalBody = document.getElementById('modalBody');
    
    if (modalOverlay && modalBody) {
        modalBody.innerHTML = content;
        modalOverlay.style.display = 'flex';
    }
}

// Close modal function
function closeModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.style.display = 'none';
    }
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

// Show contact modal
function showContactModal() {
    showModal(`
        <h3>Contact Us</h3>
        <p><strong>Email:</strong> hello.ayestate@example.com</p>
        <p><strong>Phone:</strong> (+1) 2345 6789</p>
        <p><strong>Address:</strong> 4140 Parker Rd. Allentown, New Mexico 31134</p>
        <button class="btn1" onclick="closeModal()" style="margin-top: 15px;">Close</button>
    `);
}

// Show learn more modal
function showLearnMoreModal() {
    showModal(`
        <h3>About Our Services</h3>
        <p>We offer comprehensive real estate services including:</p>
        <ul style="margin: 15px 0; padding-left: 20px;">
            <li>Property buying and selling assistance</li>
            <li>Professional property valuation</li>
            <li>Market analysis and consulting</li>
            <li>Legal documentation support</li>
        </ul>
        <p>Contact us to learn more about how we can help you with your real estate needs.</p>
        <button class="btn1" onclick="showContactModal()" style="margin-top: 15px;">Contact Us</button>
    `);
}

// Show quote modal
function showQuoteModal() {
    showModal(`
        <h3>Get a Custom Quote</h3>
        <p>Contact us for a personalized quote on our real estate services. We'll provide you with a detailed estimate based on your specific requirements.</p>
        <button class="btn1" onclick="showContactModal()" style="margin-top: 15px;">Contact for Quote</button>
    `);
}

// Show project modal
function showProjectModal() {
    showModal(`
        <h3>Start Your Project</h3>
        <p>Let's begin your real estate journey! We'll help you find your dream property and ensure a smooth transaction process.</p>
        <button class="btn1" onclick="showContactModal()" style="margin-top: 15px;">Get Started</button>
    `);
}

// Show FAQ detail
function showFaqDetail(question) {
    showModal(`
        <h3>${question}</h3>
        <p>The property buying process typically involves these steps:</p>
        <ol style="margin: 15px 0; padding-left: 20px;">
            <li>Initial consultation and needs assessment</li>
            <li>Property search and shortlisting</li>
            <li>Property viewings and evaluations</li>
            <li>Offer negotiation and agreement</li>
            <li>Legal documentation and due diligence</li>
            <li>Final closing and property transfer</li>
        </ol>
        <p>Our team guides you through each step to ensure a successful purchase.</p>
        <button class="btn1" onclick="closeModal()" style="margin-top: 15px;">Close</button>
    `);
}

// Show FAQ answer
function showFaqAnswer(question) {
    const answers = {
        "Do you provide property valuation?": "Yes, we offer professional property valuation services to help you determine the accurate market value of your property.",
        "Can we schedule property viewings?": "Absolutely! We can schedule property viewings at your convenience. Contact us to arrange viewings.",
        "What areas do you serve?": "We serve clients nationwide with a focus on major metropolitan areas and popular residential regions.",
        "How long does the process take?": "The timeline varies, but typically the process takes 4-8 weeks from start to finish, depending on various factors."
    };
    
    const answer = answers[question] || "Please contact our support team for more specific information about this question.";
    
    showModal(`
        <h3>${question}</h3>
        <p>${answer}</p>
        <button class="btn1" onclick="closeModal()" style="margin-top: 15px;">Close</button>
    `);
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modalOverlay = document.getElementById('modalOverlay');
    if (event.target === modalOverlay) {
        closeModal();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeModal();
    }
});

// Export functions for global access
window.viewPropertyDetail = viewPropertyDetail;
window.contactAgent = contactAgent;
window.showContactModal = showContactModal;
window.showLearnMoreModal = showLearnMoreModal;
window.showQuoteModal = showQuoteModal;
window.showProjectModal = showProjectModal;
window.closeModal = closeModal;
window.scrollToSection = scrollToSection;
window.showFaqDetail = showFaqDetail;
window.showFaqAnswer = showFaqAnswer;

console.log('AyEstate JavaScript loaded successfully');