const express = require('express');
const router = express.Router();
const journalMoodsController = require('../controllers/journalMoods');
const { validateMoodInput, validateJournalInput } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

router.get('/state', journalMoodsController.getDashboardState);
router.post('/mood', authenticate, validateMoodInput, journalMoodsController.saveMood);
router.post('/journal', authenticate, validateJournalInput, journalMoodsController.saveJournal);

module.exports = router;
