// ===== DASHBOARD =====

// Check authentication
if (!requireAuth()) {
    // Will redirect to login
} else {
    loadDashboard();
}

function loadDashboard() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Get fresh data from storage
    const teams = Storage.get('teams') || [];
    const team = teams.find(t => t.teamName === currentUser.teamName);
    
    if (!team) {
        logout();
        return;
    }
    
    // Update welcome message
    const welcomeEl = document.getElementById('teamWelcome');
    if (welcomeEl) {
        welcomeEl.textContent = `Welcome back, ${team.teamName}!`;
    }
    
    // Update wallet balance
    const walletEl = document.getElementById('walletBalance');
    if (walletEl) {
        walletEl.textContent = team.wallet;
    }
    
    // Update purchased count
    const purchasedCountEl = document.getElementById('purchasedCount');
    if (purchasedCountEl) {
        purchasedCountEl.textContent = team.purchased.length;
    }
    
    // Update total score
    const scoreEl = document.getElementById('totalScore');
    if (scoreEl) {
        scoreEl.textContent = team.score;
    }
    
    // Calculate and display rank
    const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
    const rank = sortedTeams.findIndex(t => t.teamName === team.teamName) + 1;
    const rankEl = document.getElementById('currentRank');
    if (rankEl) {
        rankEl.textContent = rank > 0 ? rank : '—';
    }
    
    // Display purchased problems list
    const listDiv = document.getElementById('purchasedList');
    if (listDiv) {
        if (team.purchased.length === 0) {
            listDiv.innerHTML = '<p class="text-muted">No problems purchased yet. Go to auction!</p>';
        } else {
            const problems = Storage.get('problems') || [];
            listDiv.innerHTML = team.purchased.map(problemId => {
                const problem = problems.find(p => p.id === problemId);
                if (!problem) return '';
                
                return `
                    <p>
                        <strong>${problem.title}</strong>
                        <span class="badge badge-${problem.difficulty}" style="margin-left: 10px;">${problem.difficulty}</span>
                        <span style="float: right; color: var(--success);">${problem.points} pts</span>
                    </p>
                `;
            }).join('');
        }
    }
    
    // Update current user in storage (in case data changed)
    Storage.set('currentUser', team);
}

// Refresh dashboard every 5 seconds to sync with auction changes
setInterval(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
        loadDashboard();
    }
}, 5000);