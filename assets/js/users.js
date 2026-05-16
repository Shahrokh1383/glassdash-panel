/**
 * Users Page Specific JavaScript
 * GlassDash Users Management Module
 * 
 * Features:
 * - CRUD operations for users
 * - Real-time search
 * - Pagination
 * - Modal management
 * - Toast notifications
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize Users Module
    initUsersModule();
});

/**
 * Users Module State
 */
const UsersModule = {
    users: [],
    filteredUsers: [],
    currentPage: 1,
    itemsPerPage: 8,
    editingUserId: null,
    
    // Sample data - In production, this would come from an API
    sampleUsers: [
        { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Administrator', status: 'Active', joined: 'Jan 15, 2024', lastActive: '2 mins ago', avatar: 'JD', color: 'emerald' },
        { id: 2, name: 'Anna Smith', email: 'anna@example.com', role: 'Editor', status: 'Active', joined: 'Feb 22, 2024', lastActive: '15 mins ago', avatar: 'AS', color: 'gold' },
        { id: 3, name: 'Mike Johnson', email: 'mike@example.com', role: 'User', status: 'Away', joined: 'Mar 10, 2024', lastActive: '2 hours ago', avatar: 'MJ', color: 'emerald' },
        { id: 4, name: 'Emily White', email: 'emily@example.com', role: 'Moderator', status: 'Active', joined: 'Apr 5, 2024', lastActive: '30 mins ago', avatar: 'EW', color: 'coral' },
        { id: 5, name: 'Robert Brown', email: 'robert@example.com', role: 'User', status: 'Offline', joined: 'May 18, 2024', lastActive: '3 days ago', avatar: 'RB', color: 'slate' },
        { id: 6, name: 'Sarah Lee', email: 'sarah@example.com', role: 'Editor', status: 'Active', joined: 'Jun 8, 2024', lastActive: '5 mins ago', avatar: 'SL', color: 'amber' },
        { id: 7, name: 'David Kim', email: 'david@example.com', role: 'User', status: 'Active', joined: 'Jul 22, 2024', lastActive: '1 hour ago', avatar: 'DK', color: 'blue' },
        { id: 8, name: 'Lisa Martinez', email: 'lisa@example.com', role: 'Moderator', status: 'Away', joined: 'Aug 14, 2024', lastActive: '4 hours ago', avatar: 'LM', color: 'rose' },
        { id: 9, name: 'James Wilson', email: 'james@example.com', role: 'User', status: 'Active', joined: 'Sep 1, 2024', lastActive: '10 mins ago', avatar: 'JW', color: 'purple' },
        { id: 10, name: 'Maria Garcia', email: 'maria@example.com', role: 'Editor', status: 'Active', joined: 'Sep 15, 2024', lastActive: '25 mins ago', avatar: 'MG', color: 'emerald' },
        { id: 11, name: 'Thomas Anderson', email: 'thomas@example.com', role: 'Administrator', status: 'Active', joined: 'Oct 1, 2024', lastActive: 'Just now', avatar: 'TA', color: 'gold' },
        { id: 12, name: 'Jennifer Taylor', email: 'jennifer@example.com', role: 'User', status: 'Offline', joined: 'Oct 20, 2024', lastActive: '1 day ago', avatar: 'JT', color: 'coral' }
    ]
};

/**
 * Initialize Users Module
 */
function initUsersModule() {
    // Load initial data
    UsersModule.users = [...UsersModule.sampleUsers];
    UsersModule.filteredUsers = [...UsersModule.users];
    
    // Initialize components
    renderUsersTable();
    initSearch();
    initModal();
    initForm();
    initExport();
}

/**
 * Render Users Table with Pagination
 */
function renderUsersTable() {
    const tbody = document.getElementById('usersTableBody');
    const pagination = document.getElementById('pagination');
    
    if (!tbody) return;
    
    // Calculate pagination
    const startIndex = (UsersModule.currentPage - 1) * UsersModule.itemsPerPage;
    const endIndex = startIndex + UsersModule.itemsPerPage;
    const paginatedUsers = UsersModule.filteredUsers.slice(startIndex, endIndex);
    
    // Clear existing content
    tbody.innerHTML = '';
    
    if (paginatedUsers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-state">
                        <i class="bi bi-people"></i>
                        <h4>No users found</h4>
                        <p>Try adjusting your search criteria</p>
                    </div>
                </td>
            </tr>
        `;
    } else {
        paginatedUsers.forEach(user => {
            const row = createUserRow(user);
            tbody.appendChild(row);
        });
    }
    
    // Render pagination
    renderPagination();
}

/**
 * Create User Table Row
 */
function createUserRow(user) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>
            <div class="user-cell">
                <div class="user-cell-avatar avatar-${user.color}">${user.avatar}</div>
                <div class="user-cell-info">
                    <span class="user-cell-name">${user.name}</span>
                    <span class="user-cell-email">${user.email}</span>
                </div>
            </div>
        </td>
        <td>
            <span class="role-badge">${user.role}</span>
        </td>
        <td>
            <span class="status-badge ${user.status.toLowerCase()}">${user.status}</span>
        </td>
        <td>${user.joined}</td>
        <td>${user.lastActive}</td>
        <td>
            <div class="action-cell">
                <button class="btn-action edit" onclick="editUser(${user.id})" title="Edit">
                    <i class="fa-solid fa-pencil"></i>
                </button>
                <button class="btn-action delete" onclick="deleteUser(${user.id})" title="Delete">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        </td>
    `;
    return tr;
}

/**
 * Render Pagination Controls
 */
function renderPagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(UsersModule.filteredUsers.length / UsersModule.itemsPerPage);
    const startItem = (UsersModule.currentPage - 1) * UsersModule.itemsPerPage + 1;
    const endItem = Math.min(UsersModule.currentPage * UsersModule.itemsPerPage, UsersModule.filteredUsers.length);
    
    let paginationHTML = `
        <div class="pagination-info">
            Showing ${startItem}-${endItem} of ${UsersModule.filteredUsers.length} users
        </div>
        <div class="pagination-controls">
    `;
    
    // Previous button
    paginationHTML += `
        <button class="pagination-btn" onclick="changePage(${UsersModule.currentPage - 1})" 
            ${UsersModule.currentPage === 1 ? 'disabled' : ''}>
            <i class="bi bi-chevron-left"></i>
        </button>
    `;
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, UsersModule.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage < maxVisiblePages - 1) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    if (startPage > 1) {
        paginationHTML += `<button class="pagination-btn" onclick="changePage(1)">1</button>`;
        if (startPage > 2) {
            paginationHTML += `<span class="pagination-btn" style="cursor: default;">...</span>`;
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <button class="pagination-btn ${i === UsersModule.currentPage ? 'active' : ''}" 
                onclick="changePage(${i})">${i}</button>
        `;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHTML += `<span class="pagination-btn" style="cursor: default;">...</span>`;
        }
        paginationHTML += `<button class="pagination-btn" onclick="changePage(${totalPages})">${totalPages}</button>`;
    }
    
    // Next button
    paginationHTML += `
        <button class="pagination-btn" onclick="changePage(${UsersModule.currentPage + 1})" 
            ${UsersModule.currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}>
            <i class="bi bi-chevron-right"></i>
        </button>
    `;
    
    paginationHTML += '</div>';
    pagination.innerHTML = paginationHTML;
}

/**
 * Change Page
 */
function changePage(page) {
    const totalPages = Math.ceil(UsersModule.filteredUsers.length / UsersModule.itemsPerPage);
    if (page < 1 || page > totalPages) return;
    
    UsersModule.currentPage = page;
    renderUsersTable();
    
    // Smooth scroll to top of table
    document.querySelector('.users-table-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Initialize Search Functionality
 */
function initSearch() {
    const searchInput = document.getElementById('userSearch');
    if (!searchInput) return;
    
    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            performSearch(e.target.value);
        }, 300);
    });
}

/**
 * Perform Search
 */
function performSearch(query) {
    const lowerQuery = query.toLowerCase().trim();
    
    if (!lowerQuery) {
        UsersModule.filteredUsers = [...UsersModule.users];
    } else {
        UsersModule.filteredUsers = UsersModule.users.filter(user => 
            user.name.toLowerCase().includes(lowerQuery) ||
            user.email.toLowerCase().includes(lowerQuery) ||
            user.role.toLowerCase().includes(lowerQuery)
        );
    }
    
    UsersModule.currentPage = 1;
    renderUsersTable();
}

/**
 * Initialize Modal
 */
function initModal() {
    const modal = document.getElementById('userModal');
    const addBtn = document.getElementById('addUserBtn');
    const closeBtn = document.getElementById('modalClose');
    const cancelBtn = document.getElementById('cancelBtn');
    
    if (addBtn) {
        addBtn.addEventListener('click', () => openModal());
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
    
    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    
    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

/**
 * Open Modal (Add or Edit)
 */
function openModal(userId = null) {
    const modal = document.getElementById('userModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('userForm');
    
    UsersModule.editingUserId = userId;
    
    if (userId) {
        const user = UsersModule.users.find(u => u.id === userId);
        if (!user) return;
        
        modalTitle.textContent = 'Edit User';
        document.getElementById('userId').value = user.id;
        document.getElementById('userName').value = user.name;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userStatus').value = user.status;
    } else {
        modalTitle.textContent = 'Add User';
        form.reset();
        document.getElementById('userId').value = '';
    }
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

/**
 * Close Modal
 */
function closeModal() {
    const modal = document.getElementById('userModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
    UsersModule.editingUserId = null;
}

/**
 * Initialize Form Handling
 */
function initForm() {
    const form = document.getElementById('userForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveUser();
    });
}

/**
 * Save User (Create or Update)
 */
function saveUser() {
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const role = document.getElementById('userRole').value;
    const status = document.getElementById('userStatus').value;
    
    if (!name || !email) {
        showToast('Error', 'Please fill in all required fields', 'error');
        return;
    }
    
    // Generate avatar from initials
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    
    // Assign random color for new users
    const colors = ['emerald', 'gold', 'coral', 'slate', 'amber', 'rose', 'blue', 'purple'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    if (UsersModule.editingUserId) {
        // Update existing user
        const userIndex = UsersModule.users.findIndex(u => u.id === UsersModule.editingUserId);
        if (userIndex !== -1) {
            UsersModule.users[userIndex] = {
                ...UsersModule.users[userIndex],
                name,
                email,
                role,
                status,
                avatar: initials
            };
            showToast('Success', 'User updated successfully', 'success');
        }
    } else {
        // Create new user
        const newUser = {
            id: Date.now(),
            name,
            email,
            role,
            status,
            joined: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            lastActive: 'Just now',
            avatar: initials,
            color
        };
        UsersModule.users.unshift(newUser);
        showToast('Success', 'User created successfully', 'success');
    }
    
    // Refresh table
    UsersModule.filteredUsers = [...UsersModule.users];
    performSearch(document.getElementById('userSearch')?.value || '');
    closeModal();
}

/**
 * Edit User
 */
function editUser(userId) {
    openModal(userId);
}

/**
 * Delete User
 */
function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    
    UsersModule.users = UsersModule.users.filter(u => u.id !== userId);
    UsersModule.filteredUsers = [...UsersModule.users];
    
    // Adjust current page if necessary
    const totalPages = Math.ceil(UsersModule.filteredUsers.length / UsersModule.itemsPerPage);
    if (UsersModule.currentPage > totalPages) {
        UsersModule.currentPage = Math.max(1, totalPages);
    }
    
    renderUsersTable();
    showToast('Success', 'User deleted successfully', 'success');
}

/**
 * Initialize Export Functionality
 */
function initExport() {
    const exportBtn = document.getElementById('exportBtn');
    if (!exportBtn) return;
    
    exportBtn.addEventListener('click', () => {
        const csvContent = convertToCSV(UsersModule.filteredUsers);
        downloadCSV(csvContent, 'users_export.csv');
        showToast('Success', 'Users exported successfully', 'success');
    });
}

/**
 * Convert users data to CSV
 */
function convertToCSV(users) {
    const headers = ['Name', 'Email', 'Role', 'Status', 'Joined', 'Last Active'];
    const rows = users.map(u => [u.name, u.email, u.role, u.status, u.joined, u.lastActive]);
    
    return [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');
}

/**
 * Download CSV file
 */
function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

/**
 * Show Toast Notification
 */
function showToast(title, message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <div class="toast-icon ${type}">
            <i class="bi bi-${type === 'success' ? 'check-circle' : 'x-circle'}"></i>
        </div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">
            <i class="bi bi-x"></i>
        </button>
    `;
    
    container.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 5000);
}

// Expose functions to global scope for onclick handlers
window.editUser = editUser;
window.deleteUser = deleteUser;
window.changePage = changePage;