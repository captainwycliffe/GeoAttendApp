require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./db');

const hash = (p) => bcrypt.hashSync(p, 10);

// Clear existing data
db.exec('DELETE FROM attendance; DELETE FROM sessions; DELETE FROM courses; DELETE FROM users;');

// Users
const users = db.prepare(`
  INSERT INTO users (email, password, role, name, student_id, employee_id, program, department)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

// Lecturer — matches the hardcoded app login
users.run('captainwycliffe@gmail.com', hash('1q4r4r5t4r'), 'lecturer', 'Dr. Wycliffe Yegon', null, 'FAC-2024-001', null, 'Computer Science');

// Students
users.run('alice@university.edu',   hash('student123'), 'student', 'Alice Bennett',   'U23CS1042', null, 'Computer Science', null);
users.run('charles@university.edu', hash('student123'), 'student', 'Charles Cooper',  'U23CS1055', null, 'Computer Science', null);
users.run('daniel@university.edu',  hash('student123'), 'student', 'Daniel Murphy',   'U23CS1089', null, 'Computer Science', null);
users.run('elena@university.edu',   hash('student123'), 'student', 'Elena Jenkins',   'U23CS1011', null, 'Applied Mathematics', null);
users.run('fatima@university.edu',  hash('student123'), 'student', 'Fatima Khan',     'U23CS1023', null, 'Computer Science', null);
users.run('george@university.edu',  hash('student123'), 'student', 'George Lee',      'U23CS1067', null, 'Computer Science', null);

// Get lecturer id
const lecturer = db.prepare("SELECT id FROM users WHERE role = 'lecturer'").get();

// Courses
const insertCourse = db.prepare('INSERT INTO courses (code, name, lecturer_id) VALUES (?, ?, ?)');
insertCourse.run('CS301', 'Distributed Systems',  lecturer.id);
insertCourse.run('CS201', 'Algorithms',            lecturer.id);
insertCourse.run('CS401', 'Machine Learning',      lecturer.id);

console.log('Seeded successfully.');
console.log('Lecturer login: captainwycliffe@gmail.com / 1q4r4r5t4r');
console.log('Student login:  alice@university.edu / student123');
