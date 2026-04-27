const mongoose = require('mongoose');

const gamifiedProgressSchema = new mongoose.Schema({
  student:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  level:            { type: mongoose.Schema.Types.ObjectId, ref: 'Level', required: true },
  puzzleCompleted:  { type: Boolean, default: false },
  completedAt:      { type: Date }
});

gamifiedProgressSchema.index({ student: 1, level: 1 }, { unique: true });

module.exports = mongoose.model('GamifiedProgress', gamifiedProgressSchema);
