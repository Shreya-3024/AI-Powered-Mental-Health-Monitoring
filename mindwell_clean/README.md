# 🧠 MindWell — AI-Powered Mental Health Monitoring System

A full-stack web application for mental health monitoring, emotion analysis, and personalized wellness recommendations powered by Claude AI.

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose installed
- An Anthropic API key (get from https://console.anthropic.com)

### Setup

1. **Clone / unzip the project**
2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env and set your ANTHROPIC_API_KEY
   ```
3. **Start with Docker:**
   ```bash
   docker compose up --build
   ```
4. **Access the app:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api
   - Health check: http://localhost:5000/api/health

### Default Admin Login
- Email: `admin@mindwell.com`
- Password: `Admin@123`

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Chart.js, Framer Motion |
| Backend | Node.js, Express.js, Socket.IO |
| Database | MySQL 8.0 |
| AI Engine | Claude API (Anthropic) |
| Auth | JWT + Refresh Tokens |
| DevOps | Docker, Docker Compose, Nginx |

## 📁 Project Structure

```
mindwell/
├── frontend/          # React.js application
│   ├── src/
│   │   ├── pages/     # All page components
│   │   ├── components/# Reusable components
│   │   ├── context/   # Auth & Theme context
│   │   └── services/  # API service (Axios)
│   └── Dockerfile
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── config/
│   └── Dockerfile
├── scripts/
│   └── init.sql       # Database schema
├── docker-compose.yml
└── .env.example
```

## 🌟 Features

- **Mood Tracking** — Daily mood, emotion, stress, sleep, energy logging
- **AI Emotion Analysis** — Claude-powered NLP analysis of journal text
- **MindBot Chatbot** — 24/7 AI wellness companion
- **Wellness Recommendations** — Personalized meditation, breathing, exercises
- **Analytics Dashboard** — Charts for mood trends and emotion patterns
- **PDF Reports** — Download your wellness report
- **Admin Panel** — User management and system analytics
- **Emergency Support** — Crisis helplines and coping strategies

## 🔧 Development (without Docker)

### Backend
```bash
cd backend
npm install
cp .env.example .env  # configure DB + API key
npm run dev
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |
| GET | /api/moods/stats | Mood statistics |
| POST | /api/moods | Log mood |
| GET/POST | /api/journals | Journal entries |
| POST | /api/analysis/analyze | AI emotion analysis |
| POST | /api/chat/message | Chat with MindBot |
| GET | /api/recommendations/personalized | Personalized wellness tips |
| GET | /api/reports/pdf | Download PDF report |
| GET | /api/admin/dashboard | Admin stats (admin only) |

## ⚠️ Disclaimer
MindWell is for informational purposes only and is not a substitute for professional mental health care.
