# EventFlow Backend

## Setup

1. Install dependencies:
   - `npm install`
2. Copy `.env.example` to `.env` and adjust values if needed.
3. Start API:
   - `npm run dev` (development)
   - `npm start` (production-like)

## Endpoint

- `POST /api/registrations`
  - body: `{ "eventId": "...", "name": "...", "email": "...", "phone": "..." }`
