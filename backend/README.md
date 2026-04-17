# Voice AI App - Backend

This is the backend service for the Voice AI Application. It provides a real-time streaming API to interact with Anthropic's Claude using Server-Sent Events (SSE).

## Technologies
- Node.js
- Express
- Anthropic SDK
- dotenv & cors

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file (you can use `.env.example` as a template) and add your Anthropic API key:
   ```env
   ANTHROPIC_API_KEY=your_api_key_here
   PORT=3001
   ```

3. Run the server:
   - Development mode (with watch): `npm run dev`
   - Production mode: `npm start`

## API Endpoints
- `POST /api/ask`: Accepts a JSON body `{ "question": "..." }` and returns a streaming response from Claude via SSE.
- `GET /health`: Basic health check endpoint.
