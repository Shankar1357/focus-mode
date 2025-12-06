// Motivational messages
const motivationalMessages = [
    "Your future self will thank you for the work you do today! 💪",
    "Every expert was once a beginner. Keep going! 🌟",
    "Success is the sum of small efforts repeated day in and day out! 📚",
    "The only way to do great work is to love what you do. Focus! ✨",
    "Don't stop when you're tired. Stop when you're done! 🎯",
    "Your dreams don't work unless you do. Study hard! 💯",
    "The harder you work, the luckier you get! 🚀",
    "Focus on progress, not perfection! 📈",
    "You are capable of amazing things. Believe in yourself! 🌈",
    "Time spent studying is never wasted. Keep pushing! 📖",
    "Small steps every day lead to big achievements! 🏆",
    "Your potential is limitless. Unlock it through focus! 🔓",
    "Distractions are temporary, but knowledge is forever! 🎓",
    "The best time to study was yesterday. The second best time is now! ⏰",
    "You're one study session away from a breakthrough! 💡"
];

// Social media domains to detect
const socialMediaDomains = [
    'facebook.com',
    'twitter.com',
    'x.com',
    'instagram.com',
    'tiktok.com',
    'youtube.com',
    'reddit.com',
    'snapchat.com',
    'pinterest.com',
    'linkedin.com',
    'whatsapp.com',
    'telegram.org',
    'discord.com',
    'twitch.tv',
    'netflix.com',
    'hulu.com',
    'primevideo.com',
    'disney.com'
];

// App State
let state = {
    timerRunning: false,
    timerPaused: false,
    timeRemaining: 0,
    totalTime: 0,
    reminderInterval: 30, // minutes
    focusDuration: 60, // minutes
    enableWarnings: true,
    sessionsToday: 0,
    totalFocusTime: 0,
    warningsCount: 0,
    lastReminderTime: 0,
    reminderTimer: null,
    focusTimer: null
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    updateUI();
    setupEventListeners();
    startSocialMediaDetection();
    checkForSocialMedia();
});

// Load state from localStorage
function loadState() {
    const saved = localStorage.getItem('focusModeState');
    if (saved) {
        const parsed = JSON.parse(saved);
        state = { ...state, ...parsed };
        
        // Restore settings
        document.getElementById('reminderInterval').value = state.reminderInterval;
        document.getElementById('focusDuration').value = state.focusDuration;
        document.getElementById('enableWarnings').checked = state.enableWarnings;
    }
    
    // Load today's date to reset daily stats
    const today = new Date().toDateString();
    const lastDate = localStorage.getItem('lastDate');
    if (lastDate !== today) {
        state.sessionsToday = 0;
        state.warningsCount = 0;
        localStorage.setItem('lastDate', today);
    }
}

// Save state to localStorage
function saveState() {
    localStorage.setItem('focusModeState', JSON.stringify({
        reminderInterval: state.reminderInterval,
        focusDuration: state.focusDuration,
        enableWarnings: state.enableWarnings,
        totalFocusTime: state.totalFocusTime,
        sessionsToday: state.sessionsToday,
        warningsCount: state.warningsCount
    }));
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('startBtn').addEventListener('click', startTimer);
    document.getElementById('pauseBtn').addEventListener('click', pauseTimer);
    document.getElementById('resetBtn').addEventListener('click', resetTimer);
    document.getElementById('acknowledgeBtn').addEventListener('click', closeWarning);
    document.getElementById('dismissReminder').addEventListener('click', dismissReminder);
    
    // Settings
    document.getElementById('reminderInterval').addEventListener('change', (e) => {
        state.reminderInterval = parseInt(e.target.value);
        saveState();
        if (state.timerRunning && !state.timerPaused) {
            setupReminderTimer();
        }
    });
    
    document.getElementById('focusDuration').addEventListener('change', (e) => {
        state.focusDuration = parseInt(e.target.value);
        saveState();
    });
    
    document.getElementById('enableWarnings').addEventListener('change', (e) => {
        state.enableWarnings = e.target.checked;
        saveState();
    });
}

// Timer functions
function startTimer() {
    if (!state.timerRunning) {
        state.timeRemaining = state.focusDuration * 60; // Convert to seconds
        state.sessionsToday++;
        saveState();
    }
    
    state.timerRunning = true;
    state.timerPaused = false;
    
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('pauseBtn').style.display = 'inline-block';
    
    setupReminderTimer();
    startFocusTimer();
    updateUI();
}

function pauseTimer() {
    state.timerPaused = true;
    clearInterval(state.focusTimer);
    clearInterval(state.reminderTimer);
    
    document.getElementById('startBtn').style.display = 'inline-block';
    document.getElementById('pauseBtn').style.display = 'none';
}

function resetTimer() {
    state.timerRunning = false;
    state.timerPaused = false;
    state.timeRemaining = 0;
    clearInterval(state.focusTimer);
    clearInterval(state.reminderTimer);
    
    document.getElementById('startBtn').style.display = 'inline-block';
    document.getElementById('pauseBtn').style.display = 'none';
    updateUI();
}

function startFocusTimer() {
    state.focusTimer = setInterval(() => {
        if (!state.timerPaused) {
            state.timeRemaining--;
            state.totalTime++;
            
            if (state.timeRemaining <= 0) {
                clearInterval(state.focusTimer);
                state.timerRunning = false;
                state.timeRemaining = 0;
                showNotification("🎉 Great job! You completed a focus session!", "Take a short break, then start another session!");
                document.getElementById('startBtn').style.display = 'inline-block';
                document.getElementById('pauseBtn').style.display = 'none';
            }
            
            updateUI();
        }
    }, 1000);
}

function setupReminderTimer() {
    clearInterval(state.reminderTimer);
    const intervalMs = state.reminderInterval * 60 * 1000;
    
    state.reminderTimer = setInterval(() => {
        if (state.timerRunning && !state.timerPaused) {
            showStudyReminder();
        }
    }, intervalMs);
    
    // Show first reminder after the interval
    setTimeout(() => {
        if (state.timerRunning && !state.timerPaused) {
            showStudyReminder();
        }
    }, intervalMs);
}

// Update UI
function updateUI() {
    const minutes = Math.floor(state.timeRemaining / 60);
    const seconds = state.timeRemaining % 60;
    document.getElementById('timeRemaining').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    if (state.timerRunning && !state.timerPaused) {
        document.getElementById('timerStatus').textContent = 'Focusing... Keep it up!';
    } else if (state.timerPaused) {
        document.getElementById('timerStatus').textContent = 'Paused';
    } else {
        document.getElementById('timerStatus').textContent = 'Ready to focus?';
    }
    
    // Update stats
    document.getElementById('sessionsToday').textContent = state.sessionsToday;
    const hours = Math.floor(state.totalFocusTime / 3600);
    const mins = Math.floor((state.totalFocusTime % 3600) / 60);
    document.getElementById('totalFocusTime').textContent = `${hours}h ${mins}m`;
    document.getElementById('warningsCount').textContent = state.warningsCount;
}

// Social media detection
function startSocialMediaDetection() {
    // Check on page load
    checkForSocialMedia();
    
    // Check when tab becomes visible (user switches back)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            checkForSocialMedia();
        }
    });
    
    // Periodic check (every 5 seconds)
    setInterval(() => {
        if (state.timerRunning && !state.timerPaused && state.enableWarnings) {
            checkForSocialMedia();
        }
    }, 5000);
}

function checkForSocialMedia() {
    if (!state.enableWarnings || !state.timerRunning || state.timerPaused) {
        return;
    }
    
    const currentUrl = window.location.href.toLowerCase();
    const isSocialMedia = socialMediaDomains.some(domain => 
        currentUrl.includes(domain)
    );
    
    if (isSocialMedia) {
        showWarning();
    }
}

// Warning and notification functions
function showWarning() {
    if (!state.enableWarnings) return;
    
    state.warningsCount++;
    saveState();
    updateUI();
    
    const message = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];
    document.getElementById('motivationalMessage').textContent = message;
    
    const modal = document.getElementById('warningModal');
    modal.classList.add('show');
    
    // Play notification sound if available
    playNotificationSound();
}

function closeWarning() {
    const modal = document.getElementById('warningModal');
    modal.classList.remove('show');
}

function showStudyReminder() {
    const messages = [
        "Time to refocus on your studies!",
        "Remember your goals - keep studying!",
        "You're doing great! Stay focused!",
        "Every minute counts - keep going!",
        "Your future self is counting on you!"
    ];
    
    const message = messages[Math.floor(Math.random() * messages.length)];
    showNotification("📚 Study Reminder", message);
}

function showNotification(title, message) {
    const notification = document.getElementById('reminderNotification');
    const reminderMessage = document.getElementById('reminderMessage');
    
    reminderMessage.textContent = message;
    notification.classList.add('show');
    
    // Auto-dismiss after 10 seconds
    setTimeout(() => {
        notification.classList.remove('show');
    }, 10000);
    
    playNotificationSound();
}

function dismissReminder() {
    const notification = document.getElementById('reminderNotification');
    notification.classList.remove('show');
}

function playNotificationSound() {
    // Create a simple beep sound using Web Audio API
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
        // Fallback if audio context is not available
        console.log('Audio notification not available');
    }
}

// Save state periodically
setInterval(() => {
    if (state.timerRunning) {
        saveState();
    }
}, 30000); // Every 30 seconds

// Update UI periodically
setInterval(() => {
    updateUI();
}, 1000);

// Handle page visibility for better detection
let lastUrl = window.location.href;
setInterval(() => {
    const currentUrl = window.location.href;
    if (currentUrl !== lastUrl) {
        lastUrl = currentUrl;
        checkForSocialMedia();
    }
}, 2000);

