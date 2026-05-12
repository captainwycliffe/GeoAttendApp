require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth',       require('./routes/auth'));
app.use('/courses',    require('./routes/courses'));
app.use('/sessions',   require('./routes/sessions'));
app.use('/attendance', require('./routes/attendance'));

app.get('/', (_, res) => res.json({ status: 'CheckIn API running' }));

app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`CheckIn backend running on port ${PORT}`));
