const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const auth = require('../middleware/auth');

router.get('/', auth, async (req, res) => {
  try {
    // Teachers must pass ?class=N; students use their own class
    const classNum = req.user.role === 'teacher'
      ? req.query.class
      : req.user.class;
    if (!classNum) return res.status(400).json({ message: 'class parameter required' });
    const messages = await Message.find({ class: Number(classNum) }).sort({ createdAt: 1 }).limit(200);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const { content, class: bodyClass } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'Message cannot be empty' });
    // Teachers must send with a class in the body
    const classNum = req.user.role === 'teacher' ? bodyClass : req.user.class;
    if (!classNum) return res.status(400).json({ message: 'class is required for teacher messages' });
    const message = new Message({
      sender: req.user._id,
      senderName: req.user.name,
      content: content.trim(),
      isFromStudent: req.user.role === 'student',
      class: Number(classNum)
    });
    await message.save();
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
