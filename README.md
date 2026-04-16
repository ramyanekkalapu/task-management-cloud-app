# Task Management Cloud App

A portfolio-ready full-stack task management application with JWT authentication, role-based access control, PostgreSQL integration, Docker support, and Azure-ready deployment patterns.

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL
- Auth: JWT
- DevOps: Docker Compose

## Features
- User login with JWT authentication
- Role-based access control (admin/user)
- Create, update, delete, and view tasks
- PostgreSQL-backed persistence
- Dockerized local development

## Project Structure
```text
backend/
frontend/
docker-compose.yml
README.md
```

## Run Locally

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables
Backend `.env`:
```env
PORT=5000
JWT_SECRET=change_me_to_a_strong_secret
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/taskdb
```

## Demo Accounts
- Admin: `admin@example.com` / `admin123`
- User: `user@example.com` / `user123`

## Future Improvements
- Add signup flow
- Add task filters/search
- Add deployment on Azure App Service / Container Apps
- Add tests and CI/CD
