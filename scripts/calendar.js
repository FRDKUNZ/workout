// Calendar functionality - FIXED VERSION
document.addEventListener('DOMContentLoaded', function() {
    // Calendar elements
    const calendarBody = document.getElementById('calendarBody');
    const currentMonthElement = document.getElementById('currentMonth');
    const prevMonthBtn = document.getElementById('prevMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const dayDetailModal = document.getElementById('dayDetailModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    
    // Current date and calendar state
    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();
    
    // Load calendar data from localStorage
    let calendarData = loadCalendarData();
    
    // Initialize calendar
    initCalendar();
    
    // Event listeners
    prevMonthBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
        updateCurrentMonthText();
    });
    
    nextMonthBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
        updateCurrentMonthText();
    });
    
    // Close modal
    closeModalBtn.addEventListener('click', () => {
        dayDetailModal.classList.remove('show');
    });
    
    // Close modal when clicking outside
    dayDetailModal.addEventListener('click', (e) => {
        if (e.target === dayDetailModal) {
            dayDetailModal.classList.remove('show');
        }
    });
    
    function initCalendar() {
        renderCalendar();
        updateCurrentMonthText();
        updateCalendarText();
    }
    
    function renderCalendar() {
        if (!calendarBody) return;
        
        calendarBody.innerHTML = '';
        
        // Get first day of month and total days
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const totalDays = lastDay.getDate();
        const firstDayIndex = firstDay.getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Adjust for Monday-first week (0 = Sunday, so Monday = 1)
        let startDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
        
        // Get today's date for comparison
        const today = new Date();
        const todayFormatted = formatDate(today);
        
        let dayCounter = 1;
        let calendarHTML = '';
        
        // Create 6 rows maximum (to accommodate all days)
        for (let week = 0; week < 6; week++) {
            let rowHTML = '<tr>';
            
            // 7 days per week
            for (let dayOfWeek = 0; dayOfWeek < 7; dayOfWeek++) {
                // Fill empty cells at the beginning
                if (week === 0 && dayOfWeek < startDayIndex) {
                    rowHTML += '<td class="empty"></td>';
                    continue;
                }
                
                // Stop if we've added all days
                if (dayCounter > totalDays) {
                    rowHTML += '<td class="empty"></td>';
                    continue;
                }
                
                // Create day cell
                const dateFormatted = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(dayCounter).padStart(2, '0')}`;
                const dayDate = new Date(currentYear, currentMonth, dayCounter);
                
                // Check if this day has data - FIXED LOGIC
                const dayData = calendarData[dateFormatted];
                let hasData = false;
                
                if (dayData) {
                    // Check each data type
                    const hasProtein = dayData.protein && (
                        dayData.protein.consumed > 0 || 
                        (dayData.protein.history && dayData.protein.history.length > 0)
                    );
                    
                    const hasWorkout = dayData.workout && 
                        dayData.workout.history && 
                        dayData.workout.history.length > 0;
                    
                    const hasJournal = dayData.journal && 
                        dayData.journal.entries && 
                        dayData.journal.entries.length > 0;
                    
                    hasData = hasProtein || hasWorkout || hasJournal;
                }
                
                // Determine cell class
                let cellClass = '';
                if (dateFormatted === todayFormatted) {
                    cellClass = 'today';
                } else if (dayDate > today) {
                    cellClass = 'future-day';
                } else {
                    // Past days
                    cellClass = hasData ? 'completed-day' : 'missed-day';
                }
                
                // Add has-data indicator if applicable
                if (hasData && cellClass !== 'future-day') {
                    cellClass += ' has-data';
                }
                
                rowHTML += `<td class="${cellClass}" data-date="${dateFormatted}">`;
                rowHTML += `<div class="calendar-day">${dayCounter}</div>`;
                
                // Add data count indicators
                if (hasData) {
                    let indicatorHTML = '<div class="data-indicators">';
                    if (dayData.protein && dayData.protein.consumed > 0) {
                        indicatorHTML += '<span class="protein-indicator" title="Protein"><i class="fas fa-egg"></i></span>';
                    }
                    if (dayData.workout && dayData.workout.history && dayData.workout.history.length > 0) {
                        indicatorHTML += '<span class="workout-indicator" title="Workout"><i class="fas fa-dumbbell"></i></span>';
                    }
                    if (dayData.journal && dayData.journal.entries && dayData.journal.entries.length > 0) {
                        indicatorHTML += '<span class="journal-indicator" title="Journal"><i class="fas fa-book"></i></span>';
                    }
                    indicatorHTML += '</div>';
                    rowHTML += indicatorHTML;
                }
                
                rowHTML += '</td>';
                
                dayCounter++;
            }
            
            rowHTML += '</tr>';
            calendarHTML += rowHTML;
            
            // Stop creating rows if we've added all days
            if (dayCounter > totalDays) {
                break;
            }
        }
        
        calendarBody.innerHTML = calendarHTML;
        
        // Add click event listeners to all date cells
        document.querySelectorAll('.calendar-table td[data-date]').forEach(cell => {
            cell.addEventListener('click', function() {
                const date = this.dataset.date;
                const dayData = calendarData[date];
                showDayDetails(date, dayData);
            });
        });
    }
    
    function updateCurrentMonthText() {
        const lang = document.documentElement.lang || 'id';
        const monthNames = {
            id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 
                 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
            en: ['January', 'February', 'March', 'April', 'May', 'June', 
                 'July', 'August', 'September', 'October', 'November', 'December']
        };
        
        const monthName = monthNames[lang][currentMonth] || monthNames['id'][currentMonth];
        currentMonthElement.textContent = `${monthName} ${currentYear}`;
    }
    
    function formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    function loadCalendarData() {
        try {
            const savedData = localStorage.getItem('calendarData');
            if (savedData) {
                const parsedData = JSON.parse(savedData);
                console.log('Loaded calendar data for', Object.keys(parsedData).length, 'days');
                return parsedData;
            }
        } catch (error) {
            console.error('Error loading calendar data:', error);
        }
        return {};
    }
    
    function saveCalendarData() {
        try {
            localStorage.setItem('calendarData', JSON.stringify(calendarData));
            console.log('Calendar data saved for', Object.keys(calendarData).length, 'days');
        } catch (error) {
            console.error('Error saving calendar data:', error);
        }
    }
    
    // Function to update calendar data when tracker data is saved
    window.updateCalendarData = function(trackerData, dateString) {
        if (!dateString) {
            dateString = formatDate(new Date());
        }
        
        console.log('Updating calendar for date:', dateString, 'with data:', trackerData);
        
        // Ensure trackerData has the right structure
        const processedData = {
            protein: {
                target: trackerData.protein?.target || 120,
                consumed: trackerData.protein?.consumed || 0,
                history: trackerData.protein?.history ? [...trackerData.protein.history] : []
            },
            workout: {
                history: trackerData.workout?.history ? [...trackerData.workout.history] : []
            },
            journal: {
                entries: trackerData.journal?.entries ? [...trackerData.journal.entries] : []
            }
        };
        
        // Save to calendar data
        calendarData[dateString] = processedData;
        
        saveCalendarData();
        renderCalendar();
        
        // Log for debugging
        const hasData = processedData.protein.consumed > 0 || 
                       processedData.workout.history.length > 0 || 
                       processedData.journal.entries.length > 0;
        console.log('Day', dateString, 'has data:', hasData, processedData);
    };
    
    // Function to show day details in modal
    function showDayDetails(dateString, dayData) {
        // Update modal title with date
        const lang = document.documentElement.lang || 'id';
        const date = new Date(dateString);
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        
        if (lang === 'id') {
            document.getElementById('dayDetailTitle').textContent = 
                `Detail Hari: ${date.toLocaleDateString('id-ID', options)}`;
        } else {
            document.getElementById('dayDetailTitle').textContent = 
                `Day Details: ${date.toLocaleDateString('en-US', options)}`;
        }
        
        // Update modal body content
        const modalBody = document.getElementById('dayDetailBody');
        
        // Check if day has any data
        const hasData = dayData && (
            (dayData.protein && dayData.protein.consumed > 0) ||
            (dayData.workout && dayData.workout.history && dayData.workout.history.length > 0) ||
            (dayData.journal && dayData.journal.entries && dayData.journal.entries.length > 0)
        );
        
        if (!hasData) {
            // No data for this day
            modalBody.innerHTML = `
                <div class="no-data-message">
                    <i class="fas fa-calendar-times"></i>
                    <p id="noDataForDayText">Tidak ada data untuk hari ini</p>
                </div>
            `;
        } else {
            // Has data - show summary
            const proteinConsumed = (dayData.protein && dayData.protein.consumed) || 0;
            const proteinTarget = (dayData.protein && dayData.protein.target) || 120;
            const workouts = (dayData.workout && dayData.workout.history && dayData.workout.history.length) || 0;
            const journalEntries = (dayData.journal && dayData.journal.entries && dayData.journal.entries.length) || 0;
            
            modalBody.innerHTML = `
                <div class="day-summary">
                    <div class="summary-item">
                        <span id="totalProteinLabel">Total Protein:</span>
                        <span><strong>${proteinConsumed}g</strong> / ${proteinTarget}g (${Math.round((proteinConsumed / proteinTarget) * 100)}%)</span>
                    </div>
                    <div class="summary-item">
                        <span id="totalWorkoutsLabel">Total Workout:</span>
                        <span><strong>${workouts}</strong> sesi</span>
                    </div>
                    <div class="summary-item">
                        <span id="journalEntriesLabel">Catatan Harian:</span>
                        <span><strong>${journalEntries}</strong> entri</span>
                    </div>
                </div>
                <div class="day-activities">
                    <h4 style="margin-bottom: 1rem; color: var(--primary);">Detail Aktivitas:</h4>
                    ${renderActivityDetails(dayData, lang)}
                </div>
            `;
        }
        
        // Show modal
        dayDetailModal.classList.add('show');
        
        // Update text based on language
        updateModalText(lang);
    }
    
    function renderActivityDetails(dayData, lang) {
        let html = '';
        
        // Protein history
        if (dayData.protein && dayData.protein.history && dayData.protein.history.length > 0) {
            html += `<h5 style="margin-top: 1rem; color: var(--success);"><i class="fas fa-egg"></i> ${lang === 'id' ? 'Konsumsi Protein:' : 'Protein Intake:'}</h5>`;
            html += '<ul style="margin-left: 1.5rem; margin-bottom: 1rem;">';
            dayData.protein.history.forEach(item => {
                html += `<li style="margin-bottom: 0.3rem; padding: 0.3rem 0; border-bottom: 1px solid var(--border);">`;
                html += `<strong>${item.amount}g</strong> protein`;
                if (item.time) {
                    html += ` - ${item.time}`;
                }
                html += `</li>`;
            });
            html += `<li style="margin-top: 0.5rem; font-weight: bold;">`;
            html += `Total: <strong>${dayData.protein.consumed || 0}g</strong> protein`;
            html += `</li>`;
            html += '</ul>';
        }
        
        // Workout history
        if (dayData.workout && dayData.workout.history && dayData.workout.history.length > 0) {
            html += `<h5 style="margin-top: 1rem; color: var(--primary);"><i class="fas fa-dumbbell"></i> ${lang === 'id' ? 'Workout:' : 'Workouts:'}</h5>`;
            html += '<ul style="margin-left: 1.5rem; margin-bottom: 1rem;">';
            dayData.workout.history.forEach(item => {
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
                
                html += `<li style="margin-bottom: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid var(--border);">`;
                html += `<div><strong>${workoutTypeNames[item.type] ? workoutTypeNames[item.type][lang] : item.type}</strong></div>`;
                html += `<div>${item.duration} ${lang === 'id' ? 'menit' : 'minutes'} (${intensityNames[item.intensity] ? intensityNames[item.intensity][lang] : item.intensity})</div>`;
                if (item.notes) {
                    html += `<div><em>${item.notes}</em></div>`;
                }
                if (item.time) {
                    html += `<div style="font-size: 0.9em; color: var(--text-light);">${item.time}</div>`;
                }
                html += `</li>`;
            });
            html += '</ul>';
        }
        
        // Journal entries
        if (dayData.journal && dayData.journal.entries && dayData.journal.entries.length > 0) {
            html += `<h5 style="margin-top: 1rem; color: var(--accent);"><i class="fas fa-book"></i> ${lang === 'id' ? 'Catatan Harian:' : 'Journal Entries:'}</h5>`;
            html += '<ul style="margin-left: 1.5rem;">';
            dayData.journal.entries.forEach(entry => {
                html += `<li style="margin-bottom: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border);">`;
                html += `<strong style="display: block; margin-bottom: 0.3rem; color: var(--text);">${entry.title || 'Tanpa judul'}</strong>`;
                if (entry.time) {
                    html += `<small style="color: var(--text-light);">${entry.time}</small>`;
                }
                html += `<div style="margin-top: 0.5rem; padding: 0.5rem; background-color: var(--bg); border-radius: 8px;">${entry.content || ''}</div>`;
                html += `</li>`;
            });
            html += '</ul>';
        }
        
        return html || `<p style="color: var(--text-light); font-style: italic; text-align: center; padding: 1rem;">${lang === 'id' ? 'Tidak ada detail aktivitas' : 'No activity details'}</p>`;
    }
    
    function updateModalText(lang) {
        const elements = {
            dayDetailTitle: lang === 'id' ? 'Detail Hari' : 'Day Details',
            totalProteinLabel: lang === 'id' ? 'Total Protein:' : 'Total Protein:',
            totalWorkoutsLabel: lang === 'id' ? 'Total Workout:' : 'Total Workouts:',
            journalEntriesLabel: lang === 'id' ? 'Catatan Harian:' : 'Journal Entries:',
            noDataForDayText: lang === 'id' ? 'Tidak ada data untuk hari ini' : 'No data for this day',
            closeModal: lang === 'id' ? 'Tutup' : 'Close'
        };
        
        for (const [id, text] of Object.entries(elements)) {
            const element = document.getElementById(id);
            if (element) element.textContent = text;
        }
    }
    
    // Update calendar when language changes
    document.addEventListener('languageChanged', () => {
        updateCurrentMonthText();
        updateCalendarText();
        renderCalendar();
    });
    
    function updateCalendarText() {
        const lang = document.documentElement.lang || 'id';
        const elements = {
            calendarTitle: lang === 'id' ? 'Kalender Progress' : 'Progress Calendar',
            legendCompleted: lang === 'id' ? 'Hari dengan catatan' : 'Day with entries',
            legendMissed: lang === 'id' ? 'Hari terlewat (tanpa data)' : 'Missed day (no data)',
            legendToday: lang === 'id' ? 'Hari ini' : 'Today',
            legendFuture: lang === 'id' ? 'Hari mendatang' : 'Future day'
        };
        
        for (const [id, text] of Object.entries(elements)) {
            const element = document.getElementById(id);
            if (element) element.textContent = text;
        }
    }
    
    // Initialize calendar with today's data if not exists
    const today = formatDate(new Date());
    if (!calendarData[today]) {
        calendarData[today] = {
            protein: { target: 120, consumed: 0, history: [] },
            workout: { history: [] },
            journal: { entries: [] }
        };
        saveCalendarData();
    }
    
    // Debug helper
    window.debugCalendar = function() {
        console.log('=== CALENDAR DEBUG INFO ===');
        console.log('Current month:', currentMonth, 'Year:', currentYear);
        console.log('Calendar data entries:', Object.keys(calendarData).length);
        console.log('Today:', today, 'Data:', calendarData[today]);
        console.log('All dates with data:', Object.keys(calendarData).filter(date => {
            const day = calendarData[date];
            return (day.protein && day.protein.consumed > 0) ||
                   (day.workout && day.workout.history && day.workout.history.length > 0) ||
                   (day.journal && day.journal.entries && day.journal.entries.length > 0);
        }));
    };
    
    // Auto-refresh calendar every minute to catch updates
    setInterval(() => {
        const newCalendarData = loadCalendarData();
        if (JSON.stringify(newCalendarData) !== JSON.stringify(calendarData)) {
            calendarData = newCalendarData;
            renderCalendar();
        }
    }, 60000);
});