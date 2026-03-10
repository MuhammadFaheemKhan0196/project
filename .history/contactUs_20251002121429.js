// Initialize contact page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Contact Page Initialized');
    initializeContactPage();
});

function initializeContactPage() {
    setupEventListeners();
    setupFormValidation();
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
    
    // Form submission
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Real-time form validation
    setupRealTimeValidation();
}

// Setup form validation
function setupFormValidation() {
    const form = document.getElementById('contactForm');
    const inputs = form.querySelectorAll('input, select, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearError);
    });
}

// Setup real-time validation
function setupRealTimeValidation() {
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    
    if (emailInput) {
        emailInput.addEventListener('input', function() {
            if (this.value && !isValidEmail(this.value)) {
                showError('email', 'Please enter a valid email address');
            } else {
                clearError('email');
            }
        });
    }
    
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            if (this.value && !isValidPhone(this.value)) {
                showError('phone', 'Please enter a valid phone number');
            } else {
                clearError('phone');
            }
        });
    }
}

// Handle form submission
function handleFormSubmit(e) {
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
        
        // Simulate API call
        setTimeout(() => {
            // In a real application, this would send the data to your backend
            console.log('Form submitted:', formValues);
            
            // Show success message
            showSuccessMessage();
            
            // Reset form
            form.reset();
            
            // Reset button
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 2000);
    }
}

// Validate form
function validateForm(formData) {
    let isValid = true;
    
    // Validate required fields
    if (!formData.firstName?.trim()) {
        showError('firstName', 'First name is required');
        isValid = false;
    }
    
    if (!formData.lastName?.trim()) {
        showError('lastName', 'Last name is required');
        isValid = false;
    }
    
    if (!formData.email?.trim()) {
        showError('email', 'Email is required');
        isValid = false;
    } else if (!isValidEmail(formData.email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    }
    
    if (!formData.helpType) {
        showError('helpType', 'Please select how we can help you');
        isValid = false;
    }
    
    if (!formData.message?.trim()) {
        showError('message', 'Message is required');
        isValid = false;
    }
    
    if (!formData.terms) {
        showError('terms', 'You must agree to the terms and conditions');
        isValid = false;
    }
    
    // Validate phone if provided
    if (formData.phone && !isValidPhone(formData.phone)) {
        showError('phone', 'Please enter a valid phone number');
        isValid = false;
    }
    
    return isValid;
}

// Validate individual field
function validateField(e) {
    const field = e.target;
    const fieldName = field.name;
    const value = field.value.trim();
    
    switch (fieldName) {
        case 'firstName':
        case 'lastName':
            if (!value) {
                showError(fieldName, 'This field is required');
            } else {
                clearError(fieldName);
            }
            break;
            
        case 'email':
            if (!value) {
                showError(fieldName, 'Email is required');
            } else if (!isValidEmail(value)) {
                showError(fieldName, 'Please enter a valid email address');
            } else {
                clearError(fieldName);
            }
            break;
            
        case 'phone':
            if (value && !isValidPhone(value)) {
                showError(fieldName, 'Please enter a valid phone number');
            } else {
                clearError(fieldName);
            }
            break;
            
        case 'helpType':
            if (!value) {
                showError(fieldName, 'Please select an option');
            } else {
                clearError(fieldName);
            }
            break;
            
        case 'message':
            if (!value) {
                showError(fieldName, 'Message is required');
            } else if (value.length < 10) {
                showError(fieldName, 'Message must be at least 10 characters long');
            } else {
                clearError(fieldName);
            }
            break;
            
        case 'terms':
            if (!field.checked) {
                showError(fieldName, 'You must agree to the terms and conditions');
            } else {
                clearError(fieldName);
            }
            break;
    }
}

// Show error message
function showError(fieldName, message) {
    const errorElement = document.getElementById(`${fieldName}Error`);
    const inputElement = document.getElementById(fieldName);
    
    if (errorElement && inputElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
        inputElement.style.borderColor = '#dc3545';
    }
}

// Clear error message
function clearError(fieldName) {
    const errorElement = document.getElementById(`${fieldName}Error`);
    const inputElement = document.getElementById(fieldName);
    
    if (errorElement && inputElement) {
        errorElement.textContent = '';
        errorElement.style.display = 'none';
        inputElement.style.borderColor = '';
    }
}

// Validate email format
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validate phone format (basic validation)
function isValidPhone(phone) {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
}

// Show success message
function showSuccessMessage() {
    // Create success message element
    const successMsg = document.createElement('div');
    successMsg.className = 'success-message';
    successMsg.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <strong>Thank you for your message!</strong>
        <p>We've received your inquiry and will get back to you within 24 hours.</p>
    `;
    
    // Insert before the form
    const form = document.getElementById('contactForm');
    form.parentNode.insertBefore(successMsg, form);
    successMsg.style.display = 'block';
    
    // Remove success message after 5 seconds
    setTimeout(() => {
        successMsg.style.opacity = '0';
        successMsg.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
            if (successMsg.parentNode) {
                successMsg.parentNode.removeChild(successMsg);
            }
        }, 500);
    }, 5000);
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

// Show contact modal (from navigation)
function showContactModal() {
    showModal(`
        <h2>Contact Information</h2>
        <div style="margin: 1.5rem 0;">
            <p><strong>Email:</strong> hello.ayestate@example.com</p>
            <p><strong>Phone:</strong> (+1) 2345 6789</p>
            <p><strong>Address:</strong> 4140 Parker Rd. Allentown, New Mexico 31134</p>
        </div>
        <p>You can also fill out the contact form on this page for specific inquiries.</p>
        <button class="btn" onclick="closeModal()" style="margin-top: 1rem; width: 100%;">
            Close
        </button>
    `);
}

// Make functions globally available
window.showContactModal = showContactModal;
window.closeModal = closeModal;

console.log('Contact Page JavaScript loaded successfully');