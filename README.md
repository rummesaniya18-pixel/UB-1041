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
 
    ## Project Demo
   -home page
   <img width="1870" height="923" alt="image" src="https://github.com/user-attachments/assets/c77fd013-0e7e-44c0-9ebe-94ff669486f2" />
   - meeting page
  <img width="1855" height="940" alt="image" src="https://github.com/user-attachments/assets/125cf040-e8c6-4bc3-9f87-7e9ea4ba705d" />
  - showing substitles
  <img width="1880" height="948" alt="image" src="https://github.com/user-attachments/assets/ba76be65-cfd9-461a-8471-5f26b3c5b15f" />
 - summary page
  <img width="1850" height="900" alt="image" src="https://github.com/user-attachments/assets/d30653e9-acae-488c-9099-c43bf771d8c5" />
  <img width="1892" height="843" alt="image" src="https://github.com/user-attachments/assets/9840610c-f005-46e7-9d0d-e1407286ad2b" />
  
## project demo vedio 
https://youtu.be/y_AwOweV78w?si=vSo_h0mXPwOWJTF_






