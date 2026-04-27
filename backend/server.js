const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth',     require('./routes/auth'));
app.use('/api/levels',   require('./routes/levels'));
app.use('/api/materials',require('./routes/materials'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/chat',     require('./routes/chat'));
app.use('/api/badges',   require('./routes/badges'));
app.use('/api/subjects', require('./routes/subjects'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/gamified', require('./routes/gamified'));
app.use('/api/announcements', require('./routes/announcements'));
app.use('/api/leaderboard', require('./routes/leaderboard'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
