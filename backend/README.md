# CheckIn Backend

Simple Express + SQLite REST API.

## Setup

```bash
cd backend
npm install
npm run seed     # creates DB and demo users
npm run dev      # starts server with auto-reload
# or
npm start        # production start
```

Server runs on http://localhost:3000

## API Endpoints

### Auth
| Method | Endpoint    | Body                    | Description        |
|--------|-------------|-------------------------|--------------------|
| POST   | /auth/login | `{ email, password }`   | Returns JWT token  |
| GET    | /auth/me    | —                       | Current user info  |

### Courses
| Method | Endpoint  | Body             | Description              |
|--------|-----------|------------------|--------------------------|
| GET    | /courses  | —                | List courses             |
| POST   | /courses  | `{ code, name }` | Create course (lecturer) |

### Sessions (lecturer only)
| Method | Endpoint              | Body                                      | Description          |
|--------|-----------------------|-------------------------------------------|----------------------|
| POST   | /sessions             | `{ course_id, room, lat, lng, radius_m }` | Start session        |
| GET    | /sessions/active      | —                                         | Get active session   |
| PATCH  | /sessions/:id/close   | —                                         | Close session        |
| GET    | /sessions/:id/roster  | —                                         | Attendance roster    |
| GET    | /sessions             | —                                         | All past sessions    |

### Attendance (student only)
| Method | Endpoint        | Body                        | Description              |
|--------|-----------------|-----------------------------|--------------------------|
| POST   | /attendance     | `{ session_id, status }`    | Mark attendance          |
| GET    | /attendance/my  | —                           | My attendance history    |

## Demo Accounts

| Role     | Email                          | Password     |
|----------|--------------------------------|--------------|
| Lecturer | captainwycliffe@gmail.com      | 1q4r4r5t4r   |
| Student  | alice@university.edu           | student123   |
| Student  | charles@university.edu         | student123   |
| Student  | daniel@university.edu          | student123   |
| Student  | elena@university.edu           | student123   |
| Student  | fatima@university.edu          | student123   |
| Student  | george@university.edu          | student123   |
