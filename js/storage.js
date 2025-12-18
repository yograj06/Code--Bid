// ===== STORAGE HELPERS =====
const Storage = {
    // Get data from localStorage
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error reading ${key}:`, error);
            return null;
        }
    },

    // Set data to localStorage
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error saving ${key}:`, error);
            return false;
        }
    },

    // Remove data from localStorage
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing ${key}:`, error);
            return false;
        }
    },

    // Clear all localStorage
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    }
};

// ===== INITIALIZE DEFAULT DATA =====
function initializeData() {
    // Initialize problems if not exists
    if (!Storage.get('problems')) {
        const defaultProblems = [
            {
                id: 1,
                title: 'Two Sum',
                description: 'Given an array of integers, return indices of the two numbers that add up to a specific target.',
                difficulty: 'easy',
                points: 100,
                currentBid: 0,
                highestBidder: null
            },
            {
                id: 2,
                title: 'Binary Search',
                description: 'Implement binary search algorithm to find an element in a sorted array.',
                difficulty: 'easy',
                points: 120,
                currentBid: 0,
                highestBidder: null
            },
            {
                id: 3,
                title: 'Merge Intervals',
                description: 'Given a collection of intervals, merge all overlapping intervals.',
                difficulty: 'medium',
                points: 200,
                currentBid: 0,
                highestBidder: null
            },
            {
                id: 4,
                title: 'LRU Cache',
                description: 'Design and implement a data structure for Least Recently Used (LRU) cache.',
                difficulty: 'hard',
                points: 350,
                currentBid: 0,
                highestBidder: null
            },
            {
                id: 5,
                title: 'Valid Parentheses',
                description: 'Determine if the input string has valid parentheses.',
                difficulty: 'easy',
                points: 80,
                currentBid: 0,
                highestBidder: null
            }
        ];
        Storage.set('problems', defaultProblems);
    }

    // Initialize teams if not exists
    if (!Storage.get('teams')) {
        Storage.set('teams', []);
    }

    // Initialize auction state if not exists
    if (!Storage.get('auctionActive')) {
        Storage.set('auctionActive', false);
    }
}

// Initialize data on load
initializeData();

// ===== TOAST NOTIFICATIONS =====
function showToast(message, duration = 3000) {
    const container = document.getElementById('toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duration);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    document.body.appendChild(container);
    return container;
}

// Add slideOut animation
if (!document.getElementById('toast-animation-style')) {
    const style = document.createElement('style');
    style.id = 'toast-animation-style';
    style.textContent = `
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(400px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}