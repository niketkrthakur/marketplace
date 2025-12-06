// DOM Elements
const signInBtn = document.getElementById('sign-in-btn');
const modal = document.getElementById('sign-in-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalOverlay = document.querySelector('.modal-overlay');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const showSignupLink = document.getElementById('show-signup');
const showLoginLink = document.getElementById('show-login');
const loginFormElement = document.getElementById('login-form-element');
const signupFormElement = document.getElementById('signup-form-element');

// Toggle between login and signup forms
function showLoginForm() {
    loginForm.classList.add('active');
    signupForm.classList.remove('active');
}

function showSignupForm() {
    signupForm.classList.add('active');
    loginForm.classList.remove('active');
}

// Open modal
function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock body scroll
}

// Close modal
function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = ''; // Unlock body scroll
}

// Validate form fields
function validateForm(formType) {
    let isValid = true;
    let email, password;

    if (formType === 'login') {
        email = document.getElementById('login-email').value.trim();
        password = document.getElementById('login-password').value.trim();

        if (!email) {
            showError('login-email', 'Email is required');
            isValid = false;
        } else {
            clearError('login-email');
        }

        if (!password) {
            showError('login-password', 'Password is required');
            isValid = false;
        } else {
            clearError('login-password');
        }
    } else if (formType === 'signup') {
        const name = document.getElementById('signup-name').value.trim();
        email = document.getElementById('signup-email').value.trim();
        password = document.getElementById('signup-password').value.trim();
        const confirmPassword = document.getElementById('signup-confirm-password').value.trim();

        if (!name) {
            showError('signup-name', 'Full name is required');
            isValid = false;
        } else {
            clearError('signup-name');
        }

        if (!email) {
            showError('signup-email', 'Email is required');
            isValid = false;
        } else {
            clearError('signup-email');
        }

        if (!password) {
            showError('signup-password', 'Password is required');
            isValid = false;
        } else if (password.length < 6) {
            showError('signup-password', 'Password must be at least 6 characters');
            isValid = false;
        } else {
            clearError('signup-password');
        }

        if (!confirmPassword) {
            showError('signup-confirm-password', 'Please confirm your password');
            isValid = false;
        } else if (password !== confirmPassword) {
            showError('signup-confirm-password', 'Passwords do not match');
            isValid = false;
        } else {
            clearError('signup-confirm-password');
        }
    }

    return isValid;
}

// Show error message
function showError(inputId, message) {
    const input = document.getElementById(inputId);
    let errorElement = document.getElementById(`${inputId}-error`);

    if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.id = `${inputId}-error`;
        errorElement.className = 'error-message';
        input.parentNode.insertBefore(errorElement, input.nextSibling);
    }

    errorElement.textContent = message;
    errorElement.style.display = 'block';
    input.style.borderColor = '#e74c3c';
}

// Clear error message
function clearError(inputId) {
    const input = document.getElementById(inputId);
    const errorElement = document.getElementById(`${inputId}-error`);

    if (errorElement) {
        errorElement.style.display = 'none';
    }
    input.style.borderColor = '#ddd';
}

// Event Listeners
signInBtn.addEventListener('click', openModal);

closeModalBtn.addEventListener('click', closeModal);

modalOverlay.addEventListener('click', function(e) {
    if (e.target === modalOverlay) {
        closeModal();
    }
});

showSignupLink.addEventListener('click', function(e) {
    e.preventDefault();
    showSignupForm();
});

showLoginLink.addEventListener('click', function(e) {
    e.preventDefault();
    showLoginForm();
});

// Login form submission
loginFormElement.addEventListener('submit', function(e) {
    e.preventDefault();

    if (validateForm('login')) {
        // Get form values
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value.trim();

        // Here you would typically send the data to your server
        console.log('Login attempt:', { email, password });

        // For demo purposes, show success message
        alert('Login successful! (Demo only)');
        closeModal();
    }
});

// Signup form submission
signupFormElement.addEventListener('submit', function(e) {
    e.preventDefault();

    if (validateForm('signup')) {
        // Get form values
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value.trim();

        // Here you would typically send the data to your server
        console.log('Signup attempt:', { name, email, password });

        // For demo purposes, show success message
        alert('Account created successfully! (Demo only)');
        showLoginForm(); // Switch back to login after successful signup
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
    }
});