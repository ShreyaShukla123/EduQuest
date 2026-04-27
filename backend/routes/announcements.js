const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const auth = require('../middleware/auth');

// Students get announcements for their class (or class=0 which is all)
// Teachers get all announcements or filter by class
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      query = { $or: [{ class: req.user.class }, { class: 0 }] };
    } else if (req.query.class) {
      query.class = Number(req.query.class);
    }
    const announcements = await Announcement.find(query)
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });
    const { title, content, class: cls } = req.body;
    if (!title?.trim() || !content?.trim()) return res.status(400).json({ message: 'Title and content required' });
    const ann = await Announcement.create({
      title: title.trim(),
      content: content.trim(),
      class: cls ?? 0,
      createdBy: req.user._id
    });
    res.status(201).json(ann);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
