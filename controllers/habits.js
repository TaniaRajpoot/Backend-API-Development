const habitsService = require('../services/habits');

async function getHabits(req, res) {
  try {
    const state = await habitsService.getAll();
    res.status(200).json(state);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}

async function addHabit(req, res) {
  try {
    const { name } = req.body;
    const state = await habitsService.addHabit(name);
    res.status(201).json(state);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ error: error.message });
  }
}

async function toggleHabit(req, res) {
  try {
    const { id } = req.params;
    const state = await habitsService.toggleHabit(id);
    res.status(200).json(state);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ error: error.message });
  }
}

async function deleteHabit(req, res) {
  try {
    const { id } = req.params;
    const state = await habitsService.deleteHabit(id);
    res.status(200).json(state);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({ error: error.message });
  }
}

async function updateTheme(req, res) {
  try {
    const { theme } = req.body;
    const state = await habitsService.updateTheme(theme);
    res.status(200).json(state);
  } catch (error) {
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}

module.exports = {
  getHabits,
  addHabit,
  toggleHabit,
  deleteHabit,
  updateTheme
};
