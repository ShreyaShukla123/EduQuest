const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  class:     { type: Number, required: true, min: 1, max: 4 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subject', subjectSchema);
