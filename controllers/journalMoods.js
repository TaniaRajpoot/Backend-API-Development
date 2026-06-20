const journalMoodsService = require('../services/journalMoods');

async function getDashboardState(req, res) {
  try {
    const state = await journalMoodsService.getState();
    res.status(200).json(state);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}

async function saveMood(req, res) {
  try {
    const { mood } = req.body;
    const state = await journalMoodsService.saveMood(mood);
    res.status(200).json(state);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ error: error.message });
  }
}

async function saveJournal(req, res) {
  try {
    const { entry } = req.body;
    const state = await journalMoodsService.saveJournal(entry);
    res.status(200).json(state);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ error: error.message });
  }
}

module.exports = {
  getDashboardState,
  saveMood,
  saveJournal
};
