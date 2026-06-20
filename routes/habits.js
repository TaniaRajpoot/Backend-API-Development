const express = require('express');
const router = express.Router();
const habitsController = require('../controllers/habits');
const { validateHabitInput } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

router.get('/', habitsController.getHabits);
router.post('/', authenticate, validateHabitInput, habitsController.addHabit);
router.put('/:id', authenticate, habitsController.toggleHabit);
router.delete('/:id', authenticate, habitsController.deleteHabit);
router.put('/theme', authenticate, habitsController.updateTheme);

module.exports = router;
