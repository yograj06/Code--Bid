// ===== ADMIN PANEL =====

// Check admin authentication
if (!requireAdmin()) {
    // Will redirect if not admin
} else {
    loadAdminPanel();
}

function loadAdminPanel() {
    loadAdminStats();
    loadAdminProblems();
}

function loadAdminStats() {
    const teams = Storage.get('teams') || [];
    const problems = Storage.get('problems') || [];
    const auctionActive = Storage.get('auctionActive') || false;
    
    // Update stats
    document.getElementById('adminTeamCount').textContent = teams.length;
    document.getElementById('adminProblemCount').textContent = problems.length;
    
    // Calculate total bids
    const totalBids = problems.reduce((sum, p) => sum + (p.currentBid || 0), 0);
    document.getElementById('adminBidCount').textContent = totalBids;
    
    // Update auction status
    const statusEl = document.getElementById('auctionStatus');
    if (statusEl) {
        statusEl.textContent = auctionActive ? 'Active' : 'Stopped';
        statusEl.style.color = auctionActive ? 'var(--success)' : 'var(--error)';
    }
}

function loadAdminProblems() {
    const problems = Storage.get('problems') || [];
    const listDiv = document.getElementById('adminProblemsList');
    
    if (!listDiv) return;
    
    if (problems.length === 0) {
        listDiv.innerHTML = '<p class="text-muted">No problems added yet</p>';
        return;
    }
    
    listDiv.innerHTML = problems.map(problem => `
        <div class="admin-problem-item">
            <div class="admin-problem-header">
                <h4>${problem.title}</h4>
                <div class="admin-problem-actions">
                    <button class="btn btn-danger btn-small" onclick="deleteProblem(${problem.id})">Delete</button>
                </div>
            </div>
            <p style="color: var(--text-muted); margin-bottom: var(--spacing-sm);">${problem.description}</p>
            <div style="display: flex; gap: var(--spacing-md); flex-wrap: wrap;">
                <span class="badge badge-${problem.difficulty}">${problem.difficulty}</span>
                <span style="color: var(--success); font-weight: bold;">${problem.points} pts</span>
                <span style="color: var(--accent-cyan);">Current Bid: ${problem.currentBid}</span>
                ${problem.highestBidder ? `<span style="color: var(--text-muted);">Bidder: ${problem.highestBidder}</span>` : ''}
            </div>
        </div>
    `).join('');
}

// ===== ADD PROBLEM FORM =====
document.getElementById('addProblemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const title = document.getElementById('adminProbTitle').value.trim();
    const description = document.getElementById('adminProbDesc').value.trim();
    const difficulty = document.getElementById('adminProbDiff').value;
    const points = parseInt(document.getElementById('adminProbPoints').value);
    
    if (!title || !description || !points) {
        showToast('Please fill all fields!');
        return;
    }
    
    if (points < 50) {
        showToast('Points must be at least 50!');
        return;
    }
    
    const problems = Storage.get('problems') || [];
    
    // Check if problem already exists
    if (problems.find(p => p.title.toLowerCase() === title.toLowerCase())) {
        showToast('Problem with this title already exists!');
        return;
    }
    
    const newProblem = {
        id: Date.now(),
        title,
        description,
        difficulty,
        points,
        currentBid: 0,
        highestBidder: null
    };
    
    problems.push(newProblem);
    Storage.set('problems', problems);
    
    showToast('Problem added successfully!');
    
    // Reset form
    e.target.reset();
    
    // Reload problems list
    loadAdminProblems();
    loadAdminStats();
});

// ===== DELETE PROBLEM =====
function deleteProblem(problemId) {
    if (!confirm('Are you sure you want to delete this problem?')) {
        return;
    }
    
    const problems = Storage.get('problems') || [];
    const filteredProblems = problems.filter(p => p.id !== problemId);
    
    Storage.set('problems', filteredProblems);
    showToast('Problem deleted successfully!');
    
    loadAdminProblems();
    loadAdminStats();
}

// ===== AUCTION CONTROLS =====
function startAuction() {
    Storage.set('auctionActive', true);
    showToast('Auction started!');
    loadAdminStats();
}

function stopAuction() {
    Storage.set('auctionActive', false);
    showToast('Auction stopped!');
    loadAdminStats();
}

function resetAuction() {
    if (!confirm('Are you sure you want to reset all bids? This will refund all coins and clear auction data.')) {
        return;
    }
    
    const problems = Storage.get('problems') || [];
    const teams = Storage.get('teams') || [];
    
    // Reset all problem bids
    problems.forEach(problem => {
        problem.currentBid = 0;
        problem.highestBidder = null;
    });
    
    // Reset all team purchases and refund wallet
    teams.forEach(team => {
        team.wallet = 1000;
        team.purchased = [];
    });
    
    Storage.set('problems', problems);
    Storage.set('teams', teams);
    
    showToast('Auction reset successfully!');
    
    loadAdminProblems();
    loadAdminStats();
}

// Auto-refresh stats every 5 seconds
setInterval(() => {
    loadAdminStats();
    loadAdminProblems();
}, 5000);