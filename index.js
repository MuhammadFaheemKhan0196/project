// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    getDocs, 
    onSnapshot,
    doc,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { 
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// Firebase configuration - REPLACE WITH YOUR ACTUAL CONFIG
const firebaseConfig = {
    apiKey: "your-api-key-here",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};

// Initialize Firebase
let app;
let db;
let storage;

try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    storage = getStorage(app);
    console.log('Firebase initialized successfully');
} catch (error) {
    console.error('Firebase initialization error:', error);
    // Fallback to sample data if Firebase fails
    db = null;
    storage = null;
}

// Enhanced sample properties data with more realistic information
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
        featured: true,
        description: 'Stunning beachfront villa with panoramic ocean views and luxury amenities.',
        amenities: ['Infinity Pool', 'Private Beach', 'Smart Home', 'Gourmet Kitchen'],
        status: 'Available'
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
        description: 'Contemporary apartment in the heart of Manhattan with city views.',
        amenities: ['Concierge', 'Gym', 'Rooftop Terrace', 'Secure Parking'],
        status: 'Available'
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
        description: 'Spacious family home in quiet suburban neighborhood.',
        amenities: ['Garden', 'Garage', 'Playroom', 'Patio'],
        status: 'Available'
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
        description: 'Secluded mountain cabin with breathtaking views and modern comforts.',
        amenities: ['Fireplace', 'Hot Tub', 'Hiking Trails', 'Mountain Views'],
        status: 'Available'
    }
];

// Enhanced Firebase functions
class FirebaseService {
    constructor() {
        this.db = db;
        this.storage = storage;
    }

    // Check if Firebase is available
    isAvailable() {
        return this.db !== null;
    }

    // Properties Collection Functions
    async getProperties(limitCount = 12) {
        if (!this.isAvailable()) {
            console.log('Firebase not available, using sample data');
            return sampleProperties.slice(0, limitCount);
        }

        try {
            const propertiesRef = collection(this.db, "properties");
            const q = query(propertiesRef, where("status", "==", "Available"), orderBy("createdAt", "desc"), limit(limitCount));
            const querySnapshot = await getDocs(q);
            
            const properties = [];
            querySnapshot.forEach((doc) => {
                properties.push({ 
                    id: doc.id, 
                    ...doc.data() 
                });
            });
            
            return properties.length > 0 ? properties : sampleProperties.slice(0, limitCount);
        } catch (error) {
            console.error('Error getting properties:', error);
            return sampleProperties.slice(0, limitCount);
        }
    }

    async getFeaturedProperties() {
        if (!this.isAvailable()) {
            return sampleProperties.filter(prop => prop.featured);
        }

        try {
            const propertiesRef = collection(this.db, "properties");
            const q = query(propertiesRef, where("featured", "==", true), where("status", "==", "Available"), limit(6));
            const querySnapshot = await getDocs(q);
            
            const properties = [];
            querySnapshot.forEach((doc) => {
                properties.push({ 
                    id: doc.id, 
                    ...doc.data() 
                });
            });
            
            return properties.length > 0 ? properties : sampleProperties.filter(prop => prop.featured);
        } catch (error) {
            console.error('Error getting featured properties:', error);
            return sampleProperties.filter(prop => prop.featured);
        }
    }

    async getPropertyById(propertyId) {
        if (!this.isAvailable()) {
            return sampleProperties.find(prop => prop.id === propertyId) || sampleProperties[0];
        }

        try {
            const docRef = doc(this.db, "properties", propertyId);
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
                return { id: docSnap.id, ...docSnap.data() };
            } else {
                console.log('Property not found, using sample data');
                return sampleProperties.find(prop => prop.id === propertyId) || sampleProperties[0];
            }
        } catch (error) {
            console.error('Error getting property:', error);
            return sampleProperties.find(prop => prop.id === propertyId) || sampleProperties[0];
        }
    }

    // Contact Form Submission
    async submitContactForm(formData) {
        if (!this.isAvailable()) {
            console.log('Firebase not available, form data:', formData);
            return { success: true, message: 'Form submitted successfully (offline mode)' };
        }

        try {
            const contactsRef = collection(this.db, "contactSubmissions");
            await addDoc(contactsRef, {
                ...formData,
                createdAt: new Date(),
                status: 'new',
                read: false
            });
            
            return { success: true, message: 'Form submitted successfully!' };
        } catch (error) {
            console.error('Error submitting contact form:', error);
            return { success: false, message: 'Error submitting form. Please try again.' };
        }
    }

    // Newsletter Subscription
    async subscribeToNewsletter(email) {
        if (!this.isAvailable()) {
            console.log('Firebase not available, newsletter email:', email);
            return { success: true, message: 'Subscribed successfully (offline mode)' };
        }

        try {
            const newsletterRef = collection(this.db, "newsletterSubscribers");
            await addDoc(newsletterRef, {
                email: email,
                subscribedAt: new Date(),
                active: true
            });
            
            return { success: true, message: 'Subscribed successfully!' };
        } catch (error) {
            console.error('Error subscribing to newsletter:', error);
            return { success: false, message: 'Error subscribing. Please try again.' };
        }
    }

    // Image Upload (for admin panel)
    async uploadImage(file, path = 'properties/') {
        if (!this.isAvailable()) {
            throw new Error('Firebase not available for image upload');
        }

        try {
            const storageRef = ref(this.storage, path + Date.now() + '_' + file.name);
            const snapshot = await uploadBytes(storageRef, file);
            const downloadURL = await getDownloadURL(snapshot.ref);
            
            return { success: true, url: downloadURL };
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        }
    }

    // Real-time listener for properties
    setupPropertiesListener(callback) {
        if (!this.isAvailable()) {
            console.log('Firebase not available for real-time updates');
            return () => {}; // Return empty unsubscribe function
        }

        try {
            const propertiesRef = collection(this.db, "properties");
            const q = query(propertiesRef, where("status", "==", "Available"));
            
            return onSnapshot(q, (snapshot) => {
                const properties = [];
                snapshot.forEach((doc) => {
                    properties.push({ id: doc.id, ...doc.data() });
                });
                
                callback(properties);
            }, (error) => {
                console.error('Real-time listener error:', error);
            });
        } catch (error) {
            console.error('Error setting up real-time listener:', error);
            return () => {};
        }
    }
}

// Create global Firebase service instance
const firebaseService = new FirebaseService();

// Update the existing functions to use the service
async function loadProperties() {
    const container = document.getElementById('propertiesContainer');
    
    if (!container) {
        console.error('Properties container not found');
        return;
    }
    
    // Show loading state
    container.innerHTML = '<div class="loading">Loading properties...</div>';
    
    try {
        const properties = await firebaseService.getProperties(8);
        displayProperties(properties);
        
        // Set up real-time updates if Firebase is available
        if (firebaseService.isAvailable()) {
            firebaseService.setupPropertiesListener((properties) => {
                console.log('Real-time update: Properties refreshed');
                displayProperties(properties);
            });
        }
    } catch (error) {
        console.error('Error loading properties:', error);
        displayProperties(sampleProperties.slice(0, 8));
    }
}

async function loadListingsProperties() {
    const container = document.getElementById('propertiesGrid');
    
    if (!container) {
        console.error('Properties grid container not found');
        return;
    }
    
    // Show loading state
    container.innerHTML = '<div class="loading">Loading properties...</div>';
    
    try {
        const properties = await firebaseService.getProperties(12);
        displayListingsProperties(properties);
        updatePropertyCount(properties.length);
    } catch (error) {
        console.error('Error loading listings properties:', error);
        const properties = sampleProperties.slice(0, 12);
        displayListingsProperties(properties);
        updatePropertyCount(properties.length);
    }
}

// Enhanced contact form handler
async function handleContactFormSubmit(formData) {
    const result = await firebaseService.submitContactForm(formData);
    
    if (result.success) {
        showSuccessMessage('Thank you for your message! We will get back to you within 24 hours.');
        return true;
    } else {
        showError(result.message);
        return false;
    }
}

// Enhanced newsletter subscription
async function handleNewsletterSubscription(email) {
    const result = await firebaseService.subscribeToNewsletter(email);
    
    if (result.success) {
        showSuccessMessage('Thank you for subscribing to our newsletter!');
        return true;
    } else {
        showError(result.message);
        return false;
    }
}

// Update the existing contact form submission in contactUs.js
// Replace the handleFormSubmit function with:
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const formValues = Object.fromEntries(formData.entries());
    
    // Validate all fields
    const isValid = validateForm(formValues);
    
    if (isValid) {
        // Show loading state
        const submitBtn = form.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        try {
            const success = await handleContactFormSubmit(formValues);
            
            if (success) {
                // Reset form
                form.reset();
            }
        } finally {
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }
}

// Make Firebase service globally available
window.firebaseService = firebaseService;
window.handleContactFormSubmit = handleContactFormSubmit;
window.handleNewsletterSubscription = handleNewsletterSubscription;

console.log('Enhanced Firebase configuration loaded successfully')



