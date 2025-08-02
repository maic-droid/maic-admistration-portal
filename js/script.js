// Login Form Handling
document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on the login page
    if (document.getElementById('loginForm')) {
        const loginForm = document.getElementById('loginForm');
        const errorMessage = document.getElementById('errorMessage');
        
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            // Hide previous error
            errorMessage.style.display = 'none';
            
            // Simple validation
            if (!email || !password) {
                errorMessage.textContent = 'Please enter both email and password';
                errorMessage.style.display = 'block';
                return;
            }
            
            // Show loading state
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Logging in...';
            submitBtn.disabled = true;
            
            // Firebase authentication
            signInWithEmailAndPassword(window.auth, email, password)
                .then((userCredential) => {
                    // Signed in successfully
                    const user = userCredential.user;
                    window.location.href = 'dashboard.html';
                })
                .catch((error) => {
                    // Reset button state
                    submitBtn.textContent = originalBtnText;
                    submitBtn.disabled = false;
                    
                    // Handle errors
                    const errorCode = error.code;
                    
                    // Show user-friendly error messages
                    if (errorCode === 'auth/invalid-email') {
                        errorMessage.textContent = 'Invalid email address';
                    } else if (errorCode === 'auth/user-not-found') {
                        errorMessage.textContent = 'No user found with this email';
                    } else if (errorCode === 'auth/wrong-password') {
                        errorMessage.textContent = 'Incorrect password';
                    } else if (errorCode === 'auth/too-many-requests') {
                        errorMessage.textContent = 'Too many failed attempts. Please try again later.';
                    } else {
                        errorMessage.textContent = 'Login failed. Please try again.';
                    }
                    
                    errorMessage.style.display = 'block';
                });
        });
    }
    
    // Dashboard functionality
    if (document.getElementById('profileImg')) {
        const profileImg = document.getElementById('profileImg');
        const profileModal = document.getElementById('profileModal');
        const closeModal = document.getElementById('closeModal');
        const logoutBtn = document.getElementById('logoutBtn');
        
        // Check auth state when dashboard loads
        window.onAuthStateChanged(window.auth, (user) => {
            if (!user) {
                // User is not logged in, redirect to login
                window.location.href = 'login.html';
            } else {
                // Update user info in sidebar
                const adminName = document.querySelector('.admin-name');
                const adminEmail = document.querySelector('.admin-email');
                
                if (user.displayName) adminName.textContent = user.displayName;
                if (user.email) adminEmail.textContent = user.email;
            }
        });
        
        profileImg.addEventListener('click', function() {
            profileModal.style.display = 'flex';
        });
        
        closeModal.addEventListener('click', function() {
            profileModal.style.display = 'none';
        });
        
        // Handle profile picture upload
        const profilePictureInput = document.getElementById('profilePicture');
        profilePictureInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    profileImg.src = event.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
        
        // Logout functionality
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.signOut(window.auth).then(() => {
                window.location.href = 'login.html';
            }).catch((error) => {
                console.error('Logout error:', error);
                alert('Logout failed. Please try again.');
            });
        });
        
        // Close modal when clicking outside
        profileModal.addEventListener('click', function(e) {
            if (e.target === profileModal) {
                profileModal.style.display = 'none';
            }
        });
    }
});