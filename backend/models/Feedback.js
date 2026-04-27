const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  student:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String },
  studentClass:{ type: Number },
  subject:     { type: String, default: 'General' },
  rating:      { type: Number, min: 1, max: 5, required: true },
  message:     { type: String, required: true, trim: true },
  createdAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model('Feedback', feedbackSchema);
