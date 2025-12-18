// ===== AUTHENTICATION =====

// Check if user is logged in
function getCurrentUser() {
    return Storage.get('currentUser');
}

// Check authentication and redirect if needed
function requireAuth() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Check if user is admin
function requireAdmin() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
        window.location.href = 'dashboard.html';
        return false;
    }
    return true;
}

// Logout function
function logout() {
    Storage.remove('currentUser');
    showToast('Logged out successfully');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// Update navigation based on auth status
function updateNav() {
    const navLinks = document.getElementById('navLinks');
    if (!navLinks) return;

    const currentUser = getCurrentUser();
    
    if (currentUser) {
        navLinks.innerHTML = `
            <a href="dashboard.html">Dashboard</a>
            <a href="auction.html">Auction</a>
            <a href="problem.html">Solve</a>
            <a href="leaderboard.html">Leaderboard</a>
            ${currentUser.role === 'admin' ? '<a href="admin.html">Admin</a>' : ''}
            <button onclick="logout()" class="btn-logout">Logout</button>
        `;
    } else {
        navLinks.innerHTML = `
            <a href="index.html">Home</a>
            <a href="login.html">Login</a>
            <a href="register.html">Register</a>
            <a href="leaderboard.html">Leaderboard</a>
        `;
    }
}

// ===== LOGIN FORM =====
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const teamName = document.getElementById('loginTeamName').value.trim();
        const password = document.getElementById('loginPassword').value;
        
        const teams = Storage.get('teams') || [];
        const team = teams.find(t => t.teamName === teamName && t.password === password);
        
        const errorDiv = document.getElementById('loginError');
        
        if (!team) {
            errorDiv.textContent = 'Invalid team name or password!';
            errorDiv.classList.remove('hidden');
            return;
        }
        
        // Set current user
        Storage.set('currentUser', team);
        
        showToast(`Welcome back, ${teamName}!`);
        
        // Redirect based on role
        setTimeout(() => {
            if (team.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'dashboard.html';
            }
        }, 500);
    });
}

// ===== REGISTER FORM =====
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const teamName = document.getElementById('regTeamName').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const role = document.getElementById('regRole').value;
        
        const errorDiv = document.getElementById('registerError');
        const successDiv = document.getElementById('registerSuccess');
        
        // Validation
        if (password !== confirmPassword) {
            errorDiv.textContent = 'Passwords do not match!';
            errorDiv.classList.remove('hidden');
            successDiv.classList.add('hidden');
            return;
        }
        
        if (password.length < 4) {
            errorDiv.textContent = 'Password must be at least 4 characters!';
            errorDiv.classList.remove('hidden');
            successDiv.classList.add('hidden');
            return;
        }
        
        if (teamName.length < 3) {
            errorDiv.textContent = 'Team name must be at least 3 characters!';
            errorDiv.classList.remove('hidden');
            successDiv.classList.add('hidden');
            return;
        }
        
        const teams = Storage.get('teams') || [];
        
        // Check if team name already exists
        if (teams.find(t => t.teamName === teamName)) {
            errorDiv.textContent = 'Team name already exists! Choose another.';
            errorDiv.classList.remove('hidden');
            successDiv.classList.add('hidden');
            return;
        }
        
        // Create new team
        const newTeam = {
            teamName,
            password,
            role,
            wallet: 1000,
            purchased: [],
            score: 0,
            solvedCount: 0,
            createdAt: new Date().toISOString()
        };
        
        teams.push(newTeam);
        Storage.set('teams', teams);
        
        errorDiv.classList.add('hidden');
        successDiv.textContent = 'Registration successful! Redirecting to login...';
        successDiv.classList.remove('hidden');
        
        showToast('Registration successful!');
        
        // Redirect to login
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
    });
}

// Run on page load
document.addEventListener('DOMContentLoaded', () => {
    updateNav();
});