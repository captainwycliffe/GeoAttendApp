const router = require('express').Router();
const db = require('../db');
const { requireAuth, requireRole } = require('../auth');

// POST /attendance — student marks attendance
router.post('/', requireAuth, requireRole('student'), (req, res) => {
  const { session_id, status = 'present' } = req.body;
  if (!session_id) return res.status(400).json({ error: 'session_id is required' });

  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND is_active = 1').get(session_id);
  if (!session) return res.status(404).json({ error: 'No active session found' });

  try {
    db.prepare(`
      INSERT INTO attendance (session_id, student_id, status)
      VALUES (?, ?, ?)
      ON CONFLICT(session_id, student_id) DO UPDATE SET status = excluded.status, marked_at = datetime('now')
    `).run(session_id, req.user.id, status);

    res.json({ message: 'Attendance recorded', status });
  } catch (e) {
    res.status(500).json({ error: 'Failed to record attendance' });
  }
});

// GET /attendance/my — student's own attendance history
router.get('/my', requireAuth, requireRole('student'), (req, res) => {
  const records = db.prepare(`
    SELECT a.*, s.room, s.started_at as session_date,
           c.code as course_code, c.name as course_name
    FROM attendance a
    JOIN sessions s ON s.id = a.session_id
    JOIN courses c ON c.id = s.course_id
    WHERE a.student_id = ?
    ORDER BY a.marked_at DESC
  `).all(req.user.id);

  const total = records.length;
  const present = records.filter(r => r.status === 'present').length;
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;

  res.json({ records, summary: { total, present, absent: total - present, rate } });
});

module.exports = router;
