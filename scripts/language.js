// Language management
document.addEventListener('DOMContentLoaded', function() {
    const languageToggle = document.getElementById('languageToggle');
    const langText = document.getElementById('langText');
    const langFlag = languageToggle.querySelector('.lang-flag');
    const htmlRoot = document.getElementById('htmlRoot');
    
    // Language strings
    const translations = {
        id: {
            // App title
            appTitle: "Daily Tracker",
            
            // Schedule
            scheduleText: "Jadwal: Kuliah (Sabtu), Kerja (Senin, Rabu, Jumat)",
            
            // Protein tracker
            proteinTitle: "Protein Tracker",
            targetLabel: "Target Harian:",
            proteinUnit: "g",
            proteinProgressLabel: "g terkonsumsi",
            remainingLabel: "Tersisa:",
            targetLabel2: "Target:",
            percentageLabel: "Persentase:",
            addProteinText: "Tambah",
            historyTitle: "Riwayat Hari Ini",
            noHistoryText: "Belum ada data protein hari ini.",
            notificationText: "Target protein harian tercapai! Pertahankan!",
            
            // Workout tracker
            workoutTitle: "Workout Tracker",
            cardioTitle: "Cardio",
            cardioDesc: "Lari, sepeda, dll.",
            strengthTitle: "Strength",
            strengthDesc: "Angkat beban, bodyweight",
            flexibilityTitle: "Fleksibilitas",
            flexibilityDesc: "Yoga, stretching",
            durationLabel: "Durasi (menit):",
            intensityLabel: "Intensitas:",
            intensityLow: "Rendah",
            intensityMedium: "Sedang",
            intensityHigh: "Tinggi",
            notesLabel: "Catatan Workout:",
            workoutNotesPlaceholder: "Misal: 3 set bench press, 2 set pull-up...",
            logWorkoutText: "Catat Workout",
            workoutHistoryTitle: "Riwayat Workout",
            noWorkoutText: "Belum ada workout hari ini.",
            
            // Journal tracker
            journalTitle: "Catatan Harian",
            journalTitleLabel: "Judul:",
            journalTitlePlaceholder: "Misal: Hari yang produktif",
            journalContentLabel: "Catatan:",
            journalContentPlaceholder: "Tulis catatan harian Anda di sini...",
            saveJournalText: "Simpan",
            clearJournalText: "Bersihkan",
            journalHistoryTitle: "Catatan Terakhir",
            noJournalText: "Belum ada catatan hari ini.",
            
            // Footer
            footerText: "Daily Tracker © 2025 | Frdknz",
            resetDataText: "Reset Data Hari Ini",
            exportDataText: "Ekspor Data"
        },
        en: {
            // App title
            appTitle: "Daily Tracker",
            
            // Schedule
            scheduleText: "Schedule: College (Saturday), Work (Monday, Wednesday, Friday)",
            
            // Protein tracker
            proteinTitle: "Protein Tracker",
            targetLabel: "Daily Target:",
            proteinUnit: "g",
            proteinProgressLabel: "g consumed",
            remainingLabel: "Remaining:",
            targetLabel2: "Target:",
            percentageLabel: "Percentage:",
            addProteinText: "Add",
            historyTitle: "Today's History",
            noHistoryText: "No protein data today yet.",
            notificationText: "Daily protein target achieved! Keep it up!",
            
            // Workout tracker
            workoutTitle: "Workout Tracker",
            cardioTitle: "Cardio",
            cardioDesc: "Running, cycling, etc.",
            strengthTitle: "Strength",
            strengthDesc: "Weight lifting, bodyweight",
            flexibilityTitle: "Flexibility",
            flexibilityDesc: "Yoga, stretching",
            durationLabel: "Duration (minutes):",
            intensityLabel: "Intensity:",
            intensityLow: "Low",
            intensityMedium: "Medium",
            intensityHigh: "High",
            notesLabel: "Workout Notes:",
            workoutNotesPlaceholder: "E.g.: 3 sets bench press, 2 sets pull-up...",
            logWorkoutText: "Log Workout",
            workoutHistoryTitle: "Workout History",
            noWorkoutText: "No workouts today yet.",
            
            // Journal tracker
            journalTitle: "Daily Journal",
            journalTitleLabel: "Title:",
            journalTitlePlaceholder: "E.g.: Productive day",
            journalContentLabel: "Notes:",
            journalContentPlaceholder: "Write your daily notes here...",
            saveJournalText: "Save",
            clearJournalText: "Clear",
            journalHistoryTitle: "Recent Entries",
            noJournalText: "No journal entries today yet.",
            
            // Footer
            footerText: "Daily Tracker © 2025 | Frdknz",
            resetDataText: "Reset Today's Data",
            exportDataText: "Export Data"
        }
    };
    
    // Load saved language from localStorage
    const savedLang = localStorage.getItem('language') || 'id';
    setLanguage(savedLang);
    
    // Language toggle event
    languageToggle.addEventListener('click', function() {
        const currentLang = htmlRoot.getAttribute('lang');
        const newLang = currentLang === 'id' ? 'en' : 'id';
        setLanguage(newLang);
        localStorage.setItem('language', newLang);
    });
    
    function setLanguage(lang) {
        // Update HTML lang attribute
        htmlRoot.setAttribute('lang', lang);
        
        // Update flag and language text
        if (lang === 'id') {
            langFlag.textContent = '🇮🇩';
            langText.textContent = 'ID';
            languageToggle.setAttribute('aria-label', 'Switch to English');
        } else {
            langFlag.textContent = '🇺🇸';
            langText.textContent = 'EN';
            languageToggle.setAttribute('aria-label', 'Switch to Indonesian');
        }
        
        // Update all text elements
        const elements = translations[lang];
        for (const key in elements) {
            const element = document.getElementById(key);
            if (element) {
                if (element.tagName === 'INPUT' && element.hasAttribute('placeholder')) {
                    element.setAttribute('placeholder', elements[key]);
                } else if (element.tagName === 'TEXTAREA' && element.hasAttribute('placeholder')) {
                    element.setAttribute('placeholder', elements[key]);
                } else {
                    element.textContent = elements[key];
                }
            }
        }
        
        // Update today's date
        updateDateDisplay(lang);
    }
    
    function updateDateDisplay(lang) {
        const dateElement = document.getElementById('todayDate');
        const today = new Date();
        
        if (lang === 'id') {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateElement.textContent = today.toLocaleDateString('id-ID', options);
        } else {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateElement.textContent = today.toLocaleDateString('en-US', options);
        }
    }
    
    // Initial date display
    updateDateDisplay(savedLang);
});
// Update the translations object in language.js
const translations = {
    id: {
        // ... existing translations ...
        
        // Calendar
        calendarTitle: "Kalender Progress",
        legendCompleted: "Hari dengan catatan",
        legendMissed: "Hari terlewat (tanpa data)",
        legendToday: "Hari ini",
        legendFuture: "Hari mendatang",
        
        // Day detail modal
        dayDetailTitle: "Detail Hari",
        totalProtein: "Total Protein",
        totalWorkouts: "Total Workout",
        journalEntries: "Catatan Harian",
        noDataForDay: "Tidak ada data untuk hari ini",
        closeModal: "Tutup"
    },
    en: {
        // ... existing translations ...
        
        // Calendar
        calendarTitle: "Progress Calendar",
        legendCompleted: "Day with entries",
        legendMissed: "Missed day (no data)",
        legendToday: "Today",
        legendFuture: "Future day",
        
        // Day detail modal
        dayDetailTitle: "Day Details",
        totalProtein: "Total Protein",
        totalWorkouts: "Total Workouts",
        journalEntries: "Journal Entries",
        noDataForDay: "No data for this day",
        closeModal: "Close"
    }
};