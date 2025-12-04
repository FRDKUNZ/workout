// Tracker functionality - FIXED VERSION
document.addEventListener('DOMContentLoaded', function() {
    // Initialize data from localStorage or defaults
    let trackerData;
    
    try {
        const savedData = localStorage.getItem('trackerData');
        if (savedData) {
            trackerData = JSON.parse(savedData);
            
            // Check if data is from today, if not reset daily data
            const today = formatDate(new Date());
            if (trackerData.date !== today) {
                console.log('New day detected, resetting daily data');
                trackerData = {
                    protein: {
                        target: trackerData.protein.target || 120,
                        consumed: 0,
                        history: []
                    },
                    workout: {
                        history: []
                    },
                    journal: {
                        entries: []
                    },
                    date: today
                };
                saveData();
            }
        } else {
            trackerData = getDefaultData();
            saveData();
        }
    } catch (error) {
        console.error('Error loading data:', error);
        trackerData = getDefaultData();
        saveData();
    }
    
    function getDefaultData() {
        const today = formatDate(new Date());
        return {
            protein: {
                target: 120,
                consumed: 0,
                history: []
            },
            workout: {
                history: []
            },
            journal: {
                entries: []
            },
            date: today
        };
    }
    
    // DOM Elements
    const proteinTargetInput = document.getElementById('proteinTarget');
    const proteinInput = document.getElementById('proteinInput');
    const addProteinBtn = document.getElementById('addProtein');
    const proteinHistoryList = document.getElementById('proteinHistory');
    const workoutCards = document.querySelectorAll('.workout-card');
    const logWorkoutBtn = document.getElementById('logWorkout');
    const workoutHistoryList = document.getElementById('workoutHistory');
    const saveJournalBtn = document.getElementById('saveJournal');
    const clearJournalBtn = document.getElementById('clearJournal');
    const journalHistoryList = document.getElementById('journalHistory');
    const resetDataBtn = document.getElementById('resetData');
    const exportDataBtn = document.getElementById('exportData');
    
    // Current workout type
    let selectedWorkoutType = 'cardio';
    
    // Initialize UI
    updateProteinUI();
    updateWorkoutUI();
    updateJournalUI();
    
    // Initialize workout type selection
    document.querySelector('.workout-card[data-type="cardio"]').classList.add('active');
    
    // Protein target change
    proteinTargetInput.addEventListener('change', function() {
        const value = parseInt(this.value);
        if (!isNaN(value) && value >= 50 && value <= 300) {
            trackerData.protein.target = value;
            saveData();
            updateProteinUI();
            checkProteinTarget();
            updateCalendar(); // Update kalender setelah perubahan
        } else {
            // Reset to previous value if invalid
            this.value = trackerData.protein.target;
        }
    });
    
    // Add protein
    addProteinBtn.addEventListener('click', addProtein);
    proteinInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addProtein();
    });
    
    function addProtein() {
        const proteinValue = parseInt(proteinInput.value);
        if (!isNaN(proteinValue) && proteinValue > 0) {
            const now = new Date();
            const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            // Pastikan trackerData.protein.history ada
            if (!trackerData.protein.history) {
                trackerData.protein.history = [];
            }
            
            trackerData.protein.consumed = (trackerData.protein.consumed || 0) + proteinValue;
            trackerData.protein.history.unshift({
                amount: proteinValue,
                time: timeString,
                timestamp: now.getTime()
            });
            
            proteinInput.value = '';
            saveData();
            updateProteinUI();
            checkProteinTarget();
            updateCalendar(); // Update kalender setelah penambahan protein
        } else {
            showNotification('Masukkan jumlah protein yang valid (angka positif)', 'error');
            proteinInput.focus();
        }
    }
    
    // Workout type selection
    workoutCards.forEach(card => {
        card.addEventListener('click', function() {
            workoutCards.forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            selectedWorkoutType = this.dataset.type;
        });
    });
    
    // Log workout
    logWorkoutBtn.addEventListener('click', function() {
        const durationInput = document.getElementById('workoutDuration');
        const intensitySelect = document.getElementById('workoutIntensity');
        const notesTextarea = document.getElementById('workoutNotes');
        
        const duration = parseInt(durationInput.value);
        const intensity = intensitySelect.value;
        const notes = notesTextarea.value.trim();
        
        if (isNaN(duration) || duration <= 0 || duration > 300) {
            showNotification('Masukkan durasi yang valid (5-300 menit)', 'error');
            durationInput.focus();
            return;
        }
        
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Pastikan trackerData.workout.history ada
        if (!trackerData.workout.history) {
            trackerData.workout.history = [];
        }
        
        trackerData.workout.history.unshift({
            type: selectedWorkoutType,
            duration: duration,
            intensity: intensity,
            notes: notes,
            time: timeString,
            timestamp: now.getTime()
        });
        
        // Clear notes
        notesTextarea.value = '';
        
        saveData();
        updateWorkoutUI();
        updateCalendar(); // Update kalender setelah workout
    });
    
    // Save journal
    saveJournalBtn.addEventListener('click', function() {
        const titleInput = document.getElementById('journalTitleInput');
        const contentTextarea = document.getElementById('journalContent');
        
        const title = titleInput.value.trim();
        const content = contentTextarea.value.trim();
        
        if (!title) {
            showNotification('Judul catatan tidak boleh kosong', 'error');
            titleInput.focus();
            return;
        }
        
        if (!content) {
            showNotification('Isi catatan tidak boleh kosong', 'error');
            contentTextarea.focus();
            return;
        }
        
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Pastikan trackerData.journal.entries ada
        if (!trackerData.journal.entries) {
            trackerData.journal.entries = [];
        }
        
        trackerData.journal.entries.unshift({
            title: title,
            content: content,
            time: timeString,
            timestamp: now.getTime()
        });
        
        // Clear inputs
        titleInput.value = '';
        contentTextarea.value = '';
        
        saveData();
        updateJournalUI();
        updateCalendar(); // Update kalender setelah journal
    });
    
    // Clear journal
    clearJournalBtn.addEventListener('click', function() {
        document.getElementById('journalTitleInput').value = '';
        document.getElementById('journalContent').value = '';
    });
    
    // Reset data
    resetDataBtn.addEventListener('click', function() {
        if (confirm("Apakah Anda yakin ingin mereset semua data hari ini?")) {
            trackerData.protein.consumed = 0;
            trackerData.protein.history = [];
            trackerData.workout.history = [];
            trackerData.journal.entries = [];
            trackerData.date = formatDate(new Date());
            saveData();
            updateProteinUI();
            updateWorkoutUI();
            updateJournalUI();
            updateCalendar(); // Update kalender setelah reset
        }
    });
    
    // Export data
    exportDataBtn.addEventListener('click', function() {
        const dataStr = JSON.stringify(trackerData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const exportFileDefaultName = `daily-tracker-${new Date().toISOString().split('T')[0]}.json`;
        
        // Create download link
        const linkElement = document.createElement('a');
        const url = URL.createObjectURL(dataBlob);
        linkElement.href = url;
        linkElement.download = exportFileDefaultName;
        
        // Trigger download
        document.body.appendChild(linkElement);
        linkElement.click();
        
        // Cleanup
        setTimeout(() => {
            document.body.removeChild(linkElement);
            URL.revokeObjectURL(url);
        }, 100);
    });
    
    // Update protein UI
    function updateProteinUI() {
        const consumed = trackerData.protein.consumed || 0;
        const target = trackerData.protein.target || 120;
        const remaining = Math.max(0, target - consumed);
        const percentage = Math.min(100, Math.round((consumed / target) * 100));
        
        // Update progress circle
        const circle = document.querySelector('.progress-bar');
        const circumference = 2 * Math.PI * 54;
        const offset = circumference - (percentage / 100) * circumference;
        if (circle) {
            circle.style.strokeDasharray = circumference;
            circle.style.strokeDashoffset = offset;
        }
        
        // Update text values
        document.getElementById('proteinConsumed').textContent = consumed;
        document.getElementById('proteinRemaining').textContent = remaining;
        document.getElementById('proteinTargetDisplay').textContent = target;
        document.getElementById('proteinPercentage').textContent = percentage;
        proteinTargetInput.value = target;
        
        // Update history list
        proteinHistoryList.innerHTML = '';
        
        const history = trackerData.protein.history || [];
        if (history.length === 0) {
            const noHistory = document.createElement('div');
            noHistory.className = 'history-empty';
            noHistory.id = 'noHistoryText';
            // Get current language for empty message
            const lang = document.documentElement.lang === 'id' ? 'id' : 'en';
            const messages = {
                id: "Belum ada data protein hari ini.",
                en: "No protein data today yet."
            };
            noHistory.textContent = messages[lang];
            proteinHistoryList.appendChild(noHistory);
        } else {
            history.forEach(item => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="history-header">
                        <div class="history-title">${item.amount}g Protein</div>
                        <div class="history-time">${item.time || ''}</div>
                    </div>
                `;
                proteinHistoryList.appendChild(historyItem);
            });
        }
    }
    
    // Update workout UI
    function updateWorkoutUI() {
        workoutHistoryList.innerHTML = '';
        
        const history = trackerData.workout.history || [];
        if (history.length === 0) {
            const noWorkout = document.createElement('div');
            noWorkout.className = 'history-empty';
            noWorkout.id = 'noWorkoutText';
            // Get current language for empty message
            const lang = document.documentElement.lang === 'id' ? 'id' : 'en';
            const messages = {
                id: "Belum ada workout hari ini.",
                en: "No workouts today yet."
            };
            noWorkout.textContent = messages[lang];
            workoutHistoryList.appendChild(noWorkout);
        } else {
            history.forEach(item => {
                // Get language-specific names
                const lang = document.documentElement.lang === 'id' ? 'id' : 'en';
                
                const workoutTypeNames = {
                    cardio: { id: 'Cardio', en: 'Cardio' },
                    strength: { id: 'Strength', en: 'Strength' },
                    flexibility: { id: 'Fleksibilitas', en: 'Flexibility' }
                };
                
                const intensityNames = {
                    low: { id: 'Rendah', en: 'Low' },
                    medium: { id: 'Sedang', en: 'Medium' },
                    high: { id: 'Tinggi', en: 'High' }
                };
                
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                historyItem.innerHTML = `
                    <div class="history-header">
                        <div class="history-title">${workoutTypeNames[item.type] ? workoutTypeNames[item.type][lang] : item.type} - ${item.duration} ${lang === 'id' ? 'menit' : 'minutes'}</div>
                        <div class="history-time">${item.time || ''}</div>
                    </div>
                    <div class="history-details">
                        <div><strong>${lang === 'id' ? 'Intensitas:' : 'Intensity:'}</strong> ${intensityNames[item.intensity] ? intensityNames[item.intensity][lang] : item.intensity}</div>
                        ${item.notes ? `<div><strong>${lang === 'id' ? 'Catatan:' : 'Notes:'}</strong> ${item.notes}</div>` : ''}
                    </div>
                `;
                workoutHistoryList.appendChild(historyItem);
            });
        }
    }
    
    // Update journal UI
    function updateJournalUI() {
        journalHistoryList.innerHTML = '';
        
        const entries = trackerData.journal.entries || [];
        if (entries.length === 0) {
            const noJournal = document.createElement('div');
            noJournal.className = 'history-empty';
            noJournal.id = 'noJournalText';
            // Get current language for empty message
            const lang = document.documentElement.lang === 'id' ? 'id' : 'en';
            const messages = {
                id: "Belum ada catatan hari ini.",
                en: "No journal entries today yet."
            };
            noJournal.textContent = messages[lang];
            journalHistoryList.appendChild(noJournal);
        } else {
            entries.slice(0, 3).forEach(entry => {
                const journalEntry = document.createElement('div');
                journalEntry.className = 'journal-entry';
                journalEntry.innerHTML = `
                    <div class="journal-header">
                        <div class="journal-title">${entry.title}</div>
                        <div class="journal-time">${entry.time || ''}</div>
                    </div>
                    <div class="journal-content">${entry.content}</div>
                `;
                journalHistoryList.appendChild(journalEntry);
            });
        }
    }
    
    // Check protein target achievement
    function checkProteinTarget() {
        const notificationArea = document.getElementById('proteinNotification');
        const notificationText = document.getElementById('notificationText');
        const consumed = trackerData.protein.consumed || 0;
        const target = trackerData.protein.target || 120;
        
        if (consumed >= target) {
            notificationArea.style.display = 'flex';
            // Update notification text based on language
            const lang = document.documentElement.lang === 'id' ? 'id' : 'en';
            const messages = {
                id: "Target protein harian tercapai! Pertahankan!",
                en: "Daily protein target achieved! Keep it up!"
            };
            notificationText.textContent = messages[lang];
        } else {
            notificationArea.style.display = 'none';
        }
    }
    
    // Save data to localStorage
    function saveData() {
        try {
            // Ensure date is always current
            const today = formatDate(new Date());
            trackerData.date = today;
            
            // Ensure all required properties exist
            if (!trackerData.protein) trackerData.protein = { target: 120, consumed: 0, history: [] };
            if (!trackerData.workout) trackerData.workout = { history: [] };
            if (!trackerData.journal) trackerData.journal = { entries: [] };
            
            // Save to localStorage
            localStorage.setItem('trackerData', JSON.stringify(trackerData));
            console.log('Data saved successfully:', trackerData);
            
            // Update calendar data
            if (typeof window.updateCalendarData === 'function') {
                window.updateCalendarData(trackerData, today);
            }
            
            // Show success message
            showNotification('Data berhasil disimpan!', 'success');
            
        } catch (error) {
            console.error('Error saving data:', error);
            showNotification('Gagal menyimpan data. Coba lagi.', 'error');
        }
    }
    
    // Update calendar
    function updateCalendar() {
        if (typeof window.updateCalendarData === 'function') {
            window.updateCalendarData(trackerData, trackerData.date);
        }
    }
    
    // Format date helper function
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // Show notification
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            background-color: ${type === 'success' ? '#4caf50' : type === 'error' ? '#f44336' : '#2196f3'};
            color: white;
            border-radius: 8px;
            z-index: 1001;
            animation: slideInRight 0.3s ease;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Add CSS for notification animation if not exists
    if (!document.querySelector('style[data-notification]')) {
        const style = document.createElement('style');
        style.setAttribute('data-notification', 'true');
        style.textContent = `
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOutRight {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Initial check for protein target
    checkProteinTarget();
    
    // Debug helper
    window.debugTrackerData = function() {
        console.log('Current tracker data:', trackerData);
        console.log('LocalStorage data:', localStorage.getItem('trackerData'));
        console.log('Calendar data:', localStorage.getItem('calendarData'));
        
        // Check today's date
        const today = formatDate(new Date());
        console.log('Today:', today);
        
        // Check if today has data in calendar
        const calendarData = JSON.parse(localStorage.getItem('calendarData') || '{}');
        console.log('Today in calendar:', calendarData[today]);
    };
    
    // Force update calendar on load
    setTimeout(() => {
        updateCalendar();
    }, 500);
});