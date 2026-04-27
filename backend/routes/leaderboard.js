const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Score = require('../models/Score');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    const query = { role: 'student' };
    if (req.query.class) query.class = Number(req.query.class);
    const students = await User.find(query)
      .select('name class totalPoints loginStreak currentLevel')
      .sort({ totalPoints: -1 })
      .limit(20);

    const leaderboard = await Promise.all(students.map(async (s, i) => {
      const passedCount = await Score.countDocuments({ student: s._id, passed: true });
      return { rank: i + 1, ...s.toObject(), passedLevels: passedCount };
    }));

    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
