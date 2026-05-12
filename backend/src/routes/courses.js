const router = require('express').Router();
const db = require('../db');
const { requireAuth, requireRole } = require('../auth');

// GET /courses — lecturer sees their courses, student sees all
router.get('/', requireAuth, (req, res) => {
  let courses;
  if (req.user.role === 'lecturer') {
    courses = db.prepare(`
      SELECT c.*, COUNT(DISTINCT s.id) as session_count
      FROM courses c
      LEFT JOIN sessions s ON s.course_id = c.id
      WHERE c.lecturer_id = ?
      GROUP BY c.id
      ORDER BY c.code
    `).all(req.user.id);
  } else {
    courses = db.prepare(`
      SELECT c.*, u.name as lecturer_name,
             COUNT(DISTINCT s.id) as session_count,
             COUNT(DISTINCT a.id) as attended_count
      FROM courses c
      JOIN users u ON u.id = c.lecturer_id
      LEFT JOIN sessions s ON s.course_id = c.id
      LEFT JOIN attendance a ON a.session_id = s.id AND a.student_id = ?
      GROUP BY c.id
      ORDER BY c.code
    `).all(req.user.id);
  }
  res.json(courses);
});

// POST /courses — lecturer creates a course
router.post('/', requireAuth, requireRole('lecturer'), (req, res) => {
  const { code, name } = req.body;
  if (!code || !name) return res.status(400).json({ error: 'code and name are required' });

  const result = db.prepare(
    'INSERT INTO courses (code, name, lecturer_id) VALUES (?, ?, ?)'
  ).run(code.toUpperCase(), name, req.user.id);

  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(course);
});

module.exports = router;
