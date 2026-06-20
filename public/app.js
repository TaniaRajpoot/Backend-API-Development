/**
 * GroundedLife — Main Application Logic (API Integration Version)
 * Implements client-side state synchronized with Express backend API endpoints.
 */

document.addEventListener('DOMContentLoaded', () => {
  const API_TOKEN = 'grounded-user-token-2026';
  const API_HEADERS = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${API_TOKEN}`
  };

  // State object populated from API
  let state = {
    theme: 'light',
    habits: [],
    mood: '',
    journal: '',
    streak: 0,
    lastCompletedDate: '',
    lastActiveDate: ''
  };

  let currentFilter = 'all'; // 'all', 'active', 'completed'

  // DOM Elements Selection
  const themeToggleBtn = document.getElementById('theme-toggle');
  const iconMoon = themeToggleBtn.querySelector('.icon-moon');
  const iconSun = themeToggleBtn.querySelector('.icon-sun');
  
  const currentDateEl = document.getElementById('current-date');
  const greetingHeading = document.getElementById('greeting-heading');
  
  const habitForm = document.getElementById('add-habit-form');
  const habitInput = document.getElementById('habit-input');
  const formError = document.getElementById('form-error');
  const habitList = document.getElementById('habit-list');
  const emptyState = document.getElementById('empty-state');
  
  const filterAll = document.getElementById('filter-all');
  const filterActive = document.getElementById('filter-active');
  const filterCompleted = document.getElementById('filter-completed');
  
  const completionRatioEl = document.getElementById('completion-ratio');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const progressBarAccessibility = document.getElementById('progress-bar-accessibility');
  const streakCountEl = document.getElementById('streak-count');
  const completedCountEl = document.getElementById('completed-count');
  
  const moodButtons = document.querySelectorAll('.mood-btn');
  const journalForm = document.getElementById('journal-form');
  const journalTextarea = document.getElementById('journal-entry');
  const charUsedEl = document.getElementById('char-used');
  const journalSuccess = document.getElementById('journal-success');

  // Fetch complete state from backend and setup page
  async function init() {
    setupDateTime();
    await fetchState();
    attachEventListeners();
  }

  // Set the current date and dynamic greeting in the Hero area
  function setupDateTime() {
    const today = new Date();
    
    // Format Date: e.g. "Tuesday, June 16, 2026"
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.textContent = today.toLocaleDateString('en-US', options);

    // Time-based greeting
    const hours = today.getHours();
    let greeting = 'Good morning';
    if (hours >= 12 && hours < 18) {
      greeting = 'Good afternoon';
    } else if (hours >= 18) {
      greeting = 'Good evening';
    }
    
    greetingHeading.textContent = `${greeting}, Intern!`;
  }

  // Load backend state
  async function fetchState() {
    try {
      const response = await fetch('/api/state');
      if (!response.ok) throw new Error('Failed to load dashboard state');
      
      const data = await response.json();
      state = data;
      
      applyTheme(state.theme);
      applyMoodSelection(state.mood);
      applyJournalEntry(state.journal);
      renderHabits();
      updateMetricsUI();
    } catch (error) {
      console.error('Error fetching state:', error);
      formError.textContent = 'Unable to connect to the backend server.';
    }
  }

  // Theme Management
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    state.theme = theme;

    if (theme === 'dark') {
      iconMoon.style.display = 'none';
      iconSun.style.display = 'block';
      themeToggleBtn.setAttribute('aria-label', 'Switch to light mode');
    } else {
      iconMoon.style.display = 'block';
      iconSun.style.display = 'none';
      themeToggleBtn.setAttribute('aria-label', 'Toggle dark mode');
    }
  }

  async function toggleTheme() {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    
    try {
      const response = await fetch('/api/habits/theme', {
        method: 'PUT',
        headers: API_HEADERS,
        body: JSON.stringify({ theme: newTheme })
      });
      if (!response.ok) throw new Error('Failed to save theme settings');
      
      const data = await response.json();
      applyTheme(data.theme);
    } catch (error) {
      console.error('Theme toggle failed:', error);
    }
  }

  // Habits rendering
  function renderHabits() {
    habitList.innerHTML = '';

    const filteredHabits = state.habits.filter(habit => {
      if (currentFilter === 'active') return !habit.completed;
      if (currentFilter === 'completed') return habit.completed;
      return true;
    });

    if (filteredHabits.length === 0) {
      habitList.style.display = 'none';
      emptyState.style.display = 'flex';
    } else {
      habitList.style.display = 'flex';
      emptyState.style.display = 'none';

      filteredHabits.forEach(habit => {
        const li = document.createElement('li');
        li.className = `habit-item ${habit.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', habit.id);

        li.innerHTML = `
          <div class="habit-item-left">
            <label class="checkbox-container" aria-label="Mark '${habit.name}' as ${habit.completed ? 'incomplete' : 'complete'}">
              <input type="checkbox" ${habit.completed ? 'checked' : ''}>
              <span class="checkmark"></span>
            </label>
            <span class="habit-text" tabindex="0">${habit.name}</span>
          </div>
          <button class="btn-delete" aria-label="Delete habit '${habit.name}'" title="Delete habit">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        `;

        const checkbox = li.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => toggleHabit(habit.id));

        const deleteBtn = li.querySelector('.btn-delete');
        deleteBtn.addEventListener('click', () => deleteHabit(habit.id));

        habitList.appendChild(li);
      });
    }
  }

  async function addHabit(name) {
    const cleanedName = name.replace(/\s+/g, ' ').trim();
    if (!cleanedName) return;

    formError.textContent = '';

    try {
      const response = await fetch('/api/habits', {
        method: 'POST',
        headers: API_HEADERS,
        body: JSON.stringify({ name: cleanedName })
      });

      const data = await response.json();

      if (!response.ok) {
        formError.textContent = data.error || 'Failed to add habit';
        return;
      }

      state = data;
      renderHabits();
      updateMetricsUI();

      habitInput.value = '';
      habitInput.focus();
    } catch (error) {
      console.error('Error adding habit:', error);
      formError.textContent = 'Server connection error.';
    }
  }

  async function toggleHabit(id) {
    try {
      const response = await fetch(`/api/habits/${id}`, {
        method: 'PUT',
        headers: API_HEADERS
      });
      if (!response.ok) throw new Error('Failed to toggle habit completion');
      
      const data = await response.json();
      state = data;
      renderHabits();
      updateMetricsUI();
    } catch (error) {
      console.error('Error toggling habit:', error);
    }
  }

  async function deleteHabit(id) {
    try {
      const response = await fetch(`/api/habits/${id}`, {
        method: 'DELETE',
        headers: API_HEADERS
      });
      if (!response.ok) throw new Error('Failed to delete habit');
      
      const data = await response.json();
      state = data;
      renderHabits();
      updateMetricsUI();
    } catch (error) {
      console.error('Error deleting habit:', error);
    }
  }

  function changeFilter(filter) {
    currentFilter = filter;
    
    [filterAll, filterActive, filterCompleted].forEach(btn => btn.classList.remove('active'));
    [filterAll, filterActive, filterCompleted].forEach(btn => btn.setAttribute('aria-selected', 'false'));
    
    if (filter === 'all') {
      filterAll.classList.add('active');
      filterAll.setAttribute('aria-selected', 'true');
    } else if (filter === 'active') {
      filterActive.classList.add('active');
      filterActive.setAttribute('aria-selected', 'true');
    } else if (filter === 'completed') {
      filterCompleted.classList.add('active');
      filterCompleted.setAttribute('aria-selected', 'true');
    }

    renderHabits();
  }

  // Update metrics UI elements based on state loaded from API
  function updateMetricsUI() {
    const total = state.habits.length;
    const completed = state.habits.filter(h => h.completed).length;
    
    let percentage = 0;
    if (total > 0) {
      percentage = Math.round((completed / total) * 100);
    }
    
    completionRatioEl.textContent = `${percentage}%`;
    progressBarFill.style.width = `${percentage}%`;
    progressBarAccessibility.setAttribute('aria-valuenow', percentage);
    completedCountEl.textContent = completed;
    streakCountEl.textContent = state.streak;
  }

  // Mood Picker Updates
  function applyMoodSelection(mood) {
    moodButtons.forEach(btn => btn.setAttribute('aria-checked', 'false'));
    if (mood) {
      const activeMoodBtn = document.querySelector(`.mood-btn[data-mood="${mood}"]`);
      if (activeMoodBtn) {
        activeMoodBtn.setAttribute('aria-checked', 'true');
      }
    }
  }

  async function selectMood(element) {
    const selectedMood = element.getAttribute('data-mood');
    
    try {
      const response = await fetch('/api/mood', {
        method: 'POST',
        headers: API_HEADERS,
        body: JSON.stringify({ mood: selectedMood })
      });
      if (!response.ok) throw new Error('Failed to save mood settings');
      
      const data = await response.json();
      state = data;
      applyMoodSelection(state.mood);
    } catch (error) {
      console.error('Error saving mood:', error);
    }
  }

  // Journal Reflections
  function applyJournalEntry(journal) {
    if (journal) {
      journalTextarea.value = journal;
      charUsedEl.textContent = journal.length;
    } else {
      journalTextarea.value = '';
      charUsedEl.textContent = 0;
    }
  }

  async function handleJournalSubmit(event) {
    event.preventDefault();
    const entryText = journalTextarea.value.trim();
    
    try {
      const response = await fetch('/api/journal', {
        method: 'POST',
        headers: API_HEADERS,
        body: JSON.stringify({ entry: entryText })
      });
      if (!response.ok) throw new Error('Failed to save journal reflection');
      
      const data = await response.json();
      state = data;
      applyJournalEntry(state.journal);

      journalSuccess.style.display = 'block';
      setTimeout(() => {
        journalSuccess.style.display = 'none';
      }, 3000);
    } catch (error) {
      console.error('Error saving journal:', error);
    }
  }

  // Event Listeners Coordination
  function attachEventListeners() {
    themeToggleBtn.addEventListener('click', toggleTheme);

    habitForm.addEventListener('submit', (e) => {
      e.preventDefault();
      addHabit(habitInput.value);
    });

    filterAll.addEventListener('click', () => changeFilter('all'));
    filterActive.addEventListener('click', () => changeFilter('active'));
    filterCompleted.addEventListener('click', () => changeFilter('completed'));

    moodButtons.forEach(btn => {
      btn.addEventListener('click', () => selectMood(btn));
    });

    journalForm.addEventListener('submit', handleJournalSubmit);

    journalTextarea.addEventListener('input', (e) => {
      const len = e.target.value.length;
      charUsedEl.textContent = len;
    });
  }

  init();
});
