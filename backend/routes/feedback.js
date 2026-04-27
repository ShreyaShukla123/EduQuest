const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const auth = require('../middleware/auth');

// Student: submit feedback
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Only students can submit feedback' });
    const { subject, rating, message } = req.body;
    if (!rating || !message) return res.status(400).json({ message: 'Rating and message are required' });
    const fb = await Feedback.create({
      student: req.user._id,
      studentName: req.user.name,
      studentClass: req.user.class,
      subject: subject || 'General',
      rating: Number(rating),
      message: message.trim()
    });
    res.status(201).json(fb);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Teacher: view all feedback
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Only teachers can view feedback' });
    const query = {};
    if (req.query.class) query.studentClass = Number(req.query.class);
    if (req.query.subject) query.subject = req.query.subject;
    const feedbacks = await Feedback.find(query).sort({ createdAt: -1 }).populate('student', 'name regNo class');
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Teacher: delete feedback
router.delete('/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });
    await Feedback.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
