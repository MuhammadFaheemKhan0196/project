// Initialize about page
document.addEventListener('DOMContentLoaded', function() {
    console.log('About Page Initialized');
    initializeAboutPage();
});

function initializeAboutPage() {
    setupEventListeners();
    setupTeamAnimations();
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
    
    // Team member click handlers
    const teamCards = document.querySelectorAll('.team-card');
    teamCards.forEach(card => {
        card.addEventListener('click', function() {
            const memberName = this.querySelector('h3').textContent;
            const memberRole = this.querySelector('.team-role').textContent;
            const memberBio = this.querySelector('.team-bio').textContent;
            showTeamMemberModal(memberName, memberRole, memberBio);
        });
    });
    
    // View projects button
    const viewProjectsBtn = document.querySelector('.btn-outline');
    if (viewProjectsBtn) {
        viewProjectsBtn.addEventListener('click', function() {
            window.location.href = './Listings.html';
        });
    }
}

// Setup team animations
function setupTeamAnimations() {
    const teamCards = document.querySelectorAll('.team-card');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1
    });
    
    teamCards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Show team member modal
function showTeamMemberModal(name, role, bio) {
    showModal(`
        <div class="team-modal">
            <div class="team-modal-header">
                <h2>${name}</h2>
                <span class="team-modal-role">${role}</span>
            </div>
            <div class="team-modal-content">
                <p>${bio}</p>
                <div class="team-modal-contact">
                    <h3>Contact Information</h3>
                    <p><strong>Email:</strong> ${name.toLowerCase().replace(/\s+/g, '.')}@ayestate.com</p>
                    <p><strong>Phone:</strong> (+1) 2345 6789 ext. ${Math.floor(Math.random() * 100)}</p>
                </div>
                <div class="team-modal-expertise">
                    <h3>Areas of Expertise</h3>
                    <div class="expertise-tags">
                        <span class="expertise-tag">Real Estate</span>
                        <span class="expertise-tag">Investment</span>
                        <span class="expertise-tag">Consulting</span>
                        <span class="expertise-tag">Market Analysis</span>
                    </div>
                </div>
            </div>
            <button class="btn" onclick="contactTeamMember('${name}')" style="width: 100%; margin-top: 1.5rem;">
                <i class="fas fa-envelope"></i> Contact ${name.split(' ')[0]}
            </button>
        </div>
    `);
}

// Contact team member
function contactTeamMember(memberName) {
    alert(`Contacting ${memberName}...\n\nOur team member will get back to you shortly!`);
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
window.showContactModal = showContactModal;
window.closeModal = closeModal;
window.contactTeamMember = contactTeamMember;

console.log('About Page JavaScript loaded successfully');