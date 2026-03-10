// Check if admin is logged in
if (localStorage.getItem('adminLoggedIn') !== 'true') {
    window.location.href = './admin-login.html';
}

// Firebase imports and configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    deleteDoc, 
    doc
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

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

// Global variables
let properties = [];
let selectedColor = '#B7E08A';

// Initialize Admin Dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeTabs();
    loadProperties();
    loadSavedColors();
    setupEventListeners();
    updateLastLogin();
    updatePropertyStats();
});

// Tab Navigation
function initializeTabs() {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabContents = document.querySelectorAll('.tab-content');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            switchTab(tabId);
        });
    });
}

// Switch tab function
function switchTab(tabId) {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Remove active class from all
    menuItems.forEach(i => i.classList.remove('active'));
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Add active class to current
    const activeMenuItem = document.querySelector(`[data-tab="${tabId}"]`);
    const activeTab = document.getElementById(tabId);
    
    if (activeMenuItem) activeMenuItem.classList.add('active');
    if (activeTab) activeTab.classList.add('active');
    
    // Refresh data for specific tabs
    if (tabId === 'property-management') {
        loadProperties();
    } else if (tabId === 'content-management') {
        loadContent();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Property form submission
    const propertyForm = document.getElementById('propertyForm');
    if (propertyForm) {
        propertyForm.addEventListener('submit', handlePropertySubmit);
    }
    
    // Color selection
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', handleColorSelection);
    });
}

// Property Management Functions
async function loadProperties() {
    try {
        const propertyList = document.getElementById('propertyList');
        if (!propertyList) return;
        
        propertyList.innerHTML = '<div class="loading-message">Loading properties...</div>';
        
        if (!db) {
            propertyList.innerHTML = '<div class="loading-message">Firebase not available. Using local data.</div>';
            return;
        }
        
        const querySnapshot = await getDocs(collection(db, "items"));
        properties = [];
        propertyList.innerHTML = '';
        
        querySnapshot.forEach((doc) => {
            const property = doc.data();
            properties.push({ id: doc.id, ...property });
            
            const propertyItem = createPropertyItem({ id: doc.id, ...property });
            propertyList.appendChild(propertyItem);
        });
        
        // Update stats
        updatePropertyStats();
        
        if (properties.length === 0) {
            propertyList.innerHTML = '<div class="loading-message">No properties found. Add your first property!</div>';
        }
        
    } catch (error) {
        console.error('Error loading properties:', error);
        const propertyList = document.getElementById('propertyList');
        if (propertyList) {
            propertyList.innerHTML = '<div class="loading-message">Error loading properties. Check Firebase configuration.</div>';
        }
    }
}

function createPropertyItem(property) {
    const propertyItem = document.createElement('div');
    propertyItem.className = 'property-item';
    propertyItem.innerHTML = `
        <div class="property-info">
            <strong>${property.name}</strong>
            <span>${property.category} - $${property.price?.toLocaleString() || '0'}</span>
            ${property.location ? `<small>Location: ${property.location}</small>` : ''}
        </div>
        <div class="property-actions">
            <button class="btn btn-small btn-danger" onclick="deleteProperty('${property.id}')">
                <i class="fas fa-trash"></i> Delete
            </button>
        </div>
    `;
    return propertyItem;
}

async function handlePropertySubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('propertyName').value;
    const category = document.getElementById('propertyCategory').value;
    const price = document.getElementById('propertyPrice').value;
    const location = document.getElementById('propertyLocation').value;
    const description = document.getElementById('propertyDescription').value;
    const image = document.getElementById('propertyImage').value;
    
    if (!name || !category || !price || !image) {
        showNotification('Please fill all required fields!', 'error');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    submitBtn.disabled = true;
    
    try {
        if (!db) {
            throw new Error('Firebase not available');
        }
        
        // Add property to Firestore
        await addDoc(collection(db, "items"), {
            name: name,
            category: category,
            price: parseFloat(price),
            location: location || '',
            description: description || '',
            image: image,
            createdAt: new Date()
        });
        
        // Reset form and reload properties
        document.getElementById('propertyForm').reset();
        loadProperties();
        
        showNotification('Property added successfully!', 'success');
        
    } catch (error) {
        console.error('Error adding property:', error);
        showNotification('Error adding property: ' + error.message, 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function deleteProperty(propertyId) {
    if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
        return;
    }
    
    try {
        if (!db) {
            throw new Error('Firebase not available');
        }
        
        await deleteDoc(doc(db, "items", propertyId));
        loadProperties();
        showNotification('Property deleted successfully!', 'success');
        
    } catch (error) {
        console.error('Error deleting property:', error);
        showNotification('Error deleting property: ' + error.message, 'error');
    }
}

// Add Sample Properties Function
async function addSampleProperties() {
    if (!confirm('This will add 4 sample properties to your database. Continue?')) {
        return;
    }
    
    const sampleProperties = [
        {
            name: "Luxury Oceanfront Villa",
            category: "Oceanfront",
            price: 2500000,
            location: "Malibu, California",
            description: "Stunning oceanfront villa with panoramic views, private beach access, and luxury amenities.",
            image: "./images/property1.jpg"
        },
        {
            name: "Modern City Apartment",
            category: "City Center",
            price: 750000,
            location: "New York, NY",
            description: "Contemporary apartment in the heart of the city with modern finishes and great amenities.",
            image: "./images/property2.png.jpg"
        },
        {
            name: "Family Suburban Home",
            category: "Suburban",
            price: 550000,
            location: "Austin, Texas",
            description: "Spacious family home in quiet neighborhood with great schools and community amenities.",
            image: "./images/property3.png.jpg"
        },
        {
            name: "Mountain Retreat",
            category: "Mountain",
            price: 890000,
            location: "Aspen, Colorado",
            description: "Beautiful mountain retreat with stunning views, perfect for nature lovers.",
            image: "./images/property4.png.jpg"
        }
    ];

    let addedCount = 0;
    let errorCount = 0;
    
    for (const property of sampleProperties) {
        try {
            if (!db) {
                throw new Error('Firebase not available');
            }
            
            await addDoc(collection(db, "items"), {
                ...property,
                createdAt: new Date()
            });
            
            addedCount++;
            console.log(`Added property: ${property.name}`);
            
        } catch (error) {
            console.error('Error adding sample property:', error);
            errorCount++;
        }
    }
    
    if (addedCount > 0) {
        showNotification(`Successfully added ${addedCount} sample properties!`, 'success');
        loadProperties();
    }
    
    if (errorCount > 0) {
        showNotification(`Failed to add ${errorCount} properties. Check Firebase configuration.`, 'error');
    }
}

// Content Management Functions
function loadContent() {
    const section = document.getElementById('contentSection').value;
    const contentText = document.getElementById('contentText');
    const contentPreview = document.getElementById('contentPreview');
    
    // Load current content from localStorage or set default
    const savedContent = localStorage.getItem(section) || getDefaultContent(section);
    contentText.value = savedContent;
    contentPreview.textContent = savedContent;
    
    // Update preview when typing
    contentText.addEventListener('input', function() {
        contentPreview.textContent = this.value;
    });
}

function getDefaultContent(section) {
    const defaults = {
        'hero-heading': 'Discover Your Dream Home Today',
        'hero-para': 'Find the perfect property that suits your lifestyle. Our real estate service offers unique selling propositions that set us apart from the competition.',
        'discover-heading': 'Find Your Dream Property With Us',
        'discover-para': 'At our real estate agency, we offer a range of services to help you with your property needs. Whether you\'re looking to buy, sell, or get a valuation, our experienced team is here to assist you.',
        'innovative-heading': 'Transforming Real Estate with Excellence',
        'innovative-para': 'At our company, we take pride in our exceptional success rate and ensuring client satisfaction is our top priority.',
        'property-heading': 'Properties',
        'property-para': 'Explore our curated list of properties and find your dream home.'
    };
    
    return defaults[section] || 'Content not found.';
}

function updateContent() {
    const section = document.getElementById('contentSection').value;
    const newContent = document.getElementById('contentText').value;
    
    if (!newContent.trim()) {
        showNotification('Please enter some content!', 'error');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem(section, newContent);
    showNotification('Content updated successfully! The changes will appear on the main website.', 'success');
}

// Color Management Functions
function loadSavedColors() {
    const savedColor = localStorage.getItem('themeColor') || '#B7E08A';
    selectedColor = savedColor;
    
    document.querySelectorAll('.color-option').forEach(option => {
        option.classList.remove('active');
        if (option.getAttribute('data-color') === savedColor) {
            option.classList.add('active');
            updateColorPreview(savedColor);
        }
    });
}

function handleColorSelection(e) {
    const colorOption = e.currentTarget;
    const color = colorOption.getAttribute('data-color');
    
    document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('active'));
    colorOption.classList.add('active');
    
    selectedColor = color;
    updateColorPreview(color);
}

function updateColorPreview(color) {
    const previewElement = document.getElementById('colorPreviewElement');
    if (previewElement) {
        previewElement.style.background = color;
        previewElement.style.color = getContrastColor(color);
    }
}

function getContrastColor(hexcolor) {
    hexcolor = hexcolor.replace("#", "");
    const r = parseInt(hexcolor.substr(0, 2), 16);
    const g = parseInt(hexcolor.substr(2, 2), 16);
    const b = parseInt(hexcolor.substr(4, 2), 16);
    const brightness = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    return brightness > 128 ? "#000000" : "#FFFFFF";
}

function applyColorChanges() {
    localStorage.setItem('themeColor', selectedColor);
    showNotification(`Theme color changed to ${selectedColor}! The changes will appear on the main website.`, 'success');
}

// Utility Functions
function updatePropertyStats() {
    const totalProperties = document.getElementById('totalProperties');
    const systemProperties = document.getElementById('systemProperties');
    
    if (totalProperties) {
        totalProperties.textContent = properties.length;
    }
    if (systemProperties) {
        systemProperties.textContent = properties.length;
    }
}

function updateLastLogin() {
    const lastLogin = new Date().toLocaleString();
    localStorage.setItem('lastAdminLogin', lastLogin);
    const lastLoginElement = document.getElementById('lastLogin');
    if (lastLoginElement) {
        lastLoginElement.textContent = lastLogin;
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    if (type === 'success') {
        notification.style.background = '#28a745';
    } else if (type === 'error') {
        notification.style.background = '#dc3545';
    } else {
        notification.style.background = '#17a2b8';
    }
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Admin Actions
function logoutAdmin() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminLoggedIn');
        window.location.href = './admin-login.html';
    }
}

function goToHomepage() {
    window.location.href = './index.html';
}

// Update Firebase status
function updateFirebaseStatus() {
    const statusElement = document.getElementById('firebaseStatus');
    if (statusElement) {
        statusElement.textContent = db ? 'Connected' : 'Not Connected';
        statusElement.style.color = db ? '#28a745' : '#dc3545';
    }
}

// Initialize Firebase status
updateFirebaseStatus();

// Export functions for global access
window.deleteProperty = deleteProperty;
window.loadContent = loadContent;
window.updateContent = updateContent;
window.applyColorChanges = applyColorChanges;
window.addSampleProperties = addSampleProperties;
window.logoutAdmin = logoutAdmin;
window.goToHomepage = goToHomepage;
window.switchTab = switchTab;

console.log('Admin Dashboard loaded successfully');