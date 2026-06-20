const fileStore = require('../repositories/fileStore');

class HabitsService {
  // Helper to format Date objects as local YYYY-MM-DD
  getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Check if a YYYY-MM-DD date string was yesterday
  isYesterday(dateStr) {
    if (!dateStr) return false;
    
    const parts = dateStr.split('-');
    const recordDate = new Date(parts[0], parts[1] - 1, parts[2]); // local timezone
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    return recordDate.getFullYear() === yesterday.getFullYear() &&
           recordDate.getMonth() === yesterday.getMonth() &&
           recordDate.getDate() === yesterday.getDate();
  }

  // Validate the streak: if the user missed a day, reset streak to 0
  async validateStreak(state) {
    const todayStr = this.getLocalDateString();
    
    if (state.lastCompletedDate && 
        state.lastCompletedDate !== todayStr && 
        !this.isYesterday(state.lastCompletedDate)) {
      state.streak = 0;
      state.lastCompletedDate = '';
    }
    
    state.lastActiveDate = todayStr;
    return state;
  }

  // Calculate streak based on current habits completion
  handleStreakCalculation(state) {
    const todayStr = this.getLocalDateString();
    const total = state.habits.length;
    const completed = state.habits.filter(h => h.completed).length;

    if (total > 0 && completed === total) {
      // All habits are completed today
      if (state.lastCompletedDate !== todayStr) {
        if (this.isYesterday(state.lastCompletedDate)) {
          state.streak += 1;
        } else if (state.lastCompletedDate === '') {
          state.streak = 1;
        } else {
          state.streak = 1;
        }
        state.lastCompletedDate = todayStr;
      }
    } else {
      // Habits are incomplete today
      // If we previously completed them today, but unchecked something, rollback the streak
      if (state.lastCompletedDate === todayStr) {
        state.lastCompletedDate = '';
        if (state.streak > 0) {
          state.streak -= 1;
        }
      }
    }
  }

  async getAll() {
    let state = await fileStore.read();
    state = await this.validateStreak(state);
    await fileStore.write(state);
    return state;
  }

  async addHabit(name) {
    const state = await fileStore.read();
    
    // Clean name
    const cleanedName = name.replace(/\s+/g, ' ').trim();
    if (!cleanedName) {
      throw new Error('Habit name cannot be empty');
    }

    // Check duplicate
    const duplicate = state.habits.some(
      h => h.name.toLowerCase() === cleanedName.toLowerCase()
    );
    if (duplicate) {
      const err = new Error('This habit already exists for today.');
      err.statusCode = 400;
      throw err;
    }

    const newHabit = {
      id: Date.now().toString(),
      name: cleanedName,
      completed: false
    };

    state.habits.push(newHabit);
    this.handleStreakCalculation(state);
    
    await fileStore.write(state);
    return state;
  }

  async toggleHabit(id) {
    const state = await fileStore.read();
    
    const habitIndex = state.habits.findIndex(h => h.id === id);
    if (habitIndex === -1) {
      const err = new Error('Habit not found');
      err.statusCode = 404;
      throw err;
    }

    state.habits[habitIndex].completed = !state.habits[habitIndex].completed;
    this.handleStreakCalculation(state);
    
    await fileStore.write(state);
    return state;
  }

  async deleteHabit(id) {
    const state = await fileStore.read();
    
    const initialLength = state.habits.length;
    state.habits = state.habits.filter(h => h.id !== id);
    
    if (state.habits.length === initialLength) {
      const err = new Error('Habit not found');
      err.statusCode = 404;
      throw err;
    }

    this.handleStreakCalculation(state);
    
    await fileStore.write(state);
    return state;
  }

  async updateTheme(theme) {
    const state = await fileStore.read();
    state.theme = theme === 'dark' ? 'dark' : 'light';
    await fileStore.write(state);
    return state;
  }
}

module.exports = new HabitsService();
