// ===== PROBLEM SOLVING =====

// Check authentication
if (!requireAuth()) {
    // Will redirect to login
} else {
    loadProblemSelect();
}

function loadProblemSelect() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const teams = Storage.get('teams') || [];
    const team = teams.find(t => t.teamName === currentUser.teamName);
    
    if (!team) return;
    
    const problems = Storage.get('problems') || [];
    const select = document.getElementById('problemSelect');
    
    if (!select) return;
    
    if (team.purchased.length === 0) {
        select.innerHTML = '<option value="">No problems purchased yet</option>';
        return;
    }
    
    select.innerHTML = '<option value="">Choose a problem...</option>' +
        team.purchased.map(problemId => {
            const problem = problems.find(p => p.id === problemId);
            if (!problem) return '';
            return `<option value="${problem.id}">${problem.title} (${problem.points} pts)</option>`;
        }).join('');
}

function loadProblem() {
    const problemId = parseInt(document.getElementById('problemSelect').value);
    
    if (!problemId) {
        document.getElementById('problemContent').classList.add('hidden');
        return;
    }
    
    const problems = Storage.get('problems') || [];
    const problem = problems.find(p => p.id === problemId);
    
    if (!problem) return;
    
    // Update problem details
    document.getElementById('solveProbTitle').textContent = problem.title;
    
    const detailsDiv = document.getElementById('solveProbDetails');
    detailsDiv.innerHTML = `
        <div style="background: var(--bg-primary); padding: var(--spacing-md); border-radius: var(--radius-md); margin-bottom: var(--spacing-md);">
            <p style="margin-bottom: var(--spacing-sm);"><strong>Difficulty:</strong> 
                <span class="badge badge-${problem.difficulty}">${problem.difficulty}</span>
            </p>
            <p style="margin-bottom: var(--spacing-sm);"><strong>Points:</strong> 
                <span style="color: var(--success); font-weight: bold;">${problem.points}</span>
            </p>
            <p style="margin-bottom: 0;"><strong>Description:</strong><br>${problem.description}</p>
        </div>
        
        <div style="background: var(--bg-primary); padding: var(--spacing-md); border-radius: var(--radius-md);">
            <h4 style="color: var(--accent-cyan); margin-bottom: var(--spacing-sm);">Constraints:</h4>
            <ul style="margin-left: var(--spacing-lg); color: var(--text-muted);">
                <li>Time Limit: 1 second</li>
                <li>Memory Limit: 256 MB</li>
                <li>Input/Output: Standard I/O</li>
            </ul>
        </div>
    `;
    
    // Show problem content
    document.getElementById('problemContent').classList.remove('hidden');
    
    // Clear previous code
    document.getElementById('codeEditor').value = '';
}

function submitSolution() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    const problemId = parseInt(document.getElementById('problemSelect').value);
    const code = document.getElementById('codeEditor').value.trim();
    
    if (!problemId) {
        showToast('Please select a problem!');
        return;
    }
    
    if (!code) {
        showToast('Please write some code!');
        return;
    }
    
    if (code.length < 10) {
        showToast('Your solution seems too short!');
        return;
    }
    
    const problems = Storage.get('problems') || [];
    const problem = problems.find(p => p.id === problemId);
    
    if (!problem) {
        showToast('Problem not found!');
        return;
    }
    
    // Get team data
    const teams = Storage.get('teams') || [];
    const teamIndex = teams.findIndex(t => t.teamName === currentUser.teamName);
    
    if (teamIndex === -1) {
        showToast('Team not found!');
        return;
    }
    
    // Check if already solved
    const solvedProblems = Storage.get('solvedProblems') || {};
    const solvedKey = `${currentUser.teamName}-${problemId}`;
    
    if (solvedProblems[solvedKey]) {
        showToast('You have already solved this problem!');
        return;
    }
    
    // Simulate submission (random success for demo)
    const isAccepted = Math.random() > 0.3; // 70% success rate
    
    if (isAccepted) {
        // Update team score
        teams[teamIndex].score += problem.points;
        teams[teamIndex].solvedCount++;
        
        // Mark as solved
        solvedProblems[solvedKey] = {
            solvedAt: new Date().toISOString(),
            code: code
        };
        
        Storage.set('teams', teams);
        Storage.set('solvedProblems', solvedProblems);
        Storage.set('currentUser', teams[teamIndex]);
        
        showToast(`✓ Accepted! +${problem.points} points earned!`);
        
        // Clear editor
        document.getElementById('codeEditor').value = '';
        document.getElementById('problemSelect').value = '';
        document.getElementById('problemContent').classList.add('hidden');
        
        // Redirect to dashboard after 2 seconds
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
        
    } else {
        showToast('✗ Wrong Answer! Try again.');
    }
}