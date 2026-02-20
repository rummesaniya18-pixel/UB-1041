import { v4 as uuidv4 } from 'uuid';
import { DB_ENABLED, mem } from '../services/store.js';
import Meeting from '../models/Meeting.js';
import Transcript from '../models/Transcript.js';
import Participant from '../models/Participant.js';
import { mintLiveKitToken } from '../services/livekit.js';
import { summarizeTranscript } from '../services/openai.js';

export function health(_req, res) {
  res.json({
    ok: true,
    mongo: DB_ENABLED,
    ws: true,
    env: {
      livekit: !!(process.env.LIVEKIT_URL && process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET),
      deepgram: !!process.env.DEEPGRAM_API_KEY,
      translate: !!process.env.GOOGLE_TRANSLATE_API_KEY,
      openai: !!process.env.OPENAI_API_KEY
    }
  });
}

export async function createMeeting(_req, res) {
  const meetingId = uuidv4();
  if (DB_ENABLED) {
    await Meeting.create({ meetingId });
  } else {
    mem.meetings.add(meetingId);
  }
  res.json({ meetingId });
}

export async function getMeeting(req, res) {
  const id = req.params.id;
  if (DB_ENABLED) {
    const meeting = await Meeting.findOne({ meetingId: id });
    if (!meeting) return res.status(404).json({ error: 'not_found' });
    return res.json(meeting);
  } else {
    if (!mem.meetings.has(id)) return res.status(404).json({ error: 'not_found' });
    return res.json({ meetingId: id, summary: null });
  }
}

export async function getTranscript(req, res) {
  const id = req.params.id;
  if (DB_ENABLED) {
    const items = await Transcript.find({ meetingId: id }).sort({ timestamp: 1 });
    return res.json({ items });
  } else {
    return res.json({ items: mem.transcripts.get(id) || [] });
  }
}

export async function getTokenAndRegisterParticipant(req, res) {
  const meetingId = req.params.id;
  const identity = String(req.query.identity || uuidv4());
  const token = mintLiveKitToken(meetingId, identity);
  if (DB_ENABLED) {
    await Participant.findOneAndUpdate(
      { meetingId, identity },
      { joinedAt: Date.now() },
      { upsert: true, new: true }
    );
  }
  res.json({ token, url: process.env.LIVEKIT_URL });
}

export async function markLeave(req, res) {
  if (!DB_ENABLED) return res.json({ ok: true });
  const meetingId = req.params.id;
  const identity = String(req.body.identity);
  await Participant.findOneAndUpdate({ meetingId, identity }, { leftAt: Date.now() });
  res.json({ ok: true });
}

export async function postSummary(req, res) {
  const id = req.params.id;
  const items = DB_ENABLED
    ? await Transcript.find({ meetingId: id }).sort({ timestamp: 1 })
    : (mem.transcripts.get(id) || []);
  if (!process.env.OPENAI_API_KEY) {
    return res.json({ summary: 'Summary unavailable: OPENAI_API_KEY not configured.' });
  }
  const summary = await summarizeTranscript(items);
  if (DB_ENABLED) {
    const meeting = await Meeting.findOne({ meetingId: id });
    if (meeting) {
      meeting.summary = summary;
      await meeting.save();
    }
  }
  res.json({ summary });
}
