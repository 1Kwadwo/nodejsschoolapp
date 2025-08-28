// Global variables
let allApplications = [];
let filteredApplications = [];

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize the application
function initializeApp() {
    setupTabNavigation();
    loadDashboardData();
    setupEventListeners();
}

// Setup tab navigation
function setupTabNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');
    const tabContents = document.querySelectorAll('.tab-content');

    navTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all tabs and contents
            navTabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Show corresponding content
            const targetTab = tab.getAttribute('data-tab');
            document.getElementById(`${targetTab}-tab`).classList.add('active');
            
            // Load data for the tab
            if (targetTab === 'applications') {
                loadAllApplications();
            }
        });
    });
}

// Setup event listeners
function setupEventListeners() {
    // Application form submission
    const applicationForm = document.getElementById('application-form');
    if (applicationForm) {
        applicationForm.addEventListener('submit', handleApplicationSubmit);
    }

    // Modal close on outside click
    window.addEventListener('click', (e) => {
        const applicationModal = document.getElementById('application-modal');
        const detailsModal = document.getElementById('details-modal');
        
        if (e.target === applicationModal) {
            closeModal();
        }
        if (e.target === detailsModal) {
            closeDetailsModal();
        }
    });
}

// Load dashboard data
async function loadDashboardData() {
    try {
        const [statsResponse, applicationsResponse] = await Promise.all([
            fetch('/api/stats'),
            fetch('/api/applications')
        ]);

        if (!statsResponse.ok || !applicationsResponse.ok) {
            throw new Error('Failed to fetch data');
        }

        const stats = await statsResponse.json();
        const applications = await applicationsResponse.json();

        updateDashboardStats(stats);
        updateRecentApplications(applications.slice(0, 3)); // Show only 3 most recent
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Error loading dashboard data', 'error');
    }
}

// Update dashboard statistics
function updateDashboardStats(stats) {
    document.getElementById('total-applications').textContent = stats.total || 0;
    document.getElementById('pending-applications').textContent = stats.pending || 0;
    document.getElementById('under-review-applications').textContent = stats.under_review || 0;
    document.getElementById('accepted-applications').textContent = stats.accepted || 0;
    document.getElementById('rejected-applications').textContent = stats.rejected || 0;
}

// Update recent applications table
function updateRecentApplications(applications) {
    const tbody = document.getElementById('recent-applications-tbody');
    tbody.innerHTML = '';

    applications.forEach(app => {
        const row = createApplicationRow(app);
        tbody.appendChild(row);
    });
}

// Load all applications
async function loadAllApplications() {
    try {
        const response = await fetch('/api/applications');
        if (!response.ok) {
            throw new Error('Failed to fetch applications');
        }

        allApplications = await response.json();
        filteredApplications = [...allApplications];
        updateAllApplicationsTable();
    } catch (error) {
        console.error('Error loading applications:', error);
        showNotification('Error loading applications', 'error');
    }
}

// Update all applications table
function updateAllApplicationsTable() {
    const tbody = document.getElementById('all-applications-tbody');
    tbody.innerHTML = '';

    filteredApplications.forEach(app => {
        const row = createApplicationRow(app, true);
        tbody.appendChild(row);
    });
}

// Create application row
function createApplicationRow(app, showActions = false) {
    const row = document.createElement('tr');
    
    const studentInitial = app.student_name.charAt(0).toUpperCase();
    const submittedDate = new Date(app.submitted_date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    row.innerHTML = `
        <td>
            <div class="student-info">
                <div class="student-avatar">${studentInitial}</div>
                <div class="student-details">
                    <div class="student-name">${app.student_name}</div>
                    <div class="student-email">${app.email}</div>
                </div>
            </div>
        </td>
        <td>${app.program}</td>
        <td>
            <span class="status-badge status-${app.status.toLowerCase().replace(' ', '-')}">
                ${app.status}
            </span>
        </td>
        <td>${submittedDate}</td>
        <td>
            <button class="btn btn-link" onclick="viewApplication(${app.id})">View</button>
            ${showActions ? `
                <button class="btn btn-link" onclick="editApplicationStatus(${app.id})">Edit</button>
                <button class="btn btn-link" onclick="deleteApplication(${app.id})" style="color: #ef4444;">Delete</button>
            ` : ''}
        </td>
    `;

    return row;
}

// Handle application form submission
async function handleApplicationSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const applicationData = {
        student_name: formData.get('student_name'),
        email: formData.get('email'),
        program: formData.get('program')
    };

    try {
        const response = await fetch('/api/applications', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(applicationData)
        });

        if (!response.ok) {
            throw new Error('Failed to submit application');
        }

        const result = await response.json();
        showNotification('Application submitted successfully!', 'success');
        closeModal();
        e.target.reset();
        
        // Refresh data
        loadDashboardData();
        if (document.getElementById('applications-tab').classList.contains('active')) {
            loadAllApplications();
        }
    } catch (error) {
        console.error('Error submitting application:', error);
        showNotification('Error submitting application', 'error');
    }
}

// View application details
async function viewApplication(id) {
    try {
        const application = allApplications.find(app => app.id === id) || 
                          allApplications.find(app => app.id === parseInt(id));
        
        if (!application) {
            showNotification('Application not found', 'error');
            return;
        }

        const submittedDate = new Date(application.submitted_date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const detailsHtml = `
            <div class="application-details">
                <div class="detail-group">
                    <label>Student Name:</label>
                    <p>${application.student_name}</p>
                </div>
                <div class="detail-group">
                    <label>Email:</label>
                    <p>${application.email}</p>
                </div>
                <div class="detail-group">
                    <label>Program:</label>
                    <p>${application.program}</p>
                </div>
                <div class="detail-group">
                    <label>Status:</label>
                    <p><span class="status-badge status-${application.status.toLowerCase().replace(' ', '-')}">${application.status}</span></p>
                </div>
                <div class="detail-group">
                    <label>Submitted:</label>
                    <p>${submittedDate}</p>
                </div>
            </div>
        `;

        document.getElementById('application-details').innerHTML = detailsHtml;
        document.getElementById('details-modal').style.display = 'block';
    } catch (error) {
        console.error('Error viewing application:', error);
        showNotification('Error loading application details', 'error');
    }
}

// Edit application status
async function editApplicationStatus(id) {
    const application = allApplications.find(app => app.id === id);
    if (!application) {
        showNotification('Application not found', 'error');
        return;
    }

    const newStatus = prompt('Enter new status (Pending, Under Review, Accepted, Rejected):', application.status);
    
    if (!newStatus || !['Pending', 'Under Review', 'Accepted', 'Rejected'].includes(newStatus)) {
        return;
    }

    try {
        const response = await fetch(`/api/applications/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (!response.ok) {
            throw new Error('Failed to update status');
        }

        showNotification('Status updated successfully!', 'success');
        loadDashboardData();
        loadAllApplications();
    } catch (error) {
        console.error('Error updating status:', error);
        showNotification('Error updating status', 'error');
    }
}

// Delete application
async function deleteApplication(id) {
    if (!confirm('Are you sure you want to delete this application?')) {
        return;
    }

    try {
        const response = await fetch(`/api/applications/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error('Failed to delete application');
        }

        showNotification('Application deleted successfully!', 'success');
        loadDashboardData();
        loadAllApplications();
    } catch (error) {
        console.error('Error deleting application:', error);
        showNotification('Error deleting application', 'error');
    }
}

// Filter applications
function filterApplications() {
    const statusFilter = document.getElementById('status-filter').value;
    const programFilter = document.getElementById('program-filter').value;

    filteredApplications = allApplications.filter(app => {
        const statusMatch = !statusFilter || app.status === statusFilter;
        const programMatch = !programFilter || app.program === programFilter;
        return statusMatch && programMatch;
    });

    updateAllApplicationsTable();
}

// Show new application form
function showNewApplicationForm() {
    document.getElementById('application-modal').style.display = 'block';
}

// Close modal
function closeModal() {
    document.getElementById('application-modal').style.display = 'none';
    document.getElementById('application-form').reset();
}

// Close details modal
function closeDetailsModal() {
    document.getElementById('details-modal').style.display = 'none';
}

// Show all applications
function showAllApplications() {
    // Switch to applications tab
    document.querySelector('.nav-tab[data-tab="applications"]').click();
}

// Export applications
function exportApplications() {
    const csvContent = generateCSV(allApplications);
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'applications.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    showNotification('Applications exported successfully!', 'success');
}

// Generate CSV content
function generateCSV(applications) {
    const headers = ['ID', 'Student Name', 'Email', 'Program', 'Status', 'Submitted Date'];
    const rows = applications.map(app => [
        app.id,
        app.student_name,
        app.email,
        app.program,
        app.status,
        new Date(app.submitted_date).toLocaleDateString()
    ]);
    
    return [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
}

// Refresh data
function refreshData() {
    loadDashboardData();
    if (document.getElementById('applications-tab').classList.contains('active')) {
        loadAllApplications();
    }
    showNotification('Data refreshed!', 'success');
}

// Show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 0.5rem;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    // Set background color based on type
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#3b82f6',
        warning: '#f59e0b'
    };
    notification.style.backgroundColor = colors[type] || colors.info;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .application-details .detail-group {
        margin-bottom: 1rem;
    }
    
    .application-details .detail-group label {
        font-weight: 600;
        color: #374151;
        display: block;
        margin-bottom: 0.25rem;
    }
    
    .application-details .detail-group p {
        color: #1e293b;
        margin: 0;
    }
`;
document.head.appendChild(style);
