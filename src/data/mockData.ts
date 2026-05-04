export const studentData = {
  name: 'Alex Johnson',
  firstName: 'Alex',
  studentId: 'STU-882910',
  program: 'Applied Mathematics',
  section: 'Section 4B',
  email: 'alex.johnson@university.edu',
  attendanceRate: 92,
  consecutiveDays: 12,
  totalClasses: 48,
  presentCount: 44,
  absentCount: 3,
  lateCount: 1,
};

export const lecturerData = {
  name: 'Dr. Sarah Mitchell',
  firstName: 'Sarah',
  department: 'Computer Science',
  employeeId: 'FAC-2024-001',
  email: 'sarah.mitchell@university.edu',
};

export const activeClass = {
  code: 'CS301',
  shortName: 'Mobile Dev',
  fullName: 'Introduction to Distributed Systems',
  room: 'LT-04',
  startTime: '10:00 AM',
  endTime: '11:30 AM',
  presentCount: 34,
  totalCount: 40,
  sessionDuration: '42m',
};

export const schedule = [
  { id: '1', name: 'Linear Algebra', time: '02:00 PM', icon: 'school', faded: false },
  { id: '2', name: 'Physics Lab', time: '04:30 PM', icon: 'science', faded: true },
];

export const monthlyAttendance = [
  { month: 'Jan', percentage: 75 },
  { month: 'Feb', percentage: 88 },
  { month: 'Mar', percentage: 92 },
  { month: 'Apr', percentage: 80 },
  { month: 'May', percentage: 85 },
];

export type AttendanceStatus = 'present' | 'absent' | 'late';

export const recentClasses: {
  id: string;
  code: string;
  name: string;
  date: string;
  time: string;
  status: AttendanceStatus;
  icon: string;
}[] = [
  {
    id: '1',
    code: 'CS301',
    name: 'Data Structures',
    date: 'Jan 15, 2024',
    time: '10:00 AM',
    status: 'present',
    icon: 'computer',
  },
  {
    id: '2',
    code: 'MA101',
    name: 'Calculus I',
    date: 'Jan 12, 2024',
    time: '02:00 PM',
    status: 'absent',
    icon: 'calculate',
  },
  {
    id: '3',
    code: 'PH201',
    name: 'Quantum Physics',
    date: 'Jan 10, 2024',
    time: '11:30 AM',
    status: 'late',
    icon: 'auto-awesome',
  },
  {
    id: '4',
    code: 'CS301',
    name: 'Data Structures',
    date: 'Jan 8, 2024',
    time: '10:00 AM',
    status: 'present',
    icon: 'computer',
  },
  {
    id: '5',
    code: 'MA202',
    name: 'Linear Algebra',
    date: 'Jan 5, 2024',
    time: '02:00 PM',
    status: 'present',
    icon: 'functions',
  },
];

export type RosterStatus = 'present' | 'absent' | 'pending' | 'late';

export const studentRoster: {
  id: string;
  initials: string;
  name: string;
  studentId: string;
  status: RosterStatus;
}[] = [
  { id: '1', initials: 'AB', name: 'Alice Bennett', studentId: 'U23CS1042', status: 'present' },
  { id: '2', initials: 'CC', name: 'Charles Cooper', studentId: 'U23CS1055', status: 'absent' },
  { id: '3', initials: 'DM', name: 'Daniel Murphy', studentId: 'U23CS1089', status: 'pending' },
  { id: '4', initials: 'EJ', name: 'Elena Jenkins', studentId: 'U23CS1011', status: 'present' },
  { id: '5', initials: 'FK', name: 'Fatima Khan', studentId: 'U23CS1023', status: 'present' },
  { id: '6', initials: 'GL', name: 'George Lee', studentId: 'U23CS1067', status: 'late' },
];
