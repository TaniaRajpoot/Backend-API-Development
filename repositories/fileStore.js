const fs = require('fs').promises;
const path = require('path');

const defaultStore = {
  theme: 'light',
  habits: [
    { id: '1', name: 'Drink 8 glasses of water', completed: false },
    { id: '2', name: '10 minutes of deep breathing', completed: false },
    { id: '3', name: 'Stretch and move body', completed: false },
    { id: '4', name: 'Write evening reflection journal', completed: false }
  ],
  mood: '',
  journal: '',
  streak: 0,
  lastCompletedDate: '',
  lastActiveDate: ''
};

class FileStore {
  constructor() {
    this.filePath = process.env.DATA_FILE_PATH || path.join(__dirname, '../data/store.json');
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return;

    try {
      const dir = path.dirname(this.filePath);
      await fs.mkdir(dir, { recursive: true });
      
      try {
        await fs.access(this.filePath);
      } catch {
        // File does not exist, write default content
        await fs.writeFile(this.filePath, JSON.stringify(defaultStore, null, 2), 'utf-8');
      }
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize file store:', error);
      throw error;
    }
  }

  async read() {
    await this.init();
    try {
      const data = await fs.readFile(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading from file store:', error);
      return defaultStore;
    }
  }

  async write(data) {
    await this.init();
    try {
      await fs.writeFile(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
      return true;
    } catch (error) {
      console.error('Error writing to file store:', error);
      throw error;
    }
  }
}

module.exports = new FileStore();
