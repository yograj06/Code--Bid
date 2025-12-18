// ===== LEADERBOARD =====

// Update nav on load
updateNav();

// Load leaderboard
loadLeaderboard();

function loadLeaderboard() {
    const teams = Storage.get('teams') || [];
    
    if (teams.length === 0) {
        document.getElementById('leaderboardBody').innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted">No teams registered yet</td>
            </tr>
        `;
        return;
    }
    
    // Sort teams by score (descending)
    const sortedTeams = [...teams].sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        // If scores are equal, sort by solved count
        if (b.solvedCount !== a.solvedCount) {
            return b.solvedCount - a.solvedCount;
        }
        // If still equal, sort by wallet (higher is better)
        return b.wallet - a.wallet;
    });
    
    const tbody = document.getElementById('leaderboardBody');
    
    tbody.innerHTML = sortedTeams.map((team, index) => {
        const rank = index + 1;
        const rankClass = rank <= 3 ? `rank-${rank}` : '';
        const rankIcon = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '';
        
        return `
            <tr>
                <td class="${rankClass}">
                    ${rankIcon} ${rank}
                </td>
                <td>
                    <strong>${team.teamName}</strong>
                    ${team.role === 'admin' ? '<span class="badge" style="background: var(--accent-purple); margin-left: 8px; font-size: 0.7rem;">ADMIN</span>' : ''}
                </td>
                <td>
                    <strong style="color: var(--accent-cyan);">${team.score}</strong>
                </td>
                <td>
                    ${team.solvedCount}
                </td>
                <td>
                    <span style="color: var(--success);">${team.wallet}</span>
                </td>
            </tr>
        `;
    }).join('');
}

// Auto-refresh leaderboard every 5 seconds
setInterval(() => {
    loadLeaderboard();
}, 5000);