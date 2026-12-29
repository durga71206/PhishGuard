# Phishing Awareness and Detection Platform

A MERN academic demo that teaches users how to identify phishing attempts.

## Features
- Home page with phishing awareness tips
- URL checker using explainable heuristic rules
- Email text analyzer using suspicious phrase checks
- 10-question awareness quiz
- Quiz result and scan history (MongoDB optional)

## Requirements
- Node.js 18+
- MongoDB running locally (optional; app still works without it)

## Setup
Open a terminal in the project root:

1. Install dependencies:
   - `npm run install-all`
2. Backend:
   - Copy `backend/.env.example` to `backend/.env`
   - Set `MONGO_URI` if MongoDB is available
   - Run `npm run backend`
3. Frontend (new terminal):
   - Run `npm run frontend`
4. Open the Vite URL shown, normally `http://localhost:5173`.

Backend runs on `http://localhost:5000`.

## Important limitation
This is an educational rule-based checker, not a commercial anti-phishing or antivirus service. It does not query live threat-intelligence feeds and cannot guarantee that a URL or email is safe. Do not enter real passwords, OTPs, or confidential email content.
