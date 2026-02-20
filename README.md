# NO LANGUAGE BARRIER

Real-time multilingual video meeting platform with live translated subtitles.

Tech stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Realtime: WebSockets for subtitle streaming
- Video: LiveKit WebRTC SDK
- AI Services: Deepgram streaming STT, Google Translate API, OpenAI GPT
- Database: MongoDB (Mongoose)

## Prerequisites
- Node.js 18+
- npm 9+
- A MongoDB connection string
- Accounts/keys for:
  - LiveKit (server API key/secret and WS URL)
  - Deepgram API key
  - Google Cloud Translate API key
  - OpenAI API key

## Project structure
```
no language barrirer/
├─ server/           # Express API, WS, integrations
└─ web/              # React + Vite client
```

## Setup
1) Install dependencies
```
cd "server" && npm install
cd "../web" && npm install
```

2) Configure environment variables
- Copy `server/.env.example` to `server/.env` and fill in values
- Copy `web/.env.example` to `web/.env` and adjust the API base URL if needed

3) Run in development
```
# Terminal 1
cd server
npm run dev

# Terminal 2
cd web
npm run dev
```

Open the printed local URL for the web app. Create a meeting or join one by ID.

## Build for production
```
cd server
npm run build

cd ../web
npm run build
```

Serve the built web app behind a reverse proxy and run the server process with a process manager (PM2, systemd).

## Notes
- The server handles:
  - LiveKit access token minting for a room
  - WebSocket fanout per meeting for live subtitles
  - Proxying microphone audio to Deepgram and relaying transcripts
  - Translating transcripts and storing them in MongoDB
  - Generating an AI summary from the transcript
- The web app:
  - Joins the LiveKit room for video/audio
  - Streams mic audio to the server’s WS for live subtitles
  - Displays translated subtitles and lets users pick target language

