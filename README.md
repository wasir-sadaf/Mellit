# Mellit

Generate, edit, and send professional emails powered by Gemini. Drafts are created first, shown in an editable editor, and sent through Gmail when you are ready.

## Features
- Generate a draft with Gemini
- Edit subject and body before sending
- Send via Gmail SMTP (TLS)
- Modular Express backend + React/Tailwind frontend

## Tech Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express + Nodemailer + Axios

## Project Structure
- `frontend/` - React UI
- `backend/` - Express API

## Prerequisites
- Node.js 18+
- A Gemini API key
- A Gmail account with an App Password enabled

## Environment Variables
Create a `.env` file in `backend/`:

```
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Optional frontend env (create `frontend/.env`):

```
VITE_API_BASE=http://localhost:5000
```

## Install & Run

### Backend
```
cd backend
npm install
npm start
```
Server runs on `http://localhost:5000`.

### Frontend
```
cd frontend
npm install
npm run dev
```
Vite prints the local dev URL (usually `http://localhost:5173`).

## API Endpoints
- `POST /api/email/generate`
  - body: `{ topic, tone, extraDetails }`
  - response: `{ subject, body }`
- `POST /api/email/send`
  - body: `{ userEmail, userAppPassword, toEmail, subject, body }`
  - response: `{ status, message }`

## Notes
- Gmail requires App Passwords (after enabling 2?Step Verification).
- User credentials are never stored.

## License
MIT
