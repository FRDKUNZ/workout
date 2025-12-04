// Main initialization
document.addEventListener('DOMContentLoaded', function() {
    console.log('Daily Tracker loaded successfully!');
    
    // Ensure all required elements exist
    const requiredElements = [
        'proteinTarget', 'proteinInput', 'addProtein',
        'workoutDuration', 'workoutIntensity', 'workoutNotes',
        'journalTitleInput', 'journalContent', 'saveJournal'
    ];
    
    let allElementsExist = true;
    requiredElements.forEach(id => {
        if (!document.getElementById(id)) {
            console.error(`Element with id '${id}' not found!`);
            allElementsExist = false;
        }
    });
    
    if (!allElementsExist) {
        alert('Error: Some required elements are missing. Please check the console for details.');
        return;
    }
    
    // Initialize workout type selection
    const strengthCard = document.querySelector('.workout-card[data-type="strength"]');
    if (strengthCard) {
        strengthCard.classList.add('active');
    }
    
    // Add today's date
    updateDateDisplay();
    
    // Initialize notification UI
    const notificationArea = document.getElementById('proteinNotification');
    if (notificationArea) {
        notificationArea.style.display = 'none';
    }
    
    // Show welcome message in console
    setTimeout(() => {
        console.log('Welcome to Daily Tracker! Designed for busy students and employees.');
        console.log('To debug data, type: debugTrackerData() in console');
    }, 1000);
    
    // Helper function to update date display
    function updateDateDisplay() {
        const dateElement = document.getElementById('todayDate');
        if (!dateElement) return;
        
        const today = new Date();
        const lang = document.documentElement.lang;
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        
        if (lang === 'id') {
            dateElement.textContent = today.toLocaleDateString('id-ID', options);
        } else {
            dateElement.textContent = today.toLocaleDateString('en-US', options);
        }
    }
    
    // Update date when language changes
    const languageToggle = document.getElementById('languageToggle');
    if (languageToggle) {
        languageToggle.addEventListener('click', function() {
            // Wait a bit for language to update
            setTimeout(updateDateDisplay, 100);
        });
    }
});
// Update main.js to ensure data persists
document.addEventListener('DOMContentLoaded', function() {
    console.log('Daily Tracker loaded successfully!');
    
    // Check if data exists
    const savedData = localStorage.getItem('trackerData');
    if (savedData) {
        console.log('Loaded existing data from localStorage');
    } else {
        console.log('No existing data found, starting fresh');
    }
    
    // ... rest of existing code ...
    
    // Show welcome message
    setTimeout(() => {
        const lang = document.documentElement.lang;
        const message = lang === 'id' 
            ? 'Selamat datang di Daily Tracker! Data Anda tersimpan secara lokal.'
            : 'Welcome to Daily Tracker! Your data is saved locally.';
        console.log(message);
    }, 1000);
});