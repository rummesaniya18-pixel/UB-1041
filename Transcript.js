import mongoose from 'mongoose';

const TranscriptSchema = new mongoose.Schema(
  {
    meetingId: { type: String, index: true },
    speakerId: { type: String },
    originalText: { type: String },
    translatedText: { type: String },
    language: { type: String, default: 'auto' },
    timestamp: { type: Number }
  },
  { timestamps: true }
);

export default mongoose.model('Transcript', TranscriptSchema);

