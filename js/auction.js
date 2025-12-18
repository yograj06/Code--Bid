// ===== AUCTION =====

// Check authentication
if (!requireAuth()) {
    // Will redirect to login
} else {
    initAuction();
}

let auctionTimer = null;
let auctionTimeLeft = 300; // 5 minutes
let currentProblemId = null;

function initAuction() {
    loadProblemsList();
    updateWalletDisplay();
    
    // Load first problem
    const problems = Storage.get('problems') || [];
    if (problems.length > 0) {
        selectProblem(problems[0].id);
    }
    
    // Start timer
    startTimer();
}

function loadProblemsList() {
    const problems = Storage.get('problems') || [];
    const listDiv = document.getElementById('problemsList');
    
    if (!listDiv) return;
    
    if (problems.length === 0) {
        listDiv.innerHTML = '<p class="text-muted">No problems available</p>';
        return;
    }
    
    listDiv.innerHTML = problems.map(problem => `
        <div class="problem-item" onclick="selectProblem(${problem.id})" id="problem-item-${problem.id}">
            <strong>${problem.title}</strong>
            <span class="badge badge-${problem.difficulty}" style="float: right;">${problem.difficulty}</span>
            <div style="margin-top: 5px; color: var(--text-muted); font-size: 0.85rem;">
                Current Bid: <span style="color: var(--accent-cyan);">${problem.currentBid} coins</span>
            </div>
        </div>
    `).join('');
}

function selectProblem(problemId) {
    currentProblemId = problemId;
    
    const problems = Storage.get('problems') || [];
    const problem = problems.find(p => p.id === problemId);
    
    if (!problem) return;
    
    // Update UI
    document.getElementById('probTitle').textContent = problem.title;
    document.getElementById('probDescription').textContent = problem.description;
    document.getElementById('probPoints').textContent = problem.points;
    document.getElementById('currentBid').textContent = problem.currentBid;
    
    const bidderNameEl = document.getElementById('bidderName');
    if (bidderNameEl) {
        bidderNameEl.textContent = problem.highestBidder ? `Highest bidder: ${problem.highestBidder}` : 'No bids yet';
    }
    
    const diffBadge = document.getElementById('probDifficulty');
    diffBadge.textContent = problem.difficulty;
    diffBadge.className = `badge badge-${problem.difficulty}`;
    
    // Highlight selected problem in list
    document.querySelectorAll('.problem-item').forEach(item => {
        item.classList.remove('active');
    });
    const selectedItem = document.getElementById(`problem-item-${problemId}`);
    if (selectedItem) {
        selectedItem.classList.add('active');
    }
}

function placeBid() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        showToast('Please login first!');
        return;
    }
    
    if (!currentProblemId) {
        showToast('Please select a problem first!');
        return;
    }
    
    const bidInput = document.getElementById('bidInput');
    const bidAmount = parseInt(bidInput.value);
    
    if (!bidAmount || bidAmount <= 0) {
        showToast('Please enter a valid bid amount!');
        return;
    }
    
    const teams = Storage.get('teams') || [];
    const team = teams.find(t => t.teamName === currentUser.teamName);
    const problems = Storage.get('problems') || [];
    const problem = problems.find(p => p.id === currentProblemId);
    
    if (!team || !problem) {
        showToast('Error loading data!');
        return;
    }
    
    // Validation
    if (bidAmount <= problem.currentBid) {
        showToast(`Bid must be higher than ${problem.currentBid} coins!`);
        return;
    }
    
    if (bidAmount > team.wallet) {
        showToast('Insufficient funds! Check your wallet.');
        return;
    }
    
    // Check if already purchased
    if (team.purchased.includes(currentProblemId)) {
        showToast('You already own this problem!');
        return;
    }
    
    // Place bid
    // Return previous bidder's coins if exists
    if (problem.highestBidder) {
        const prevBidder = teams.find(t => t.teamName === problem.highestBidder);
        if (prevBidder) {
            prevBidder.wallet += problem.currentBid;
        }
    }
    
    // Deduct from current bidder
    team.wallet -= bidAmount;
    
    // Update problem
    problem.currentBid = bidAmount;
    problem.highestBidder = currentUser.teamName;
    
    // Add to purchased if not already there
    if (!team.purchased.includes(currentProblemId)) {
        team.purchased.push(currentProblemId);
    }
    
    // Save changes
    Storage.set('teams', teams);
    Storage.set('problems', problems);
    Storage.set('currentUser', team);
    
    // Update UI
    bidInput.value = '';
    selectProblem(currentProblemId);
    loadProblemsList();
    updateWalletDisplay();
    
    showToast(`Bid placed successfully! -${bidAmount} coins`);
}

function updateWalletDisplay() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const teams = Storage.get('teams') || [];
    const team = teams.find(t => t.teamName === currentUser.teamName);
    
    const walletEl = document.getElementById('walletDisplay');
    if (walletEl && team) {
        walletEl.textContent = team.wallet;
    }
}

function startTimer() {
    updateTimerDisplay();
    
    if (auctionTimer) {
        clearInterval(auctionTimer);
    }
    
    auctionTimer = setInterval(() => {
        auctionTimeLeft--;
        updateTimerDisplay();
        
        if (auctionTimeLeft <= 0) {
            auctionTimeLeft = 300; // Reset to 5 minutes
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(auctionTimeLeft / 60);
    const seconds = auctionTimeLeft % 60;
    
    const timeEl = document.getElementById('timeRemaining');
    if (timeEl) {
        timeEl.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    
    const fillEl = document.getElementById('countdownFill');
    if (fillEl) {
        const percentage = (auctionTimeLeft / 300) * 100;
        fillEl.style.width = percentage + '%';
    }
}

// Refresh auction data every 3 seconds
setInterval(() => {
    if (currentProblemId) {
        const problems = Storage.get('problems') || [];
        const problem = problems.find(p => p.id === currentProblemId);
        if (problem) {
            document.getElementById('currentBid').textContent = problem.currentBid;
            const bidderNameEl = document.getElementById('bidderName');
            if (bidderNameEl) {
                bidderNameEl.textContent = problem.highestBidder ? `Highest bidder: ${problem.highestBidder}` : 'No bids yet';
            }
        }
    }
    loadProblemsList();
    updateWalletDisplay();
}, 3000);