const express = require('express');
const router = express.Router();
const GamifiedProgress = require('../models/GamifiedProgress');
const Level = require('../models/Level');
const auth = require('../middleware/auth');

// Student: get their gamified progress for a class
router.get('/progress', auth, async (req, res) => {
  try {
    const cls = req.query.class || req.user.class;
    const levels = await Level.find({ class: Number(cls), type: 'gamified' }).sort({ sequenceOrder: 1 });
    const progress = await GamifiedProgress.find({ student: req.user._id });
    const progressMap = {};
    progress.forEach(p => { progressMap[p.level.toString()] = p; });

    const result = levels.map((lvl, idx) => {
      const prog = progressMap[lvl._id.toString()];
      const isFirst = idx === 0;
      const prevLvl = idx > 0 ? levels[idx - 1] : null;
      const prevProg = prevLvl ? progressMap[prevLvl._id.toString()] : null;
      const unlocked = isFirst || (prevProg && prevProg.puzzleCompleted);
      return {
        level: lvl,
        puzzleCompleted: prog ? prog.puzzleCompleted : false,
        unlocked: !!unlocked
      };
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Student: mark puzzle as completed (unlock this level's test)
router.post('/unlock', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Students only' });
    const { levelId } = req.body;
    if (!levelId) return res.status(400).json({ message: 'levelId required' });

    const prog = await GamifiedProgress.findOneAndUpdate(
      { student: req.user._id, level: levelId },
      { puzzleCompleted: true, completedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json(prog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Teacher: get all students' gamified progress
router.get('/all-progress', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });
    const progress = await GamifiedProgress.find({})
      .populate('student', 'name regNo class')
      .populate('level', 'title sequenceOrder class');
    res.json(progress);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
