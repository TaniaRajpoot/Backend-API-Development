const fileStore = require('../repositories/fileStore');

class JournalMoodsService {
  async getState() {
    return await fileStore.read();
  }

  async saveMood(mood) {
    const validMoods = ['calm', 'focused', 'energetic', 'anxious', 'tired'];
    if (mood && !validMoods.includes(mood)) {
      const err = new Error('Invalid mood value');
      err.statusCode = 400;
      throw err;
    }

    const state = await fileStore.read();
    state.mood = mood || '';
    await fileStore.write(state);
    return state;
  }

  async saveJournal(entry) {
    const cleanedEntry = (entry || '').trim();
    if (cleanedEntry.length > 1000) {
      const err = new Error('Journal entry exceeds the 1000 character limit');
      err.statusCode = 400;
      throw err;
    }

    const state = await fileStore.read();
    state.journal = cleanedEntry;
    await fileStore.write(state);
    return state;
  }
}

module.exports = new JournalMoodsService();
