import mongoose from 'mongoose';

const ParticipantSchema = new mongoose.Schema(
  {
    meetingId: { type: String, index: true },
    identity: { type: String, index: true },
    joinedAt: { type: Number },
    leftAt: { type: Number }
  },
  { timestamps: true }
);

export default mongoose.model('Participant', ParticipantSchema);

