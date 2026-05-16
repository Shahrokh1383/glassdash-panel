/**
 * Auth Pages Specific JavaScript
 * GlassDash Authentication Module
 * 
 * Features:
 * - Form validation (Login, Register, Forgot Password, Reset Password)
 * - Password strength indicator
 * - Password visibility toggle (FontAwesome icons)
 * - Social login simulation
 * - Toast notifications
 * - Loading states
 */

document.addEventListener('DOMContentLoaded', function() {
    initAuthModule();
});

/**
 * Auth Module State
 */
const AuthModule = {
    isLoading: false,
    passwordStrength: 0
};

/**
 * Initialize Auth Module
 */
function initAuthModule() {
    initForms();
    initPasswordToggles();
    initPasswordStrength();
    initSocialLogin();
}

/**
 * Initialize Forms
 * Detects all auth forms on the page and attaches appropriate handlers.
 */
function initForms() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener('submit', handleForgotPassword);
    }

    const resetPasswordForm = document.getElementById('resetPasswordForm');
    if (resetPasswordForm) {
        resetPasswordForm.addEventListener('submit', handleResetPassword);
    }
}

/**
 * Handle Login
 */
function handleLogin(e) {
    e.preventDefault();
    
    if (AuthModule.isLoading) return;
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe')?.checked;
    
    if (!validateEmail(email)) {
        showToast('Error', 'Please enter a valid email address', 'error');
        return;
    }
    
    if (password.length < 6) {
        showToast('Error', 'Password must be at least 6 characters', 'error');
        return;
    }
    
    setLoading(true);
    
    setTimeout(() => {
        setLoading(false);
        
        if (rememberMe) {
            localStorage.setItem('rememberedEmail', email);
        } else {
            localStorage.removeItem('rememberedEmail');
        }
        
        showToast('Success', 'Welcome back! Redirecting...', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }, 2000);
}

/**
 * Handle Register
 */
function handleRegister(e) {
    e.preventDefault();
    
    if (AuthModule.isLoading) return;
    
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms')?.checked;
    
    if (fullName.length < 2) {
        showToast('Error', 'Please enter your full name', 'error');
        return;
    }
    
    if (!validateEmail(email)) {
        showToast('Error', 'Please enter a valid email address', 'error');
        return;
    }
    
    if (password.length < 8) {
        showToast('Error', 'Password must be at least 8 characters', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('Error', 'Passwords do not match', 'error');
        return;
    }
    
    if (!agreeTerms) {
        showToast('Error', 'Please agree to the Terms & Conditions', 'error');
        return;
    }
    
    setLoading(true);
    
    setTimeout(() => {
        setLoading(false);
        showToast('Success', 'Account created successfully! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }, 2000);
}

/**
 * Handle Forgot Password
 */
function handleForgotPassword(e) {
    e.preventDefault();
    
    if (AuthModule.isLoading) return;
    
    const email = document.getElementById('email').value.trim();
    
    if (!validateEmail(email)) {
        showToast('Error', 'Please enter a valid email address', 'error');
        return;
    }
    
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        setLoading(false);
        showToast('Success', 'Reset link sent! Check your inbox.', 'success');
    }, 2000);
}

/**
 * Handle Reset Password
 */
function handleResetPassword(e) {
    e.preventDefault();
    
    if (AuthModule.isLoading) return;
    
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password.length < 8) {
        showToast('Error', 'Password must be at least 8 characters', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showToast('Error', 'Passwords do not match', 'error');
        return;
    }
    
    setLoading(true);
    
    // Simulate API call
    setTimeout(() => {
        setLoading(false);
        showToast('Success', 'Password reset successfully! Redirecting...', 'success');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    }, 2000);
}

/**
 * Initialize Password Toggles
 * Works with both <i> and <svg> (FontAwesome), no matter auto-replace setting.
 */
function initPasswordToggles() {
    document.querySelectorAll('.password-toggle').forEach(btn => {
        btn.addEventListener('click', function (e) {
            e.preventDefault();

            const wrapper = this.closest('.password-input-wrapper');
            if (!wrapper) return;

            const input = wrapper.querySelector('input');
            if (!input) return;

            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';

            let icon = this.querySelector('i') || this.querySelector('svg');

            if (icon) {
                if (icon.tagName === 'I') {
                    if (isPassword) {
                        icon.classList.remove('fa-eye');
                        icon.classList.add('fa-eye-slash');
                    } else {
                        icon.classList.remove('fa-eye-slash');
                        icon.classList.add('fa-eye');
                    }
                }
                else if (icon.tagName === 'SVG' && typeof FontAwesome !== 'undefined') {
                    const newIconName = isPassword ? 'eye-slash' : 'eye';
                    FontAwesome.icon(
                        { prefix: 'fas', iconName: newIconName },
                        { element: this }
                    );
                }
            }
        });
    });
}

/**
 * Initialize Password Strength Indicator
 */
function initPasswordStrength() {
    const passwordInput = document.getElementById('password');
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    
    if (!passwordInput || !strengthBar) return;
    
    passwordInput.addEventListener('input', (e) => {
        const password = e.target.value;
        const strength = calculatePasswordStrength(password);
        
        strengthBar.className = 'strength-bar';
        
        if (password.length === 0) {
            strengthText.textContent = 'Password strength';
        } else if (strength < 3) {
            strengthBar.classList.add('weak');
            strengthText.textContent = 'Weak password';
            strengthText.style.color = 'var(--coral)';
        } else if (strength < 5) {
            strengthBar.classList.add('medium');
            strengthText.textContent = 'Medium password';
            strengthText.style.color = 'var(--warning)';
        } else {
            strengthBar.classList.add('strong');
            strengthText.textContent = 'Strong password';
            strengthText.style.color = 'var(--success)';
        }
    });
}

/**
 * Calculate Password Strength
 */
function calculatePasswordStrength(password) {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    return strength;
}

/**
 * Initialize Social Login
 */
function initSocialLogin() {
    const socialButtons = document.querySelectorAll('.btn-social');
    
    socialButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const provider = btn.id.replace('Login', '');
            // Determine if we are on a login or register page
            const isLogin = document.getElementById('loginForm') !== null;
            const action = isLogin ? 'sign in' : 'sign up';
            
            setLoading(true);
            
            setTimeout(() => {
                setLoading(false);
                showToast('Info', `${provider} ${action} coming soon!`, 'info');
            }, 1000);
        });
    });
}

/**
 * Set Loading State
 */
function setLoading(loading) {
    AuthModule.isLoading = loading;
    
    const submitBtn = document.querySelector('.btn-primary-auth');
    if (!submitBtn) return;
    
    if (loading) {
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;
    } else {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
}

/**
 * Validate Email
 */
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Show Toast Notification
 */
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    container.innerHTML = '';
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    const icons = { success: 'check-circle', error: 'x-circle', info: 'info-circle' };
    const colors = { success: '#22c55e', error: '#dc2626', info: '#0ea5e9' };
    
    toast.innerHTML = `
        <div class="toast-icon ${type}" style="background: ${colors[type]}20; color: ${colors[type]}">
            <i class="bi bi-${icons[type]}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;
    
    container.appendChild(toast);
    
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Auto-fill remembered email (only on login page)
window.addEventListener('load', () => {
    const emailInput = document.getElementById('email');
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    
    if (emailInput && rememberedEmail && document.getElementById('loginForm')) {
        emailInput.value = rememberedEmail;
    }
});