const router = require('express').Router();
const db = require('../db');
const { requireAuth, requireRole } = require('../auth');

// POST /sessions — lecturer creates a new session
router.post('/', requireAuth, requireRole('lecturer'), (req, res) => {
  const { course_id, room, lat, lng, radius_m } = req.body;
  if (!course_id || !room) {
    return res.status(400).json({ error: 'course_id and room are required' });
  }

  const course = db.prepare('SELECT * FROM courses WHERE id = ? AND lecturer_id = ?')
    .get(course_id, req.user.id);
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const result = db.prepare(`
    INSERT INTO sessions (course_id, lecturer_id, room, lat, lng, radius_m)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(course_id, req.user.id, room, lat ?? null, lng ?? null, radius_m ?? 100);

  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(session);
});

// GET /sessions/active — get current active session for lecturer
router.get('/active', requireAuth, requireRole('lecturer'), (req, res) => {
  const session = db.prepare(`
    SELECT s.*, c.code, c.name as course_name
    FROM sessions s
    JOIN courses c ON c.id = s.course_id
    WHERE s.lecturer_id = ? AND s.is_active = 1
    ORDER BY s.started_at DESC LIMIT 1
  `).get(req.user.id);

  if (!session) return res.status(404).json({ error: 'No active session' });

  const presentCount = db.prepare(
    "SELECT COUNT(*) as count FROM attendance WHERE session_id = ? AND status = 'present'"
  ).get(session.id).count;

  res.json({ ...session, present_count: presentCount });
});

// PATCH /sessions/:id/close — lecturer closes session
router.patch('/:id/close', requireAuth, requireRole('lecturer'), (req, res) => {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND lecturer_id = ?')
    .get(req.params.id, req.user.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  db.prepare("UPDATE sessions SET is_active = 0, ended_at = datetime('now') WHERE id = ?")
    .run(session.id);

  res.json({ message: 'Session closed' });
});

// GET /sessions/:id/roster — attendance roster for a session
router.get('/:id/roster', requireAuth, requireRole('lecturer'), (req, res) => {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ? AND lecturer_id = ?')
    .get(req.params.id, req.user.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const roster = db.prepare(`
    SELECT u.id, u.name, u.student_id, u.email,
           COALESCE(a.status, 'absent') as status,
           a.marked_at
    FROM users u
    LEFT JOIN attendance a ON a.student_id = u.id AND a.session_id = ?
    WHERE u.role = 'student'
    ORDER BY u.name
  `).all(session.id);

  res.json(roster);
});

// GET /sessions — list all sessions for lecturer
router.get('/', requireAuth, requireRole('lecturer'), (req, res) => {
  const sessions = db.prepare(`
    SELECT s.*, c.code, c.name as course_name,
           (SELECT COUNT(*) FROM attendance WHERE session_id = s.id AND status = 'present') as present_count
    FROM sessions s
    JOIN courses c ON c.id = s.course_id
    WHERE s.lecturer_id = ?
    ORDER BY s.started_at DESC
  `).all(req.user.id);

  res.json(sessions);
});

module.exports = router;
