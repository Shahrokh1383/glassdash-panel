/**
 * Settings Page Specific JavaScript
 */
document.addEventListener('DOMContentLoaded', function() {
    initSettingsModule();
});

/**
 * Settings Module State
 */
const SettingsModule = {
    currentTab: 'profile',
    originalValues: {},
    sessions: [
        { id: 1, name: 'Chrome on MacOS', location: 'San Francisco, CA', time: 'Current session', current: true },
        { id: 2, name: 'Safari on iPhone', location: 'San Francisco, CA', time: '2 hours ago', current: false },
        { id: 3, name: 'Firefox on Windows', location: 'New York, NY', time: '3 days ago', current: false }
    ]
};

/**
 * Initialize Settings Module
 */
function initSettingsModule() {
    initTabNavigation();
    initPasswordToggles();
    initFormHandling();
    initSessionManagement();
    saveOriginalValues();
}

/**
 * Tab Navigation
 */
function initTabNavigation() {
    const navItems = document.querySelectorAll('.settings-nav-item');
    const tabContents = document.querySelectorAll('.settings-tab-content');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetTab = item.dataset.tab;
            
            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            
            // Update active tab content
            tabContents.forEach(tab => {
                tab.classList.remove('active');
                if (tab.id === `${targetTab}-tab`) {
                    tab.classList.add('active');
                }
            });
            
            SettingsModule.currentTab = targetTab;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
}

/**
 * Password Visibility Toggle
 */
function initPasswordToggles() {
    const toggles = document.querySelectorAll('.password-toggle');
    
    toggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const input = toggle.parentElement.querySelector('input');
            const icon = toggle.querySelector('i');
            
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

/**
 * Save Original Form Values
 */
function saveOriginalValues() {
    const inputs = document.querySelectorAll('.form-control-glass');
    inputs.forEach(input => {
        SettingsModule.originalValues[input.id] = input.value;
    });
}

/**
 * Form Handling
 */
function initFormHandling() {
    // Profile Form
    const saveProfileBtn = document.getElementById('saveProfile');
    const cancelProfileBtn = document.getElementById('cancelProfile');
    
    if (saveProfileBtn) {
        saveProfileBtn.addEventListener('click', () => {
            if (validateProfileForm()) {
                saveOriginalValues();
                showToast('Success', 'Profile updated successfully', 'success');
            }
        });
    }
    
    if (cancelProfileBtn) {
        cancelProfileBtn.addEventListener('click', () => {
            restoreOriginalValues();
            showToast('Info', 'Changes discarded', 'info');
        });
    }
    
    // Security Form
    const updatePasswordBtn = document.getElementById('updatePassword');
    const cancelSecurityBtn = document.getElementById('cancelSecurity');
    
    if (updatePasswordBtn) {
        updatePasswordBtn.addEventListener('click', () => {
            if (validatePasswordForm()) {
                clearPasswordFields();
                showToast('Success', 'Password updated successfully', 'success');
            }
        });
    }
    
    if (cancelSecurityBtn) {
        cancelSecurityBtn.addEventListener('click', () => {
            clearPasswordFields();
            showToast('Info', 'Changes discarded', 'info');
        });
    }
}

/**
 * Validate Profile Form
 */
function validateProfileForm() {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    
    if (!firstName || !lastName) {
        showToast('Error', 'Please fill in all required fields', 'error');
        return false;
    }
    
    if (!isValidEmail(email)) {
        showToast('Error', 'Please enter a valid email address', 'error');
        return false;
    }
    
    return true;
}

/**
 * Validate Password Form
 */
function validatePasswordForm() {
    const current = document.getElementById('currentPassword').value;
    const newPass = document.getElementById('newPassword').value;
    const confirm = document.getElementById('confirmPassword').value;
    
    if (!current || !newPass || !confirm) {
        showToast('Error', 'Please fill in all password fields', 'error');
        return false;
    }
    
    if (newPass.length < 8) {
        showToast('Error', 'Password must be at least 8 characters', 'error');
        return false;
    }
    
    if (newPass !== confirm) {
        showToast('Error', 'New passwords do not match', 'error');
        return false;
    }
    
    return true;
}

/**
 * Restore Original Values
 */
function restoreOriginalValues() {
    Object.keys(SettingsModule.originalValues).forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.value = SettingsModule.originalValues[id];
        }
    });
}

/**
 * Clear Password Fields
 */
function clearPasswordFields() {
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

/**
 * Session Management
 */
function initSessionManagement() {
    const revokeButtons = document.querySelectorAll('.btn-revoke');
    
    revokeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const sessionItem = e.target.closest('.session-item');
            const sessionName = sessionItem.querySelector('.session-name').textContent;
            
            if (confirm(`Are you sure you want to revoke access for ${sessionName}?`)) {
                sessionItem.style.opacity = '0';
                sessionItem.style.transform = 'translateX(20px)';
                setTimeout(() => {
                    sessionItem.remove();
                    showToast('Success', `Access revoked for ${sessionName}`, 'success');
                }, 300);
            }
        });
    });
}

/**
 * Email Validation
 */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Show Toast Notification
 */
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    
    const icons = {
        success: 'fa-circle-check',
        error: 'fa-circle-xmark',
        info: 'fa-circle-info'
    };
    
    toast.innerHTML = `
        <div class="toast-icon ${type}">
            <i class="fa-solid ${icons[type] || 'fa-circle-info'}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="fa-solid fa-xmark"></i>
        </button>
    `;
    
    container.appendChild(toast);
    
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}