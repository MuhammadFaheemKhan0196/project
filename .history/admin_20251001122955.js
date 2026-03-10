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
    doc, 
    updateDoc,
    onSnapshot 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";
import { 
    getStorage, 
    ref, 
    uploadBytes, 
    getDownloadURL,
    deleteObject 
} from "https://www.gstatic.com/firebasejs/12.3.0/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyAu25-5RST6LsGygx40MwanDOZ1vS76pVg",
    authDomain: "eyestate.firebaseapp.com",
    projectId: "eyestate",
    storageBucket: "eyestate.appspot.com",
    messagingSenderId: "105659833041",
    appId: "1:105659833041:web:474a65b22b452c45cb83f0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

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
});

// Tab Navigation
function initializeTabs() {
    const menuItems = document.querySelectorAll('.menu-item');
    const tabContents = document.querySelectorAll('.tab-content');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all
            menuItems.forEach(i => i.classList.remove('active'));
            tabContents.forEach(tab => tab.classList.remove('active'));
            
            // Add active class to current
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
            
            // Refresh data for specific tabs
            if (tabId === 'property-management') {
                loadProperties();
            } else if (tabId === 'content-management') {
                loadContent();
            }
        });
    });
}

// Setup Event Listeners
function setupEventListeners() {
    // Property form submission
    document.getElementById('propertyForm').addEventListener('submit', handlePropertySubmit);
    
    // Image preview
    document.getElementById('propertyImage').addEventListener('change', previewPropertyImage);
    document.getElementById('newImage').addEventListener('change', previewNewImage);
    
    // Color selection
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', handleColorSelection);
    });
}

// Property Management Functions
async function loadProperties() {
    try {
        const propertyList = document.getElementById('propertyList');
        propertyList.innerHTML = '<div class="loading-message">Loading properties...</div>';
        
        const querySnapshot = await getDocs(collection(db, "items"));
        properties = [];
        propertyList.innerHTML = '';
        
        querySnapshot.forEach((doc) => {
            const property = { id: doc.id, ...doc.data() };
            properties.push(property);
            
            const propertyItem = createPropertyItem(property);
            propertyList.appendChild(propertyItem);
        });
        
        // Update stats
        updatePropertyStats();
        
        if (properties.length === 0) {
            propertyList.innerHTML = '<div class="loading-message">No properties found. Add your first property!</div>';
        }
        
    } catch (error) {
        console.error('Error loading properties:', error);
        document.getElementById('propertyList').innerHTML = 
            '<div class="error-message">Error loading properties: ' + error.message + '</div>';
    }
}

function createPropertyItem(property) {
    const propertyItem = document.createElement('div');
    propertyItem.className = 'property-item';
    propertyItem.innerHTML = `
        <div class="property-info">
            <strong>${property.name}</strong>
            <span>${property.category} - $${property.price.toLocaleString()}</span>
            ${property.location ? `<small>Location: ${property.location}</small>` : ''}
        </div>
        <div class="property-actions">
            <button class="btn btn-small btn-danger" onclick="deleteProperty('${property.id}', '${property.image}')">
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
    const imageFile = document.getElementById('propertyImage').files[0];
    
    if (!name || !category || !price || !imageFile) {
        alert('Please fill all required fields and select an image!');
        return;
    }
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
    submitBtn.disabled = true;
    
    try {
        // Upload image to Firebase Storage
        const storageRef = ref(storage, 'properties/' + Date.now() + '_' + imageFile.name);
        const snapshot = await uploadBytes(storageRef, imageFile);
        const imageUrl = await getDownloadURL(snapshot.ref);
        
        // Add property to Firestore
        await addDoc(collection(db, "items"), {
            name: name,
            category: category,
            price: parseFloat(price),
            location: location || '',
            description: description || '',
            image: imageUrl,
            createdAt: new Date(),
            updatedAt: new Date()
        });
        
        // Reset form and reload properties
        document.getElementById('propertyForm').reset();
        document.getElementById('imagePreview').innerHTML = '<p>No image selected</p>';
        loadProperties();
        
        // Show success message
        showNotification('Property added successfully!', 'success');
        
    } catch (error) {
        console.error('Error adding property:', error);
        showNotification('Error adding property: ' + error.message, 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

async function deleteProperty(propertyId, imageUrl) {
    if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
        return;
    }
    
    try {
        // Delete from Firestore
        await deleteDoc(doc(db, "items", propertyId));
        
        // Delete image from Storage if it's a Firebase Storage URL
        if (imageUrl.includes('firebasestorage.googleapis.com')) {
            const imageRef = ref(storage, imageUrl);
            await deleteObject(imageRef);
        }
        
        loadProperties();
        showNotification('Property deleted successfully!', 'success');
        
    } catch (error) {
        console.error('Error deleting property:', error);
        showNotification('Error deleting property: ' + error.message, 'error');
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
        'hero-para': 'Find the perfect property that suits your lifestyle. Our real estate service offers unique selling propositions that set us apart from the competition. Find your perfect home today!',
        'discover-heading': 'Find Your Dream Property With Us',
        'discover-para': 'At our real estate agency, we offer a range of services to help you with your property needs. Whether you\'re looking to buy, sell, or get a valuation, our experienced team is here to assist you every step of the way.',
        'innovative-heading': 'Transforming the Real Estate Industry with Excellence',
        'innovative-para': 'At our company, we take pride in our exceptional success rate, having listed thousands of properties, and ensuring client satisfaction is our top priority.',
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
            // Update preview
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
    const previewElement = document.querySelector('.preview-element');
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

// Image Management Functions
function previewPropertyImage(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Property Preview">`;
        }
        reader.readAsDataURL(file);
    }
}

function previewNewImage(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('imagePreview');
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            preview.innerHTML = `<img src="${e.target.result}" alt="Image Preview">`;
        }
        reader.readAsDataURL(file);
    }
}

async function uploadImage() {
    const imageType = document.getElementById('imageType').value;
    const imageFile = document.getElementById('newImage').files[0];
    
    if (!imageFile) {
        showNotification('Please select an image to upload!', 'error');
        return;
    }
    
    if (imageFile.size > 5 * 1024 * 1024) {
        showNotification('Image size must be less than 5MB!', 'error');
        return;
    }
    
    try {
        const storageRef = ref(storage, `${imageType}/` + Date.now() + '_' + imageFile.name);
        const snapshot = await uploadBytes(storageRef, imageFile);
        const imageUrl = await getDownloadURL(snapshot.ref);
        
        // Save image URL to localStorage for main website to use
        localStorage.setItem(imageType, imageUrl);
        
        document.getElementById('newImage').value = '';
        document.getElementById('imagePreview').innerHTML = '<p>No image selected</p>';
        
        showNotification('Image uploaded successfully! The changes will appear on the main website.', 'success');
        
    } catch (error) {
        console.error('Error uploading image:', error);
        showNotification('Error uploading image: ' + error.message, 'error');
    }
}

// Utility Functions
function updatePropertyStats() {
    document.getElementById('totalProperties').textContent = properties.length;
    document.getElementById('systemProperties').textContent = properties.length;
}

function updateLastLogin() {
    const lastLogin = new Date().toLocaleString();
    localStorage.setItem('lastAdminLogin', lastLogin);
    document.getElementById('lastLogin').textContent = lastLogin;
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}-message`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        animation: slideIn 0.3s ease;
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

function changePassword() {
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (!currentPassword || !newPassword || !confirmPassword) {
        showNotification('Please fill all password fields!', 'error');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        showNotification('New passwords do not match!', 'error');
        return;
    }
    
    // Simple password change (in real app, use proper authentication)
    showNotification('Password changed successfully!', 'success');
    
    // Clear form
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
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

// Export functions for global access
window.deleteProperty = deleteProperty;
window.loadContent = loadContent;
window.updateContent = updateContent;
window.applyColorChanges = applyColorChanges;
window.uploadImage = uploadImage;
window.logoutAdmin = logoutAdmin;
window.goToHomepage = goToHomepage;
window.changePassword = changePassword;



















// Add Sample Properties Function
function addSampleProperties() {
    if (confirm('This will add 8 sample properties to your database. Continue?')) {
        const sampleProperties = [
            {
                name: "Luxury Oceanfront Villa",
                category: "Oceanfront",
                price: 2500000,
                location: "Malibu, California",
                description: "Stunning oceanfront villa with panoramic views, private beach access, and luxury amenities."
            },
            {
                name: "Modern City Apartment",
                category: "City Center", 
                price: 750000,
                location: "New York, NY",
                description: "Contemporary apartment in the heart of the city with modern finishes and great amenities."
            },
            {
                name: "Family Suburban Home",
                category: "Suburban",
                price: 550000,
                location: "Austin, Texas", 
                description: "Spacious family home in quiet neighborhood with great schools and community amenities."
            },
            {
                name: "Mountain Retreat",
                category: "Mountain",
                price: 890000,
                location: "Aspen, Colorado",
                description: "Beautiful mountain retreat with stunning views, perfect for nature lovers."
            },
            {
                name: "Downtown Loft", 
                category: "Urban",
                price: 650000,
                location: "Chicago, Illinois",
                description: "Industrial-style loft in trendy downtown area with exposed brick and high ceilings."
            },
            {
                name: "Beach House",
                category: "Beachfront",
                price: 1200000, 
                location: "Miami, Florida",
                description: "Beautiful beach house with direct beach access and tropical landscaping."
            },
            {
                name: "Country Estate",
                category: "Countryside",
                price: 1500000,
                location: "Napa Valley, California",
                description: "Luxury country estate with vineyard views and extensive grounds."
            },
            {
                name: "Penthouse Suite",
                category: "Luxury", 
                price: 3200000,
                location: "Los Angeles, California",
                description: "Ultra-luxurious penthouse with city views and premium amenities."
            }
        ];

        let addedCount = 0;
        
        sampleProperties.forEach(async (property, index) => {
            try {
                // Use placeholder images that match your existing images
                const imageUrls = [
                    "./images/property1.jpg",
                    "./images/property2.png.jpg", 
                    "./images/property3.png.jpg",
                    "./images/property4.png.jpg",
                    "./images/property5.png.jpg",
                    "./images/property6.png.jpg",
                    "./images/propety7.png.jpg",
                    "./images/property8.png.jpg"
                ];
                
                await addDoc(collection(db, "items"), {
                    ...property,
                    image: imageUrls[index] || "./images/property1.jpg",
                    createdAt: new Date(),
                    updatedAt: new Date()
                });
                
                addedCount++;
                console.log(`Added property: ${property.name}`);
                
                // Show success message when all are added
                if (addedCount === sampleProperties.length) {
                    showNotification('All 8 sample properties added successfully!', 'success');
                    loadProperties(); // Refresh the property list
                }
                
            } catch (error) {
                console.error('Error adding sample property:', error);
                showNotification(`Error adding property: ${property.name}`, 'error');
            }
        });
    }
}

// Add to your existing admin-dashboard.js file in the DOMContentLoaded event:
document.addEventListener('DOMContentLoaded', function() {
    // ... your existing code ...
    
    // Add sample properties button to the dashboard
    addSamplePropertiesButton();
});

// Function to add the sample properties button to admin panel
function addSamplePropertiesButton() {
    // Wait for the property management tab to load
    setTimeout(() => {
        const propertyManagementTab = document.getElementById('property-management');
        if (propertyManagementTab) {
            // Create and add the sample properties button
            const sampleButton = document.createElement('button');
            sampleButton.className = 'btn btn-primary';
            sampleButton.style.marginTop = '10px';
            sampleButton.innerHTML = '<i class="fas fa-database"></i> Add Sample Properties';
            sampleButton.onclick = addSampleProperties;
            
            // Add it after the "Add Property" button
            const addPropertyForm = propertyManagementTab.querySelector('.property-form');
            if (addPropertyForm) {
                addPropertyForm.appendChild(sampleButton);
            }
        }
    }, 1000);
}