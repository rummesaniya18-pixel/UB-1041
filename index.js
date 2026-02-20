import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import http from 'http';
import { WebSocketServer } from 'ws';
import http from 'http';
import { WebSocketServer } from 'ws';

import meetingsRouter from './routes/meetings.js';
import { DB_ENABLED, mem, initDB } from './services/store.js';
import { translateText } from './services/translate.js';
import { createDeepgramStream } from './services/deepgram.js';
import Transcript from './models/Transcript.js';

const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

await initDB();

const app = express();
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.use('/api', meetingsRouter);

const server = http.createServer(app);

// WS for subtitles: clients send raw PCM16 16kHz frames (ArrayBuffer)
// Protocol:
// - First message must be JSON: { type:'start', meetingId, speakerId, targetLanguage }
// - Binary messages are PCM chunks
// - Optional JSON: { type:'stop' } to end
const wss = new WebSocketServer({ server, path: '/ws/subtitles' });

// roomId -> Set<WebSocket>
const roomClients = new Map();

wss.on('connection', (ws) => {
  let dg = null;
  let state = { meetingId: null, speakerId: null, targetLanguage: null };

  function joinRoom(roomId) {
    if (!roomClients.has(roomId)) roomClients.set(roomId, new Set());
    roomClients.get(roomId).add(ws);
  }
  function leaveRoom(roomId) {
    const set = roomClients.get(roomId);
    if (set) {
      set.delete(ws);
      if (set.size === 0) roomClients.delete(roomId);
    }
  }
  function broadcast(roomId, payload) {
    const set = roomClients.get(roomId);
    if (!set) return;
    const msg = JSON.stringify(payload);
    for (const c of set) {
      if (c.readyState === 1) c.send(msg);
    }
  }

  ws.on('message', async (data) => {
    try {
      if (typeof data === 'string') {
        const msg = JSON.parse(data);
        if (msg.type === 'start') {
          state = {
            meetingId: msg.meetingId,
            speakerId: msg.speakerId,
            targetLanguage: msg.targetLanguage || 'en'
          };
          joinRoom(state.meetingId);
          dg = await createDeepgramStream({
            onTranscript: async ({ text, language }) => {
              if (!text) return;
              const translatedText = await translateText(text, state.targetLanguage);
              const newItem = {
                meetingId: state.meetingId,
                speakerId: state.speakerId,
                originalText: text,
                translatedText,
                language: language || 'auto',
                timestamp: Date.now()
              };
              const item = DB_ENABLED ? await Transcript.create(newItem) : newItem;
              if (!DB_ENABLED) {
                const arr = mem.transcripts.get(state.meetingId) || [];
                arr.push(item);
                mem.transcripts.set(state.meetingId, arr);
              }
              broadcast(state.meetingId, {
                type: 'subtitle',
                meetingId: state.meetingId,
                speakerId: state.speakerId,
                originalText: item.originalText,
                translatedText: item.translatedText,
                language: item.language,
                timestamp: item.timestamp
              });
            },
            onError: (err) => {
              if (state.meetingId) {
                broadcast(state.meetingId, { type: 'error', message: 'transcription_error' });
              }
            }
          });
        } else if (msg.type === 'stop') {
          if (dg) dg.close();
          if (state.meetingId) leaveRoom(state.meetingId);
          ws.close();
        } else if (msg.type === 'set_language') {
          state.targetLanguage = msg.targetLanguage || state.targetLanguage;
        }
        return;
      }
      // Binary audio frame
      if (dg) dg.sendAudio(data);
    } catch (_e) {
      // ignore
    }
  });

  ws.on('close', () => {
    if (dg) dg.close();
    if (state.meetingId) leaveRoom(state.meetingId);
  });
});

server.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${PORT}`);
});
