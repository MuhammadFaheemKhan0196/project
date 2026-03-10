// Admin Login Functionality
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Simple authentication
    if (username === 'admin' && password === 'admin123') {
        localStorage.setItem('adminLoggedIn', 'true');
        window.location.href = './admin-dashboard.html';
    } else {
        alert('Invalid username or password! Try: admin / admin123');
    }
});

// Check if already logged in
if (localStorage.getItem('adminLoggedIn') === 'true') {
    window.location.href = './admin-dashboard.html';
}