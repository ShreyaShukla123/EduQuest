const express = require('express');
const router = express.Router();
const Subject = require('../models/Subject');
const auth = require('../middleware/auth');

// GET all subjects (optionally filtered by class)
router.get('/', auth, async (req, res) => {
  try {
    const query = {};
    if (req.query.class) query.class = Number(req.query.class);
    const subjects = await Subject.find(query).sort({ class: 1, name: 1 });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Teacher: create subject
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Only teachers can add subjects' });
    const { name, class: cls } = req.body;
    if (!name || !cls) return res.status(400).json({ message: 'Name and class are required' });
    const exists = await Subject.findOne({ name: name.trim(), class: cls });
    if (exists) return res.status(400).json({ message: 'Subject already exists for this class' });
    const subject = await Subject.create({ name: name.trim(), class: Number(cls), createdBy: req.user._id });
    res.status(201).json(subject);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Teacher: delete subject
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Only teachers can delete subjects' });
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ message: 'Subject deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
