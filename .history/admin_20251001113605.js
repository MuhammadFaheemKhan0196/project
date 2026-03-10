// Check if admin is logged in
if (localStorage.getItem('adminLoggedIn') !== 'true') {
    window.location.href = './admin-login.html';
}

// Firebase imports and configuration
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-storage.js";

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

// Tab Navigation
document.addEventListener('DOMContentLoaded', function() {
    // Tab switching functionality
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
        });
    });
    
    // Load existing properties
    loadProperties();
    
    // Load saved colors
    loadSavedColors();
});

// Property Management Functions
async function loadProperties() {
    try {
        const querySnapshot = await getDocs(collection(db, "items"));
        const propertyList = document.getElementById('propertyList');
        propertyList.innerHTML = '';
        
        querySnapshot.forEach((doc) => {
            const property = doc.data();
            const propertyItem = document.createElement('div');
            propertyItem.className = 'property-item';
            propertyItem.innerHTML = `
                <div class="property-info">
                    <strong>${property.name}</strong>
                    <span>${property.category} - $${property.price}</span>
                </div>
                <div class="property-actions">
                    <button class="btn btn-small btn-danger" onclick="deleteProperty('${doc.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            propertyList.appendChild(propertyItem);
        });
    } catch (error) {
        console.error('Error loading properties:', error);
        alert('Error loading properties: ' + error.message);
    }
}

// Add Property Function
document.getElementById('propertyForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('propertyName').value;
    const category = document.getElementById('propertyCategory').value;
    const price = document.getElementById('propertyPrice').value;
    const imageFile = document.getElementById('propertyImage').files[0];
    
    if (!name || !category || !price || !imageFile) {
        alert('Please fill all fields and select an image!');
        return;
    }
    
    try {
        // Upload image to Firebase Storage
        const storageRef = ref(storage, 'properties/' + Date.now() + '_' + imageFile.name);
        const snapshot = await uploadBytes(storageRef, imageFile);
        const imageUrl = await getDownloadURL(snapshot.ref);
        
        // Add property to Firestore
        await addDoc(collection(db, "items"), {
            name: name,
            category: category,
            price: price,
            image: imageUrl,
            createdAt: new Date()
        });
        
        // Reset form and reload properties
        document.getElementById('propertyForm').reset();
        loadProperties();
        alert('Property added successfully!');
        
    } catch (error) {
        console.error('Error adding property:', error);
        alert('Error adding property: ' + error.message);
    }
});

// Delete Property Function
async function deleteProperty(propertyId) {
    if (confirm('Are you sure you want to delete this property?')) {
        try {
            await deleteDoc(doc(db, "items", propertyId));
            loadProperties();
            alert('Property deleted successfully!');
        } catch (error) {
            console.error('Error deleting property:', error);
            alert('Error deleting property: ' + error.message);
        }
    }
}

// Content Management Functions
function loadContent() {
    const section = document.getElementById('contentSection').value;
    const contentText = document.getElementById('contentText');
    
    // Load current content from localStorage or set default
    const savedContent = localStorage.getItem(section) || getDefaultContent(section);
    contentText.value = savedContent;
}

function getDefaultContent(section) {
    const defaults = {
        'hero-heading': 'Discover Your Dream Home Today',
        'hero-para': 'Find the perfect property that suits your lifestyle. Our real estate service offers unique selling propositions that set us apart from the competition. Find your perfect home today!',
        'discover-heading': 'Find Your Dream Property With Us',
        'discover-para': 'At our real estate agency, we offer a range of services to help you with your property needs. Whether you\'re looking to buy, sell, or get a valuation, our experienced team is here to assist you every step of the way.',
        'innovative-heading': 'Transforming the Real Estate Industry with Excellence',
        'innovative-para': 'At our company, we take pride in our exceptional success rate, having listed thousands of properties, and ensuring client satisfaction is our top priority.'
    };
    
    return defaults[section] || '';
}

function updateContent() {
    const section = document.getElementById('contentSection').value;
    const newContent = document.getElementById('contentText').value;
    
    if (!newContent.trim()) {
        alert('Please enter some content!');
        return;
    }
    
    // Save to localStorage
    localStorage.setItem(section, newContent);
    alert('Content updated successfully! The changes will appear on the main website.');
}

// Color Management Functions
function loadSavedColors() {
    const savedColor = localStorage.getItem('themeColor') || '#B7E08A';
    const colorOptions = document.querySelectorAll('.color-option');
    
    colorOptions.forEach(option => {
        option.classList.remove('active');
        if (option.getAttribute('data-color') === savedColor) {
            option.classList.add('active');
        }
    });
}

document.querySelectorAll('.color-option').forEach(option => {
    option.addEventListener('click', function() {
        document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('active'));
        this.classList.add('active');
    });
});

function applyColorChanges() {
    const selectedColor = document.querySelector('.color-option.active').getAttribute('data-color');
    
    // Save to localStorage
    localStorage.setItem('themeColor', selectedColor);
    
    // Apply to website (this will be used by main website)
    alert(`Theme color changed to ${selectedColor}! The changes will appear on the main website.`);
}

// Image Management Functions
async function uploadImage() {
    const imageType = document.getElementById('imageType').value;
    const imageFile = document.getElementById('newImage').files[0];
    
    if (!imageFile) {
        alert('Please select an image to upload!');
        return;
    }
    
    try {
        const storageRef = ref(storage, `${imageType}/` + Date.now() + '_' + imageFile.name);
        const snapshot = await uploadBytes(storageRef, imageFile);
        const imageUrl = await getDownloadURL(snapshot.ref);
        
        // Save image URL to localStorage for main website to use
        localStorage.setItem(imageType, imageUrl);
        
        document.getElementById('newImage').value = '';
        alert('Image uploaded successfully! The changes will appear on the main website.');
        
    } catch (error) {
        console.error('Error uploading image:', error);
        alert('Error uploading image: ' + error.message);
    }
}

// Admin Utility Functions
function logoutAdmin() {
    localStorage.removeItem('adminLoggedIn');
    window.location.href = './admin-login.html';
}

function goToHomepage() {
    window.location.href = './index.html';
}

// Export functions for global access
window.deleteProperty = deleteProperty;
window.loadContent = loadContent;
window.updateContent = updateContent;
window.applyColorChanges = applyColorChanges;
window.uploadImage = uploadImage;
window.logoutAdmin = logoutAdmin;
window.goToHomepage = goToHomepage;