// Syntactic and semantic validation middleware

// HTML escape helper to prevent HTML injection/XSS (syntactic sanitation)
function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

function validateHabitInput(req, res, next) {
  const { name } = req.body;

  // Syntactic verification
  if (req.method === 'POST') {
    if (name === undefined) {
      return res.status(400).json({ error: 'Habit name is required' });
    }
  }

  if (name !== undefined) {
    if (typeof name !== 'string') {
      return res.status(400).json({ error: 'Habit name must be a string' });
    }

    const cleanedName = name.replace(/\s+/g, ' ').trim();
    if (!cleanedName) {
      return res.status(400).json({ error: 'Habit name cannot be empty' });
    }

    if (cleanedName.length > 40) {
      return res.status(400).json({ error: 'Habit name cannot exceed 40 characters' });
    }

    // Sanitize input
    req.body.name = escapeHTML(cleanedName);
  }

  next();
}

function validateMoodInput(req, res, next) {
  const { mood } = req.body;
  const validMoods = ['calm', 'focused', 'energetic', 'anxious', 'tired', ''];

  if (mood === undefined) {
    return res.status(400).json({ error: 'Mood field is required' });
  }

  if (typeof mood !== 'string') {
    return res.status(400).json({ error: 'Mood must be a string' });
  }

  if (!validMoods.includes(mood)) {
    return res.status(400).json({ error: 'Invalid mood value' });
  }

  next();
}

function validateJournalInput(req, res, next) {
  const { entry } = req.body;

  if (entry === undefined) {
    return res.status(400).json({ error: 'Journal entry is required' });
  }

  if (typeof entry !== 'string') {
    return res.status(400).json({ error: 'Journal entry must be a string' });
  }

  if (entry.length > 1000) {
    return res.status(400).json({ error: 'Journal entry cannot exceed 1000 characters' });
  }

  next();
}

module.exports = {
  validateHabitInput,
  validateMoodInput,
  validateJournalInput
};
